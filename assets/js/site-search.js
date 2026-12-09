/* ゆらゆら サイト内検索
   全ページ（ポリシーを除く）の内容を、見出し単位の索引
   (assets/search-index.json) から探す。外部送信はしない。 */
(function () {
  'use strict';

  var indexPromise = null;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch('./assets/search-index.json')
        .then(function (res) { return res.json(); })
        .then(function (data) { return data.entries || []; })
        .catch(function () { return []; });
    }
    return indexPromise;
  }

  function normalize(value) {
    return value
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\u3041-\u3096]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) + 0x60);
      });
  }

  var TERMS = [
    { label: '申込', aliases: ['モウシコミ', 'モウシコム'] },
    { label: '参加費', aliases: ['サンカヒ'] },
    { label: '締切', aliases: ['シメキリ'] },
    { label: '会場', aliases: ['カイジョウ'] },
    { label: '作品', aliases: ['サクヒン'] },
    { label: '展示', aliases: ['テンジ'] },
    { label: '搬入', aliases: ['ハンニュウ'] },
    { label: '支払い', aliases: ['シハライ'] },
    { label: '協賛', aliases: ['キョウサン'] },
    { label: '交流パーティー', aliases: ['コウリュウ'] },
    { label: '支援', aliases: ['シエン'] },
    { label: 'お問い合わせ', aliases: ['トイアワセ'] }
  ];

  function bigrams(value) {
    var grams = [];
    for (var i = 0; i < value.length - 1; i++) grams.push(value.slice(i, i + 2));
    return grams;
  }

  function suggestionsFor(needle) {
    var needleGrams = bigrams(needle);
    var scored = TERMS.map(function (term) {
      var forms = [term.label].concat(term.aliases).map(normalize);
      var score = 0;
      forms.forEach(function (form) {
        if (form.includes(needle) || needle.includes(form)) score += 10;
        bigrams(form).forEach(function (gram) {
          if (needleGrams.includes(gram)) score += 1;
        });
      });
      return { term: term, score: score };
    }).filter(function (item) { return item.score > 0; });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 4).map(function (item) { return item.term; });
  }

  function build() {
    if (document.querySelector('.yura-search-fab')) return;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'yura-search-fab';
    fab.setAttribute('aria-label', 'サイト内を検索');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.3 15.3 L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

    var panel = document.createElement('div');
    panel.className = 'yura-search-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'サイト内検索');
    panel.innerHTML =
      '<div class="yura-search-head"><span>サイト内を検索</span>' +
      '<button type="button" class="yura-search-close" aria-label="検索を閉じる">×</button></div>' +
      '<form class="yura-search-form"><input type="search" class="yura-search-input" placeholder="キーワードを入力" autocomplete="off" aria-label="検索キーワード"></form>' +
      '<p class="yura-search-hint">キーワードを入力するか、項目を選んでください。</p>' +
      '<div class="yura-search-chips"></div>' +
      '<p class="yura-search-status" aria-live="polite"></p>' +
      '<ol class="yura-search-results"></ol>' +
      '<p class="yura-search-help" hidden>見つからない場合は、<a href="https://www.instagram.com/yurayura.art/" target="_blank" rel="noopener noreferrer">InstagramのDM</a>もしくは<a href="./contact.html">お問い合わせ</a>からご連絡ください。</p>';

    document.body.appendChild(panel);
    document.body.appendChild(fab);

    var input = panel.querySelector('.yura-search-input');
    var status = panel.querySelector('.yura-search-status');
    var results = panel.querySelector('.yura-search-results');
    var help = panel.querySelector('.yura-search-help');
    var chips = panel.querySelector('.yura-search-chips');

    function showChips(terms, label) {
      chips.textContent = '';
      if (!terms.length) return;
      var caption = document.createElement('span');
      caption.className = 'yura-search-chips-label';
      caption.textContent = label;
      chips.appendChild(caption);
      terms.forEach(function (term) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'yura-search-chip';
        chip.textContent = term.label;
        chip.addEventListener('click', function () {
          input.value = term.label;
          input.dispatchEvent(new Event('input'));
          input.focus();
        });
        chips.appendChild(chip);
      });
    }
    showChips(TERMS, 'よく探される項目');

    function toggle(open) {
      var willOpen = typeof open === 'boolean' ? open : panel.hidden;
      if (willOpen) {
        var faqPanel = document.querySelector('.yura-faq-panel');
        if (faqPanel && !faqPanel.hidden) {
          faqPanel.hidden = true;
          var faqFab = document.querySelector('.yura-faq-fab');
          if (faqFab) faqFab.setAttribute('aria-expanded', 'false');
        }
      }
      panel.hidden = !willOpen;
      fab.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        loadIndex();
        window.setTimeout(function () { input.focus(); }, 30);
      }
    }

    function snippet(text, needle) {
      var index = normalize(text).indexOf(needle);
      if (index === -1) return text.slice(0, 70) + '…';
      // Start at a sentence boundary near the match so the excerpt
      // never begins mid-sentence.
      var start = 0;
      if (index > 25) {
        var period = text.lastIndexOf('。', index - 1);
        var comma = text.lastIndexOf('、', index - 1);
        if (period !== -1 && period >= index - 70) start = period + 1;
        else if (comma !== -1 && comma >= index - 40) start = comma + 1;
        else start = Math.max(0, index - 25);
      }
      // End at the next sentence boundary when one is close.
      var end = Math.min(text.length, index + needle.length + 45);
      var next = text.indexOf('。', index + needle.length);
      if (next !== -1 && next < index + needle.length + 80) end = next + 1;
      return (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
    }

    function render(entries, needle) {
      results.textContent = '';
      var matched = entries.filter(function (entry) {
        return normalize(entry.pageTitle + ' ' + entry.title + ' ' + entry.text).includes(needle);
      });
      matched.sort(function (a, b) {
        var at = normalize(a.title).includes(needle) ? 0 : 1;
        var bt = normalize(b.title).includes(needle) ? 0 : 1;
        return at - bt;
      });
      matched = matched.slice(0, 12);
      status.textContent = matched.length ? matched.length + '件見つかりました' : '見つかりませんでした';
      help.hidden = matched.length !== 0;
      if (!matched.length) {
        var suggested = suggestionsFor(needle);
        showChips(suggested.length ? suggested : TERMS, suggested.length ? 'もしかして' : 'よく探される項目');
      }
      matched.forEach(function (entry) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = entry.page + (entry.anchor ? '#' + entry.anchor : '');
        var page = document.createElement('span');
        page.className = 'yura-search-result-page';
        page.textContent = 'ページ：' + entry.pageTitle;
        var title = document.createElement('span');
        title.className = 'yura-search-result-title';
        title.textContent = entry.title;
        var excerpt = document.createElement('span');
        excerpt.className = 'yura-search-result-text';
        excerpt.textContent = snippet(entry.text, needle);
        link.appendChild(page);
        link.appendChild(title);
        link.appendChild(excerpt);
        link.addEventListener('click', function () { toggle(false); });
        item.appendChild(link);
        results.appendChild(item);
      });
    }

    var debounce = null;
    input.addEventListener('input', function () {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(function () {
        var needle = normalize(input.value.trim());
        if (!needle) {
          results.textContent = '';
          status.textContent = '';
          help.hidden = true;
          showChips(TERMS, 'よく探される項目');
          return;
        }
        loadIndex().then(function (entries) { render(entries, needle); });
      }, 120);
    });
    panel.querySelector('.yura-search-form').addEventListener('submit', function (event) {
      event.preventDefault();
    });
    fab.addEventListener('click', function () { toggle(); });
    document.addEventListener('click', function (event) {
      if (panel.hidden) return;
      var path = event.composedPath ? event.composedPath() : [];
      if (path.indexOf(panel) !== -1 || path.indexOf(fab) !== -1) return;
      if (panel.contains(event.target) || fab.contains(event.target)) return;
      toggle(false);
    });
    panel.querySelector('.yura-search-close').addEventListener('click', function () { toggle(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !panel.hidden) toggle(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
