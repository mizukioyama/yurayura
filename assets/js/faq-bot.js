/* ゆらゆら FAQボット
   用意したQ&Aをキーワード照合で返す自動応答。外部送信は一切しない。
   回答データ（FAQ_DATA）はサイトの確定情報とあわせて保守する。 */
(function () {
  'use strict';

  var FAQ_DATA = [
    { keywords: ['申込締切', '締切', 'いつまで', '申込期間', '募集期間', '受付期間', '応募締切', '申し込みたい'],
      answer: '申込の締切は**2027年1月15日（金）20時**です。受付は2026年11月28日11時に始まっています。期間内に申込フォームからお申し込みください。',
      link: { label: '出展を申し込む', href: 'apply.html' } },
    { keywords: ['申込方法', '申し込み方', '応募方法', '申込フォーム', 'どうやって', '申し込む', '応募したい', '出展したい', '申込ページ'],
      answer: '公式サイト「出展を申し込む」ページの**申込フォーム**からお申し込みください。作品数が未定でも申し込めます。',
      link: { label: '出展を申し込む', href: 'apply.html' } },
    { keywords: ['支払い', '支払', '振込', '銀行', '支払期限', 'いつまで払う', '払う'],
      answer: 'お支払いは**銀行振込**です。振込先は参加確定後にご案内します。お支払い期限は**2027年1月31日（日）**です。' },
    { keywords: ['参加費', '費用', '料金', '金額', 'お金'],
      answer: '参加費は**20,000円**です。' },
    { keywords: ['募集人数', '何名', '定員', '何人', '募集'],
      answer: '募集人数は**6名**です。' },
    { keywords: ['作品数', '何点', '点数', '何作品', '何枚'],
      answer: '出展は**1人最大6点**までです。作品数が未定でも申し込めます。「未定」を選んだ方や作品数が変わる可能性がある方には、**募集締切日（2027年1月15日）**の前にこちらから確認のご連絡をします。' },
    { keywords: ['サイズ', '大きさ', 'F4', '号数', '寸法', '何号', '大きい', '大きな'],
      answer: '作品サイズは**F4号を目安**としています。F4号より大きい作品は、会場の壁面や配置条件を確認して展示可否をお伝えします。' },
    { keywords: ['ジャンル', '技法', '写真', '立体', '映像', '絵画', '抽象画', '工芸', 'ドローイング', '版画', 'メディアアート'],
      answer: 'ジャンルや技法は問いません。抽象画・絵画・ドローイング・版画・写真・立体・工芸・映像など、さまざまな表現を歓迎します。' },
    { keywords: ['会期', 'いつ開催', '開催日', '展示期間', '何日', 'いつから', 'いつまで開催'],
      answer: '第2回の会期は**2027年3月20日（土）〜28日（日）**です。会場は岩手県盛岡市のLife Art Gallery auswahiです。',
      link: { label: '展示情報を見る', href: 'exhibitions.html' } },
    { keywords: ['会場', 'どこ', '場所', '住所'],
      answer: '会場は**Life Art Gallery auswahi**（岩手県盛岡市大通3丁目7−9 東北堂大通ビル3F）です。',
      link: { label: '展示情報を見る', href: 'exhibitions.html' } },
    { keywords: ['面積', '広さ', '何㎡', '広い', '会場の広さ'],
      answer: '会場全体の面積は**68.33㎡**です。使用可能な展示面積は**約58㎡**です。' },
    { keywords: ['搬入', '発送', '届ける', '持ち込み', '持込', '直接搬入', '到着日', '送り方'],
      answer: '搬入（作品到着日）は**2027年3月20日（土）**です。発送が基本で、持ち込みも可能です。申込フォームで搬入方法の希望をお選びください（未定・相談したい、でも構いません）。' },
    { keywords: ['搬出', '撤去', '返送', '返送日', '返送方法', 'いつ返ってくる', '帰ってくる', '返ってくる'],
      answer: '撤去（作品返送日）は**2027年3月28日（日）**です。返送は原則として**ヤマト運輸**を利用します。梱包後の三辺合計が200cm以上の荷物は、佐川急便を基本に個別に確認します。' },
    { keywords: ['送料', '配送費', '発送費用', '運賃', '着払い', '発払い', '送料はいくら'],
      answer: '**往復送料は出展者（Artist）の負担**です。発送は発払いを推奨します。着払いを希望する場合は、発送前にご相談ください。' },
    { keywords: ['発送期限', '返送料', '精算'],
      answer: '発送期限と、返送時の発払い手配・返送料の精算方法は、**決まり次第ご案内します**。搬入（作品到着日）は2027年3月20日（土）です。' },
    { keywords: ['梱包', '包み方', '梱包材', 'ダンボール'],
      answer: '返送にも耐えられる梱包をお願いします。返送には、発送時の梱包材を原則として再利用します。資材の破損・劣化や追加の資材・費用が必要なときは、事前に協議して安全な返送を優先します。' },
    { keywords: ['保険', '補償', '破損', '壊れた', '事故', '紛失', '汚損'],
      answer: '作品保険への加入は**任意**です。高額な作品や破損しやすい作品は、保険の検討をおすすめします。輸送中・展示中などの補償の有無は契約ごとにご確認ください。破損・汚損・紛失が発生した場合は、状態と状況を記録して速やかにご連絡します。' },
    { keywords: ['パーティー', '交流', '懇親', '飲み会', '会費', '会費はいくら'],
      answer: '交流パーティーは**3月27日（土）の夜**に予定しています。会費は**出展者3,000円、一般参加4,000円**です。出展者でない方も参加でき、一般参加のお申し込みはInstagramのDMからお願いします。会場は盛岡市内で、場所・時間は決まり次第ご案内します。' },
    { keywords: ['キャンセル', '辞退', '返金', 'やめたい', '中止'],
      answer: '参加を辞退する場合は運営へご連絡ください。お支払いいただいた参加費は**返金しません**。主催者都合による中止は、辞退とは区別して取り扱います。' },
    { keywords: ['選考', '確定', '審査', '結果', '落選'],
      answer: '応募と参加確定は別です。申込後に運営が確認・選考し、参加確定の方へ金額・支払い方法・期限を個別にご案内します。' },
    { keywords: ['在廊', '会場にいる', '当番', '行かないと'],
      answer: '会期中の在廊は原則として運営が担当します。**会場にいる必要はありません**。' },
    { keywords: ['販売', '購入', '買いたい', 'オーダー', '注文', '値段', '価格', '売れる'],
      answer: '購入やオーダー制作の希望者は、原則として**Artistへご紹介**します。売買条件や制作内容は、Artistと希望者の間で相談していただきます。作品の購入は、お問い合わせフォームからもご相談いただけます。',
      link: { label: 'お問い合わせ', href: 'contact.html' } },
    { keywords: ['プロフィール', 'キャプション', 'ボード', '自己紹介'],
      answer: '会場に設置するプロフィール文章・プロフィールボードと作品キャプションは、**各自でご用意ください**。形式やサイズなどの指定がある場合は、参加確定後に運営からご案内します。' },
    { keywords: ['作品説明', '作品の説明', '説明文', '説明してほしい', '代わりに説明', '説明は必要'],
      answer: '来場者への作品説明は、希望すればスタッフが代わりに行います。申込フォームで「説明してほしい」を選び、内容をご記入ください。**作品1の説明は必須**です。' },
    { keywords: ['掲載', '載せ', 'ギャラリーページ', 'ギャラリー掲載', '告知', '画像使用', 'SNS', 'チラシ', '宣伝'],
      answer: '公式サイトのギャラリーページへの掲載は、申込時に希望を選べます。掲載内容は掲載前にご確認いただけますし、後からの変更・取り下げの相談も可能です。告知で作品画像を使う場合も希望を選べます（使う場合はArtist名を添えて紹介します）。' },
    { keywords: ['設備', '照明', 'テーブル', '椅子', 'ピクチャーレール', 'ワイヤー', '電源'],
      answer: '会場にはピクチャーレール・展示ワイヤーの設置があり、照明の色を変更できます（調整できる範囲は確認中です）。テーブル・椅子の設備もあります。数量は確認中のため、利用を希望する場合は必要数を事前にお知らせください。' },
    { keywords: ['吊るし', '吊り', '特殊な設置', '設置方法', 'インスタレーション'],
      answer: '吊るし展示や特殊な設置は**事前にご相談ください**。作品の寸法・重量、希望する固定方法、必要な備品をお知らせいただければ、会場の設備と安全条件を確認します。' },
    { keywords: ['壊れやすい', '凹凸', '剥離', '立体作品', '重い', '重量'],
      answer: '凹凸のある作品、剥離しやすい作品、壊れやすい立体作品などは事前相談の対象です。状態・重量・固定方法を確認し、展示方法の調整や展示見送りを相談する場合があります。申込時は、取り扱い上の注意点を必ずあわせてご記入ください。' },
    { keywords: ['流れ', '手順', 'ステップ', '申し込んだら', 'その後'],
      answer: '参加までの流れは、募集内容の確認 → 申込 → 運営による確認・選考 → 参加確定・支払い → 作品準備・搬入 → 展示・撤収・返送、です。' },
    { keywords: ['ゆらゆらとは', 'どんな展示', 'グループ展'],
      answer: '「ゆらゆら」は、多様な作品と人が出会うグループ展です。それぞれの表現と鑑賞する人の自由な感じ方を大切にし、全国各地での継続開催を目指しています。第1回は2026年10月に横浜で開催しました。',
      link: { label: '展示コンセプトを見る', href: 'concept.html' } },
    { keywords: ['理念', 'テーマ', 'コンセプト', 'ゆらぎ', '体感', '感じる', '余白', '大切にしている'],
      answer: '「ゆらゆら」が大切にしているのは、作品との出会いが日々の見え方を少し変える可能性です。**意味を言葉にできなくても、ただ眺めていてもかまいません**。何を受け取るかは一人ひとりに委ねられていて、作品の前で立ち止まり、自分で感じ、考えるきっかけになる時間を目指しています。',
      link: { label: '展示コンセプトを見る', href: 'concept.html' } },
    { keywords: ['過去の企画', '過去の展示', 'これまで', '開催実績', '実績', '横浜'],
      answer: 'これまでの企画として、**2026年10月6日から12日**に横浜のGallery Charlotte.Usagiで、第1回グループ展「ゆらゆら」を開催しました。4名のArtistが出展し、全24点を展示しました。',
      link: { label: '展示一覧を見る', href: 'exhibitions.html' } },
    { keywords: ['主催者', '主催', '運営', '企画者', 'どんな人'],
      answer: '主催者は、作品と空間を通して**こころや思考に余白をつくる**ための展示を企画しています。「理解するのではなく体感する」時間を大切にしていて、生きづらさや解消しきれない感情を抱える日々の中で、少しでも安らげる時間をつくりたいという思いが企画のきっかけです。',
      link: { label: '主催者プロフィールを見る', href: 'profile.html' } },
    { keywords: ['オンラインショップ', '通販', 'ショップ', 'ネットショップ'],
      answer: 'オンラインショップは**準備中**です。作品の購入については、お問い合わせフォームからご相談ください。',
      link: { label: 'お問い合わせ', href: 'contact.html' } },
    { keywords: ['変更', '修正', '作品数が変わった', '内容を変えたい'],
      answer: '作品数に変更がある場合は、募集締切日（2027年1月15日）の前にこちらから確認のご連絡をします。その他の変更は、お問い合わせページからご連絡ください。',
      link: { label: 'お問い合わせ', href: 'contact.html' } },
    { keywords: ['問い合わせ', '連絡', '質問したい', '相談', 'メール', '電話', 'DM'],
      answer: 'ご質問は、お問い合わせページのフォームか、InstagramのDMで受け付けています。',
      link: { label: 'お問い合わせ', href: 'contact.html' } }
  ];

  var FALLBACK = 'すみません、その質問へのお答えは用意していません。お問い合わせページか、InstagramのDMでご質問ください。';
  var GREETING = 'こんにちは。「ゆらゆら」についての質問にお答えします。第2回（盛岡）の申込・参加はもちろん、理念や過去の企画についても聞いてください。';
  var CHIPS = ['申込はいつまで？', '参加費はいくら？', '作品は何点まで？', 'パーティーについて', '会場はどこ？', 'ゆらゆらとは？', '理念について', '過去の企画', '主催者について'];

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

  /* 回答中の **...** を太字で描く（重要ポイントの表記） */
  function fillRich(node, text) {
    var parts = text.split(/\*\*([^*]+)\*\*/g);
    parts.forEach(function (part, i) {
      if (!part) return;
      if (i % 2 === 1) node.appendChild(el('strong', null, part));
      else node.appendChild(document.createTextNode(part));
    });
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
    fab.innerHTML = '<svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true"><defs><filter id="yura-fab-washi" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.19 0 0 0 0 0.23 0 0 0 0 0.02 0 0 0 0.16 0"/><feComposite operator="over" in2="SourceGraphic"/></filter><clipPath id="yura-fab-bub"><ellipse cx="49" cy="40" rx="30" ry="23"/><circle cx="34" cy="64" r="6.5"/><circle cx="26" cy="73" r="3.6"/></clipPath></defs><g clip-path="url(#yura-fab-bub)"><rect x="14" y="12" width="70" height="66" fill="#f3f3ed"/><rect x="14" y="12" width="70" height="66" fill="#303a05" filter="url(#yura-fab-washi)" opacity="0.55"/></g></svg>';

    var panel = el('div', 'yura-faq-panel');
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'ゆらゆら質問ボット');

    var head = el('div', 'yura-faq-head');
    var headText = el('div');
    headText.appendChild(el('div', 'yura-faq-head-title', 'ゆらゆら 質問ボット'));
    headText.appendChild(el('div', 'yura-faq-head-sub', 'ゆらゆらの理念や申込などの質問に答えます。'));
    head.appendChild(headText);
    var clear = el('button', 'yura-faq-clear', 'クリア');
    clear.type = 'button';
    clear.setAttribute('aria-label', '会話履歴をクリア');
    head.appendChild(clear);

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

    var note = el('div', 'yura-faq-note');
    var noteText = el('span', 'yura-faq-note-text', '自動応答で、よくある質問にお答えします。');
    note.appendChild(noteText);
    var close = el('button', 'yura-faq-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', '質問ボットを閉じる');
    note.appendChild(close);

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
    function clearHistory() {
      history = [];
      saveHistory();
      messages.innerHTML = '';
      greeted = true;
      history.push({ who: 'bot', text: GREETING, link: null });
      saveHistory();
      addBotAnswer(GREETING, null, { dots: false, delay: 300 });
      showChips();
      input.focus();
    }
    clear.addEventListener('click', clearHistory);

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
      var bubble = el('div', 'yura-faq-bubble');
      if (who === 'bot') fillRich(bubble, text);
      else bubble.textContent = text;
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
          var marks = (part.slice(0, cut).match(/\*\*/g) || []).length;
          if (marks % 2 === 1) {
            var closeIdx = part.indexOf('**', cut);
            if (closeIdx === -1) break;
            cut = closeIdx + 2;
          }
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
            var seg = el('span', 'yura-faq-seg');
            fillRich(seg, segments[index]);
            bubble.appendChild(seg);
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
      if (vk) { try { vk.overlaysContent = willOpen; } catch (e) { /* 未対応環境では何もしない */ } }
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

    /* スマホのキーボード表示時、見えている範囲いっぱいにパネルを広げる。
       仮想キーボードAPIが使える環境ではキーボードの正確な上端に合わせ、
       使えない環境では visualViewport で近似する。 */
    var vv = window.visualViewport;
    var vk = 'virtualKeyboard' in navigator ? navigator.virtualKeyboard : null;

    /* 一時診断: URLに ?diag=1 がある時だけ、注記欄に実測値を表示する */
    var diag = /[?&]diag=1(?:&|$)/.test(window.location.search);
    /* 一時診断2: ?diag=2 では仮想キーボードAPIを使わず、見える範囲の
       高さ（visualViewport）だけで合わせる方式を試す */
    if (/[?&]diag=2(?:&|$)/.test(window.location.search)) { vk = null; diag = true; }
    function renderDiag() {
      if (!diag) return;
      var r = panel.getBoundingClientRect();
      function n(x) { return Math.round(x * 10) / 10; }
      noteText.textContent =
        'inH=' + window.innerHeight +
        ' vvH=' + (vv ? n(vv.height) : '-') +
        ' vvT=' + (vv ? n(vv.offsetTop) : '-') +
        ' vkH=' + (vk && vk.boundingRect ? n(vk.boundingRect.height) : '-') +
        ' sc=' + (vv ? n(vv.scale) : '-') +
        ' sy=' + Math.round(window.scrollY) +
        ' rectB=' + n(r.bottom) +
        ' stT=' + (panel.style.top || '-') +
        ' stH=' + (panel.style.height || '-');
    }
    if (diag) window.setInterval(renderDiag, 400);
    function fitPanel() {
      if (panel.hidden) return;
      if (vk && vk.boundingRect && vk.boundingRect.height > 0) {
        /* キーボード表示中は余白ゼロ: 上端・左右とも画面端に密着させる */
        var topEdge = vv ? vv.offsetTop : 0;
        panel.style.left = '0px';
        panel.style.right = '0px';
        /* Android Chrome では boundingRect.top の座標がずれる不具合があるため使わない
           （実機測定：開き直し時に約28pxずれる）。上端は高さだけから求める。
           下端はキーボードの上端に密着させる（余白なし） */
        var kbTop = window.innerHeight - vk.boundingRect.height;
        panel.style.top = topEdge + 'px';
        panel.style.height = Math.max(240, kbTop - topEdge) + 'px';
        panel.style.bottom = 'auto';
        panel.classList.add('yura-faq-kb');
        /* 実機では、開き直し時に innerHeight とキーボードの実際の位置が
           ずれることがある（座標の基準が食い違う）。式の結果を信じ切らず、
           パネル下端の実際の表示位置を測ってキーボード上端に合わせ直す。
           下端の目標は「見えている範囲の高さ − キーボードの高さ」。 */
        if (vv) {
          var targetBottom = vv.height - vk.boundingRect.height;
          var delta = targetBottom - panel.getBoundingClientRect().bottom;
          if (Math.abs(delta) > 1) {
            panel.style.height = Math.max(240, (kbTop - topEdge) + delta) + 'px';
          }
        }
        return;
      }
      panel.classList.remove('yura-faq-kb');
      if (!vv) return;
      var keyboardOpen = window.innerHeight - vv.height > 80;
      if (keyboardOpen) {
        panel.style.left = '0px';
        panel.style.right = '0px';
        panel.style.top = vv.offsetTop + 'px';
        panel.style.height = Math.max(240, vv.height) + 'px';
        panel.style.bottom = 'auto';
        panel.classList.add('yura-faq-kb');
        /* こちらも実測で下端を合わせ直す（目標は見えている範囲の下端） */
        var fbDelta = vv.height - panel.getBoundingClientRect().bottom;
        if (Math.abs(fbDelta) > 1) {
          panel.style.height = Math.max(240, vv.height + fbDelta) + 'px';
        }
      } else {
        panel.style.top = '';
        panel.style.height = '';
        panel.style.bottom = '';
        panel.style.left = '';
        panel.style.right = '';
      }
    }
    /* キーボードの開閉はイベントの届くタイミングが一定しないため、
       入力欄にフォーカスがある間は毎フレーム合わせ直して追随させる */
    var kbLoop = 0;
    function startKbLoop() {
      if (kbLoop) return;
      var tick = function () {
        fitPanel();
        if (document.activeElement === input && !panel.hidden) {
          kbLoop = window.requestAnimationFrame(tick);
        } else {
          kbLoop = 0;
          fitPanel();
        }
      };
      kbLoop = window.requestAnimationFrame(tick);
    }
    if (vk) vk.addEventListener('geometrychange', fitPanel);
    if (vv) {
      vv.addEventListener('resize', fitPanel);
      vv.addEventListener('scroll', fitPanel);
    }

    input.addEventListener('focus', function () { startKbLoop(); window.setTimeout(fitPanel, 350); });
    input.addEventListener('blur', function () { window.setTimeout(fitPanel, 60); });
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
