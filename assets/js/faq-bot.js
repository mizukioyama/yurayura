/* ゆらゆら FAQボット
   用意したQ&Aをキーワード照合で返す自動応答。外部送信は一切しない。
   回答データ（FAQ_DATA）はサイトの確定情報とあわせて保守する。 */
(function () {
  'use strict';

  var FAQ_DATA = [
    {
      keywords: ['申込', '締切', 'いつまで', '期間', '受付', '期限'],
      answer: '出展申込の締切は2027年1月15日（金）20:00です。受付は2026年11月28日から始まっています。お申し込みは「出展を申し込む」ページのフォームからお願いします。',
      link: { label: '出展を申し込む', href: 'apply.html' }
    },
    {
      keywords: ['申し込みたい', '申込方法', '応募', 'フォーム', 'エントリー'],
      answer: '公式サイト「出展を申し込む」ページの申込フォームからお申し込みください。作品数が未定でも申し込めます。',
      link: { label: '出展を申し込む', href: 'apply.html' }
    },
    {
      keywords: ['参加費', '費用', 'いくら', '料金', '金額'],
      answer: '参加費は20,000円です。'
    },
    {
      keywords: ['支払', '振込', '支払い', '期日'],
      answer: 'お支払いは銀行振込です。振込先は参加確定後にご案内します。お支払いの期日は2027年1月31日（日）です。'
    },
    {
      keywords: ['何名', '人数', '募集', '定員'],
      answer: '募集は6名です。'
    },
    {
      keywords: ['作品数', '何点', '点数', '何作品'],
      answer: 'お一人最大6点までです。申込の時点で作品数が未定でも申し込めます（変動の有無をフォームでお選びください）。'
    },
    {
      keywords: ['サイズ', '大きさ', 'F4', '号数'],
      answer: '作品サイズの目安はF4号です。'
    },
    {
      keywords: ['いつ', '開催', '会期', '日程', '何日'],
      answer: '第2回は2027年3月20日（土）から28日（日）まで開催します。',
      link: { label: '展示ページ', href: 'exhibitions.html' }
    },
    {
      keywords: ['会場', '場所', 'どこ', 'アクセス', '住所', '盛岡'],
      answer: '会場は岩手県盛岡市の Life Art Gallery auswahi（盛岡市大通3-7-9 東北堂大通ビル3F）です。',
      link: { label: '展示ページ', href: 'exhibitions.html' }
    },
    {
      keywords: ['搬入', '発送', '配送', '送り方'],
      answer: '搬入（作品到着日）は2027年3月20日です。配送搬入・直接搬入などの希望を、申込フォームでお選びください（未定・相談したい、でも構いません）。'
    },
    {
      keywords: ['搬出', '撤去', '返送', '返し'],
      answer: '撤去（作品返送日）は2027年3月28日です。'
    },
    {
      keywords: ['キャンセル', '返金', '辞退', 'やめたい'],
      answer: 'お申し込み後のキャンセルでは、参加費は返金いたしません。主催者都合で中止する場合は、その限りではありません。'
    },
    {
      keywords: ['プロフィール', 'キャプション', 'ボード', '用意'],
      answer: 'プロフィール文章・プロフィールボード・作品キャプションは、出展者各自でご用意いただくことが参加条件です。'
    },
    {
      keywords: ['パーティー', '交流', '懇親'],
      answer: '交流パーティーは2027年3月27日（土）の夜、盛岡市内で予定しています。会費は出展者3,000円、一般参加4,000円です。出展者でない方も参加できます。'
    },
    {
      keywords: ['一般参加', '一般', 'DM', 'インスタ'],
      answer: '出展者でない方のパーティー参加お申し込みは、InstagramのDMからお願いします。'
    },
    {
      keywords: ['会場の広さ', '広さ', '面積', '展示面積', '㎡', '平米'],
      answer: '会場全体の面積は68.33㎡、使用可能な展示面積は約58㎡です。'
    },
    {
      keywords: ['第1回', '前回', '横浜', '1回目'],
      answer: '第1回は2026年10月に横浜で開催しました。出展4名、全24点の展示でした。'
    },
    {
      keywords: ['問い合わせ', '連絡', '質問したい', 'メール'],
      answer: 'その他のご質問は、お問い合わせページか、InstagramのDMでお願いします。',
      link: { label: 'お問い合わせ', href: 'contact.html' }
    }
  ];

  var FALLBACK = 'すみません、その質問へのお答えは用意していません。お問い合わせページか、InstagramのDMでご質問ください。';
  var GREETING = 'こんにちは。ゆらゆら第2回（盛岡）のご案内です。申込・参加について気になることを入力するか、下のボタンから選んでください。';
  var CHIPS = ['申込はいつまで？', '参加費はいくら？', '作品は何点まで？', 'パーティーについて', '会場はどこ？'];

  function normalize(text) {
    return (text || '').replace(/[\s　、。・？?！!「」『』（）()]/g, '');
  }

  function findAnswer(text) {
    var normalized = normalize(text);
    if (!normalized) return null;
    var best = null;
    var bestScore = 0;
    FAQ_DATA.forEach(function (item) {
      var score = 0;
      item.keywords.forEach(function (keyword) {
        if (normalized.indexOf(normalize(keyword)) !== -1) score += keyword.length;
      });
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });
    return bestScore >= 2 ? best : null;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function build() {
    if (document.querySelector('.yura-faq-fab')) return;

    var fab = el('button', 'yura-faq-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label', '質問ボットを開く');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';

    var panel = el('div', 'yura-faq-panel');
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'ゆらゆら質問ボット');

    var head = el('div', 'yura-faq-head');
    var headText = el('div');
    headText.appendChild(el('div', 'yura-faq-head-title', 'ゆらゆら 質問ボット'));
    headText.appendChild(el('div', 'yura-faq-head-sub', '申込・参加の質問に答えます'));
    var close = el('button', 'yura-faq-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', '質問ボットを閉じる');
    head.appendChild(headText);
    head.appendChild(close);

    var messages = el('div', 'yura-faq-messages');
    var chips = el('div', 'yura-faq-chips');

    var form = el('form', 'yura-faq-form');
    var input = el('input', 'yura-faq-input');
    input.type = 'text';
    input.placeholder = '質問を入力してください';
    input.setAttribute('aria-label', '質問を入力');
    input.setAttribute('autocomplete', 'off');
    var send = el('button', 'yura-faq-send', '送信');
    send.type = 'submit';
    form.appendChild(input);
    form.appendChild(send);

    var note = el('div', 'yura-faq-note', '自動応答です。用意した回答から選んで表示します。');

    panel.appendChild(head);
    panel.appendChild(messages);
    panel.appendChild(chips);
    panel.appendChild(form);
    panel.appendChild(note);
    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var greeted = false;

    /* 会話履歴を同じタブの間だけ保持する（閉じても、ページを移動しても消えない） */
    var HISTORY_KEY = 'yuraFaqHistory';
    var history = [];
    try {
      history = JSON.parse(window.sessionStorage.getItem(HISTORY_KEY) || '[]');
      if (!Array.isArray(history)) history = [];
    } catch (e) {
      history = [];
    }
    function saveHistory() {
      try {
        window.sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-40)));
      } catch (e) { /* 保存できない環境では保持しない */ }
    }
    function restoreHistory() {
      history.forEach(function (entry) {
        if (entry.who === 'user') addMessage(entry.text, 'user');
        else addMessage(entry.text, 'bot', entry.link || undefined);
      });
      if (history.length) {
        greeted = true;
        showChips();
      }
    }

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function addMessage(text, who, link) {
      var row = el('div', 'yura-faq-row is-' + who);
      if (who === 'bot') row.appendChild(el('div', 'yura-faq-avatar', 'ゆ'));
      var bubble = el('div', 'yura-faq-bubble', text);
      if (link) {
        var a = el('a', 'yura-faq-link', link.label);
        a.href = link.href;
        bubble.appendChild(document.createElement('br'));
        bubble.appendChild(a);
      }
      row.appendChild(bubble);
      messages.appendChild(row);
      messages.scrollTop = messages.scrollHeight;
    }

    function splitSegments(text) {
      var parts = text.match(/[^。]+。?/g) || [text];
      var segments = [];
      parts.forEach(function (part) {
        while (part.length > 36) {
          var cut = part.indexOf('、', 18);
          if (cut === -1 || cut > 40) cut = 36;
          else cut += 1;
          segments.push(part.slice(0, cut));
          part = part.slice(cut);
        }
        if (part) segments.push(part);
      });
      return segments;
    }

    /* 回答は「入力中」の間を置いてから、文の単位で順に表示する */
    function addBotAnswer(text, link, options) {
      options = options || {};
      if (reducedMotion) {
        addMessage(text, 'bot', link);
        return;
      }
      var row = el('div', 'yura-faq-row is-bot');
      row.appendChild(el('div', 'yura-faq-avatar', 'ゆ'));
      var bubble = el('div', 'yura-faq-bubble');
      row.appendChild(bubble);
      messages.appendChild(row);
      messages.scrollTop = messages.scrollHeight;

      var dots = null;
      if (options.dots !== false) {
        dots = el('span', 'yura-faq-typing');
        dots.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 3; i++) dots.appendChild(el('span', 'yura-faq-dot'));
        bubble.appendChild(dots);
      }

      var segments = splitSegments(text);
      var delay = options.delay != null ? options.delay : 650;
      window.setTimeout(function () {
        if (dots) dots.remove();
        var index = 0;
        function next() {
          if (index < segments.length) {
            bubble.appendChild(el('span', 'yura-faq-seg', segments[index]));
            index += 1;
            messages.scrollTop = messages.scrollHeight;
            if (index < segments.length) window.setTimeout(next, 480);
            else finish();
          } else {
            finish();
          }
        }
        function finish() {
          if (link) {
            var a = el('a', 'yura-faq-link', link.label);
            a.href = link.href;
            bubble.appendChild(document.createElement('br'));
            bubble.appendChild(a);
            messages.scrollTop = messages.scrollHeight;
          }
        }
        next();
      }, delay);
    }

    function showChips() {
      chips.textContent = '';
      CHIPS.forEach(function (label) {
        var chip = el('button', 'yura-faq-chip', label);
        chip.type = 'button';
        chip.addEventListener('click', function () { ask(label); });
        chips.appendChild(chip);
      });
    }

    function ask(text) {
      var value = (text || '').trim();
      if (!value) return;
      addMessage(value, 'user');
      history.push({ who: 'user', text: value });
      var item = findAnswer(value);
      if (item) {
        history.push({ who: 'bot', text: item.answer, link: item.link || null });
        addBotAnswer(item.answer, item.link);
      } else {
        var fallbackLink = { label: 'お問い合わせ', href: 'contact.html' };
        history.push({ who: 'bot', text: FALLBACK, link: fallbackLink });
        addBotAnswer(FALLBACK, fallbackLink);
      }
      saveHistory();
    }

    function toggle(open) {
      window.setTimeout(fitPanel, 60);
      var willOpen = typeof open === 'boolean' ? open : panel.hidden;
      panel.hidden = !willOpen;
      fab.setAttribute('aria-expanded', String(willOpen));
      if (willOpen && !greeted) {
        greeted = true;
        history.push({ who: 'bot', text: GREETING, link: null });
        saveHistory();
        addBotAnswer(GREETING, null, { dots: false, delay: 300 });
        showChips();
      }
      if (willOpen) {
        messages.scrollTop = messages.scrollHeight;
        input.focus();
      }
    }

    restoreHistory();

    /* スマホのキーボード表示時、見えている範囲にパネルを合わせる */
    var vv = window.visualViewport;
    function fitPanel() {
      if (!vv) return;
      var keyboardOpen = window.innerHeight - vv.height > 80;
      if (!panel.hidden && keyboardOpen) {
        panel.style.height = Math.max(240, vv.height - 16) + 'px';
        panel.style.bottom = (window.innerHeight - vv.height - vv.offsetTop + 8) + 'px';
      } else {
        panel.style.height = '';
        panel.style.bottom = '';
      }
    }
    if (vv) {
      vv.addEventListener('resize', fitPanel);
      vv.addEventListener('scroll', fitPanel);
    }

    fab.addEventListener('click', function () { toggle(); });
    close.addEventListener('click', function () { toggle(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !panel.hidden) toggle(false);
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ask(input.value);
      input.value = '';
      input.focus();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
