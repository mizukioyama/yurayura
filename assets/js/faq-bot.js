/* ゆらゆら FAQボット
   用意したQ&Aをキーワード照合で返す自動応答。外部送信は一切しない。
   回答データ（FAQ_DATA）はサイトの確定情報とあわせて保守する。 */
(function () {
  'use strict';

  var FAQ_DATA = [
    { keywords: ['申込締切', '締切', '締め切り', 'いつまで', '申込期間', '募集期間', '受付期間', '応募締切', '申し込みたい', '申込期限', '応募期限', '募集締切', '期限', '受付終了', 'いつまで申し込める'],
      recruit: true,
      answer: '申込の締切は**2027年2月15日（月）20時**です。受付は2026年11月28日11時に始まっています。期間内に申込フォームからお申し込みください。',
      link: { label: '出展を申し込む', href: 'apply.html' } },
    { keywords: ['申込方法', '申し込み方', '申し込み方法', '応募方法', '申込フォーム', 'どうやって', '申し込む', '応募したい', '出展したい', '申込ページ', '参加方法', '参加したい', '出展方法', '申込の仕方', 'どうやって参加', 'どうやって申し込む', '参加するには', 'エントリー', '申込', '申し込み', '応募', '出展', '参加'],
      recruit: true,
      answer: '公式サイト「出展を申し込む」ページの**申込フォーム**からお申し込みください。作品数が未定でも申し込めます。',
      link: { label: '出展を申し込む', href: 'apply.html' } },
    { keywords: ['グッズ', '物販', 'ポストカード', '手数料', '販売したい', 'グッズ販売', '売りたい'],
      recruit: true,
      answer: '会場では、出展者の作品グッズを販売できます。ゆらゆらが用意して販売する形（和紙ポストカードなど）は販売手数料が**20%**、ご自身で印刷・用意したグッズは**10%**です。ゆらゆらが用意する場合の販売価格はゆらゆらで決め、売上は手数料を引いて会場で精算してお渡しします（振込も可能です）。画像データの受け渡しは参加確定後に個別にご案内します。希望は申込フォームでお選びください。',
      link: { label: '出展を申し込む', href: 'apply.html' } },
    { keywords: ['支払い', '支払', '振込', '振り込み', '振込先', '銀行', '支払期限', 'いつまで払う', '払う', '支払い方法', '払い方', 'いつ払う', '口座'],
      answer: 'お支払いは**銀行振込**です。振込先は参加確定後にご案内します。お支払い期限は**参加確定後14日以内（最終2027年2月28日まで）**です。' },
    { keywords: ['参加費', '費用', '料金', '金額', 'お金', 'いくら', '参加費用', 'いくらかかる', '参加費はいくら'],
      recruit: true,
      answer: '参加費は**20,000円**です。' },
    { keywords: ['募集人数', '何名', '定員', '何人', '募集', '何名まで', '人数', '空き', '枠', 'あと何名'],
      recruit: true,
      answer: '募集人数は**6名**です。' },
    { keywords: ['作品数', '何点', '点数', '何作品', '何枚', '何点まで', '何点出せる', '出せる数', '点数制限', '何作品まで', '作品'],
      recruit: true,
      answer: '出展は**1人最大6点**までです。作品数が未定でも申し込めます。「未定」を選んだ方や作品数が変わる可能性がある方には、**募集締切日（2027年2月15日）**の前にこちらから確認のご連絡をします。' },
    { keywords: ['サイズ', '大きさ', 'F4', '号数', '寸法', '何号', '大きい', '大きな', 'F4号', 'サイズ制限', '大きさ制限', '何号まで', '大きな作品'],
      recruit: true,
      answer: '作品サイズは**F4号を目安**としています。F4号より大きい作品は、会場の壁面や配置条件を確認して展示可否をお伝えします。' },
    { keywords: ['写真展示', '写真の展示', '写真作品', '額装', '額縁', 'コルクボード', '写真を飾る', '写真の額'],
      answer: '写真作品は、**1枚ずつ額に入れる**、**コルクボードに複数枚貼る**など、展示したいイメージに合わせて自由に考えていただけます。大きさは**F4号（333×242mm）が目安**で、超えても大丈夫です。額またはコルクボードと吊り下げ金具をご用意ください。郵送の場合は、額装・固定した状態で、返送にも耐える梱包でお願いします。イメージが決まっていなくても、申込時やお問い合わせでご相談いただけます。',
      link: { label: '写真作品の展示を見る', href: 'genre-photo.html' } },
    { keywords: ['絵画の展示', 'キャンバス', '絵画の額', '絵の展示'],
      answer: '絵画は、**額に入れて並べる**、**キャンバスのまま見せる**など自由に考えていただけます。額装は必須ではありません。吊り下げ金具をご用意ください。大きさは**F4号（333×242mm）が目安**で、超えても大丈夫です。',
      link: { label: '絵画の展示案内を見る', href: 'genre-painting.html' } },
    { keywords: ['映像の展示', 'モニター', 'プロジェクター', 'ループ再生', '音響'],
      answer: '映像は、モニターで流す、壁に映す、音と一緒に見せるなど自由に考えていただけます。機材・再生方法・電源・暗さは**要相談**です。申込前にご相談ください。',
      link: { label: '映像の展示案内を見る', href: 'genre-video.html' } },
    { keywords: ['立体の展示', '設置', '台に置く', '吊るす', 'インスタレーションの展示'],
      answer: '立体・設置は、台に置く、壁や天井から吊るす、空間に広げるなど自由に考えていただけます。置く場所と動線、安全性を確認しながら一緒に考えます。',
      link: { label: '立体・設置の展示案内を見る', href: 'genre-object.html' } },
    { keywords: ['ジャンル', '技法', '写真', '立体', '映像', '絵画', '抽象画', '工芸', 'ドローイング', '版画', 'メディアアート', 'どんな作品', '作品の種類', '油絵', '水彩', '日本画', 'イラスト', '何でも'],
      recruit: true,
      answer: 'ジャンルや技法は問いません。抽象画・絵画・ドローイング・版画・写真・立体・工芸・映像など、さまざまな表現を歓迎します。' },
    { keywords: ['会期', 'いつ開催', '開催日', '展示期間', '何日', 'いつから', 'いつまで開催', 'いつやる', 'いつある', '開催期間', '日程', 'スケジュール', '開催', 'いつ'],
      recruit: true,
      answer: '第2回の会期は**2027年3月20日（土）〜28日（日）**です。会場は岩手県盛岡市のLife Art Gallery auswahiです。',
      link: { label: '展示情報を見る', href: 'exhibitions.html' } },
    { keywords: ['会場', 'どこ', '場所', '住所', 'アクセス', '行き方', 'どこで', '会場は', '場所は', '会場名', 'ギャラリー'],
      recruit: true,
      answer: '会場は**Life Art Gallery auswahi**（岩手県盛岡市大通3丁目7−9 東北堂大通ビル3F）です。',
      link: { label: '展示情報を見る', href: 'exhibitions.html' } },
    { keywords: ['面積', '広さ', '何㎡', '広い', '会場の広さ', '何平米', 'どのくらい広い', '広さは'],
      answer: '会場全体の面積は**68.33㎡**です。使用可能な展示面積は**約58㎡**です。' },
    { keywords: ['搬入', '発送', '届ける', '持ち込み', '持込', '直接搬入', '到着日', '送り方', '送る', '郵送', '宅配', '搬入方法', '搬入日', 'いつ送る', '持っていく', '作品を送る', '送りたい', '送り'],
      answer: '搬入（作品到着日）は**2027年3月20日（土）**です。発送が基本で、持ち込みも可能です。申込フォームで搬入方法の希望をお選びください（未定・相談したい、でも構いません）。' },
    { keywords: ['搬出', '撤去', '返送', '返送日', '返送方法', 'いつ返ってくる', '帰ってくる', '返ってくる', '返却', '戻ってくる', '搬出日', '撤収'],
      answer: '撤去（作品返送日）は**2027年3月28日（日）**です。返送は原則として**ヤマト運輸**を利用します。梱包後の三辺合計が200cm以上の荷物は、佐川急便を基本に個別に確認します。' },
    { keywords: ['送料', '配送費', '配送料', '発送費用', '運賃', '着払い', '発払い', '送料はいくら', '送料の負担', 'いくらかかる'],
      answer: '**往復送料は出展者（Artist）の負担**です。発送は発払いを推奨します。着払いを希望する場合は、発送前にご相談ください。' },
    { keywords: ['発送期限', '返送料', '精算', 'いつまでに送る', '送る期限', '発送の期限', 'いつまでに送', '送れば'],
      answer: '発送期限と、返送時の発払い手配・返送料の精算方法は、**決まり次第ご案内します**。搬入（作品到着日）は2027年3月20日（土）です。' },
    { keywords: ['梱包', '包み方', '梱包材', 'ダンボール', '包装', '梱包方法', '梱包の仕方'],
      answer: '返送にも耐えられる梱包をお願いします。返送には、発送時の梱包材を原則として再利用します。資材の破損・劣化や追加の資材・費用が必要なときは、事前に協議して安全な返送を優先します。' },
    { keywords: ['保険', '補償', '破損', '壊れた', '事故', '紛失', '汚損', '壊れたら', '破損したら', '保険は', '補償は'],
      answer: '作品保険への加入は**任意**です。高額な作品や破損しやすい作品は、保険の検討をおすすめします。輸送中・展示中などの補償の有無は契約ごとにご確認ください。破損・汚損・紛失が発生した場合は、状態と状況を記録して速やかにご連絡します。' },
    { keywords: ['パーティー', '交流', '懇親', '飲み会', '会費', '会費はいくら', '交流会', '懇親会', 'パーティー参加', '一般参加', '誰でも参加', '参加したい', 'パーティ'],
      answer: '交流パーティーは**3月27日（土）の夜**に予定しています。会費は**出展者3,000円、一般参加4,000円**です。出展者でない方も参加でき、一般参加のお申し込みはInstagramのDMからお願いします。会場は盛岡市内で、場所・時間は決まり次第ご案内します。',
      link: { label: '交流パーティーのご案内を見る', href: 'party.html' } },
    { keywords: ['キャンセル', '辞退', '返金', 'やめたい', '中止', 'キャンセル料', '辞退したい', 'やめる', '参加できない'],
      answer: '参加を辞退する場合は運営へご連絡ください。お支払いいただいた参加費は**返金しません**。主催者都合による中止は、辞退とは区別して取り扱います。' },
    { keywords: ['選考', '確定', '審査', '結果', '落選', '合否', '結果はいつ', '選考方法', '選考は'],
      answer: '応募と参加確定は別です。申込後に運営が確認・選考し、参加確定の方へ金額・支払い方法・期限を個別にご案内します。' },
    { keywords: ['在廊', '会場にいる', '当番', '行かないと', '在廊は', '会場に行く必要', '行かなくて'],
      answer: '会期中の在廊は原則として運営が担当します。**会場にいる必要はありません**。' },
    { keywords: ['販売', '購入', '買いたい', 'オーダー', '注文', '値段', '価格', '売れる', '売りたい', '買えますか', '作品を買う'],
      answer: '購入やオーダー制作の希望者は、原則として**Artistへご紹介**します。売買条件や制作内容は、Artistと希望者の間で相談していただきます。作品の購入は、お問い合わせフォームからもご相談いただけます。',
      link: { label: 'お問い合わせ', href: 'contact.html' } },
    { keywords: ['プロフィール', 'キャプション', 'ボード', '自己紹介', 'プロフィールボード', '紹介文'],
      answer: '会場に設置するプロフィール文章・プロフィールボードと作品キャプションは、**各自でご用意ください**。形式やサイズなどの指定がある場合は、参加確定後に運営からご案内します。' },
    { keywords: ['作品説明', '作品の説明', '説明文', '説明してほしい', '代わりに説明', '説明は必要', '説明', '説明してもらえる'],
      answer: '来場者への作品説明は、希望すればスタッフが代わりに行います。申込フォームで「説明してほしい」を選び、内容をご記入ください。**作品1の説明は必須**です。' },
    { keywords: ['掲載', '載せ', 'ギャラリーページ', 'ギャラリー掲載', '告知', '画像使用', 'SNS', 'チラシ', '宣伝', '載せたい', '掲載希望', '紹介'],
      answer: '公式サイトのギャラリーページへの掲載は、申込時に希望を選べます。掲載内容は掲載前にご確認いただけますし、後からの変更・取り下げの相談も可能です。告知で作品画像を使う場合も希望を選べます（使う場合はArtist名を添えて紹介します）。' },
    { keywords: ['設備', '照明', 'テーブル', '椅子', 'ピクチャーレール', 'ワイヤー', '電源', '会場の設備', '使える設備', '照明は'],
      answer: '会場にはピクチャーレール・展示ワイヤーの設置があり、照明の色を変更できます（調整できる範囲は確認中です）。テーブル・椅子の設備もあります。数量は確認中のため、利用を希望する場合は必要数を事前にお知らせください。' },
    { keywords: ['吊るし', '吊り', '特殊な設置', '設置方法', 'インスタレーション', '展示方法', '吊るす', '掛ける', '設置したい'],
      answer: '吊るし展示や特殊な設置は**事前にご相談ください**。作品の寸法・重量、希望する固定方法、必要な備品をお知らせいただければ、会場の設備と安全条件を確認します。' },
    { keywords: ['壊れやすい', '凹凸', '剥離', '立体作品', '重い', '重量', '注意点', '取り扱い', '重さ'],
      answer: '凹凸のある作品、剥離しやすい作品、壊れやすい立体作品などは事前相談の対象です。状態・重量・固定方法を確認し、展示方法の調整や展示見送りを相談する場合があります。申込時は、取り扱い上の注意点を必ずあわせてご記入ください。' },
    { keywords: ['流れ', '手順', 'ステップ', '申し込んだら', 'その後', '参加の流れ', '申込後の流れ', '全体の流れ'],
      recruit: true,
      answer: '参加までの流れは、募集内容の確認 → 申込 → 運営による確認・選考 → 参加確定・支払い → 作品準備・搬入 → 展示・撤収・返送、です。' },
    { keywords: ['ゆらゆらとは', 'どんな展示', '企画グループ展', 'ゆらゆらって', 'ゆらゆらについて', 'ゆらゆら'],
      answer: '「ゆらゆら」は、多様な作品と人が出会う企画グループ展です。それぞれの表現と鑑賞する人の自由な感じ方を大切にし、全国各地での継続開催を目指しています。第1回は2026年10月に横浜で開催しました。',
      link: { label: '展示コンセプトを見る', href: 'concept.html' } },
    { keywords: ['理念', 'テーマ', 'コンセプト', 'ゆらぎ', '体感', '感じる', '余白', '大切にしている', '思い', '想い', '大切に', 'メッセージ'],
      answer: '「ゆらゆら」が大切にしているのは、作品との出会いが日々の見え方を少し変える可能性です。**意味を言葉にできなくても、ただ眺めていてもかまいません**。何を受け取るかは一人ひとりに委ねられていて、作品の前で立ち止まり、自分で感じ、考えるきっかけになる時間を目指しています。',
      link: { label: '展示コンセプトを見る', href: 'concept.html' } },
    { keywords: ['過去の企画', '過去の展示について', '過去の展示', 'これまで', '開催実績', '実績', '横浜', '第1回', '前回', '1回目', '横浜の展示'],
      answer: 'これまでの企画として、**2026年10月6日から12日**に横浜のGallery Charlotte.Usagiで、第1回企画グループ展「ゆらゆら」を開催しました。4名のArtistが出展し、全24点を展示しました。',
      link: { label: '展示一覧を見る', href: 'exhibitions.html' } },
    { keywords: ['主催者', '主催', '運営', '企画者', 'どんな人', '誰が', '企画した人', '主催者は'],
      answer: '主催者は、作品と空間を通して**こころや思考に余白をつくる**ための展示を企画しています。「理解するのではなく体感する」時間を大切にしていて、生きづらさや解消しきれない感情を抱える日々の中で、少しでも安らげる時間をつくりたいという思いが企画のきっかけです。',
      link: { label: '主催者プロフィールを見る', href: 'profile.html' } },
    { keywords: ['オンラインショップ', '通販', 'ショップ', 'ネットショップ', '通販は', 'オンライン', 'EC'],
      answer: 'オンラインショップは**準備中**です。作品の購入については、お問い合わせフォームからご相談ください。',
      link: { label: 'お問い合わせ', href: 'contact.html' } },
    { keywords: ['変更', '修正', '作品数が変わった', '内容を変えたい', '変更したい', '申込内容の変更', '作品数を変更'],
      answer: '作品数に変更がある場合は、募集締切日（2027年2月15日）の前にこちらから確認のご連絡をします。その他の変更は、お問い合わせページからご連絡ください。',
      link: { label: 'お問い合わせ', href: 'contact.html' } },
    { keywords: ['問い合わせ', '連絡', '質問したい', '相談', 'メール', '電話', 'DM', '連絡先', '問い合わせ先', '連絡方法', '問い合わせ方法', '質問'],
      answer: 'ご質問は、お問い合わせページのフォームか、InstagramのDMで受け付けています。',
      link: { label: 'お問い合わせ', href: 'contact.html' } },
    { keywords: ['協賛', '協賛金', '協賛したい', '協賛について', '協賛の仕方', '協賛方法', 'スポンサー', '支援したい', '応援したい', '支援', '応援', '寄付', 'サポート'],
      answer: '「ゆらゆら」では、第2回（盛岡）への**協賛**を受け付けています。協賛金は**3,000円から6種類**で、お礼としてお名前の掲載やポストカード、作品などをお渡しします。受付は**2027年3月19日まで**です。10,000円以上の協賛では、額装（別料金・3,000円〜10,000円程度）も選べます。複数のものを組み合わせて、それぞれ5個までお申し込みいただけます。それ以上は複数回に分けてお申し込みください。返礼は個数分をお送りします。詳しくはSupportページをご覧ください。',
      link: { label: '協賛のご案内を見る', href: 'support.html#sponsor' } },
    /* 展示全般の質問には今回（第2回）の概要を返す。個別の回答より
       優先されないよう、データの最後に置く（同点では先の項目が勝つ） */
    { keywords: ['展示について', '展示', '今回の展示', '展示の概要', '展示情報', '次回', '第2回', '今回', '展示会', '展覧会', '概要'],
      recruit: true,
      answer: '第2回「ゆらゆら」は、**2027年3月20日（土）〜28日（日）**に、岩手県盛岡市の**Life Art Gallery auswahi**で開催します。出展申込の締切は**2027年2月15日（月）20:00**です。参加費は20,000円、募集は6名、作品は1人最大6点までです。',
      link: { label: '展示情報を見る', href: 'exhibitions.html' } }
  ];

  /* 募集状況の冒頭文。募集期間（exhibitions.json と一致）に合わせて自動で切り替える */
  var APPLY_START = new Date('2026-11-28T11:00:00+09:00').getTime();
  var APPLY_END = new Date('2027-02-15T20:00:00+09:00').getTime();
  function statusPrefix() {
    var now = Date.now();
    if (now < APPLY_START) return '第2回「ゆらゆら」の出展者募集は、2026年11月28日11時に始まります。';
    if (now < APPLY_END) return '現在、第2回「ゆらゆら」の出展者を**募集中**です。';
    return '第2回「ゆらゆら」の**募集は終了しました**。次回の募集は決まり次第ご案内します。';
  }

  var FALLBACK = 'すみません、その質問へのお答えは用意していません。「会期」「会場」「参加費」「申込」「搬入」「パーティー」「理念」のような単語で聞くと答えられます。下の選択肢からも選べます。詳しくはお問い合わせページか、InstagramのDMでご質問ください。';
  var GREETING = 'こんにちは。「ゆらゆら」についての質問にお答えします。第2回（盛岡）の申込・参加はもちろん、理念や過去の企画についても聞いてください。';
  var CHIPS = ['展示について', '申込はいつまで？', '参加費はいくら？', '作品は何点まで？', 'パーティーについて', '会場はどこ？', 'ゆらゆらとは？', '理念について', '過去の企画', '主催者について', '協賛について'];

  function normalize(text) {
    var t = (text || '').replace(/[\s　、。・？?！!「」『』（）()]/g, '');
    /* 全角英数字→半角＋小文字化、カタカナ→ひらがなで表記ゆれを吸収する */
    t = t.replace(/[Ａ-Ｚａ-ｚ０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).toLowerCase();
    t = t.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
    return t;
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
    fab.innerHTML = '<svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true"><defs><filter id="yura-fab-washi" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.95 0 0 0 0 0.95 0 0 0 0 0.93 0 0 0 0.16 0"/></filter><clipPath id="yura-fab-bub"><ellipse cx="49" cy="40" rx="30" ry="23"/><circle cx="34" cy="64" r="6.5"/><circle cx="26" cy="73" r="3.6"/></clipPath></defs><g clip-path="url(#yura-fab-bub)"><rect x="14" y="12" width="70" height="66" fill="#f3f3ed"/></g></svg>';

    var panel = el('div', 'yura-faq-panel');
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'ゆらゆら質問ボット');

    var head = el('div', 'yura-faq-head');
    var headText = el('div');
    headText.appendChild(el('div', 'yura-faq-head-title', 'ゆらゆら 質問ボット'));
    headText.appendChild(el('div', 'yura-faq-head-sub', 'ゆらゆらの理念や申込などの質問に答えます。'));
    var headChar = document.createElement('img');
    headChar.className = 'yura-faq-head-char';
    headChar.src = './assets/img/characters/yura-think.webp';
    headChar.alt = '考える「ゆら」';
    headChar.loading = 'lazy';
    head.appendChild(headChar);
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

    var close = el('button', 'yura-faq-close', '閉じる');
    close.type = 'button';
    close.setAttribute('aria-label', '質問ボットを閉じる');
    var actions = el('div', 'yura-faq-actions');
    actions.appendChild(close);

    var note = el('div', 'yura-faq-note');
    note.appendChild(el('span', 'yura-faq-note-text', '自動応答で、よくある質問にお答えします。'));

    panel.appendChild(head);
    panel.appendChild(messages);
    panel.appendChild(chips);
    panel.appendChild(actions);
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
      /* 選択肢は会話エリアの外の固定帯に置く（履歴を圧迫しないため） */
      chips.textContent = '';
      CHIPS.forEach(function (label) {
        var chip = el('button', 'yura-faq-chip', label);
        chip.type = 'button';
        chip.addEventListener('click', function () { ask(label); });
        chips.appendChild(chip);
      });
      var other = el('button', 'yura-faq-chip', 'その他');
      other.type = 'button';
      other.addEventListener('click', askOther);
      chips.appendChild(other);
      chips.appendChild(el('div', 'yura-faq-chips-note', '単語を入力してください'));
      chips.scrollTop = 0;
    }

    /* 「その他」: 選択肢にない質問は、単語を入力してもらう */
    function askOther() {
      addMessage('その他', 'user');
      history.push({ who: 'user', text: 'その他' });
      var text = '単語を入力して質問してください。';
      history.push({ who: 'bot', text: text, link: null });
      addBotAnswer(text, null);
      saveHistory();
      showChips();
      input.focus();
    }

    function ask(text) {
      var value = (text || '').trim();
      if (!value) return;
      addMessage(value, 'user');
      history.push({ who: 'user', text: value });
      var item = findAnswer(value);
      if (item) {
        var answerText = item.recruit ? statusPrefix() + item.answer : item.answer;
        history.push({ who: 'bot', text: answerText, link: item.link || null });
        addBotAnswer(answerText, item.link);
      } else {
        var fallbackLink = { label: 'お問い合わせ', href: 'contact.html' };
        history.push({ who: 'bot', text: FALLBACK, link: fallbackLink });
        addBotAnswer(FALLBACK, fallbackLink);
      }
      saveHistory();
      showChips();
    }

    var pageScrollY = null;
    function toggle(open) {
      window.setTimeout(fitPanel, 60);
      var willOpen = typeof open === 'boolean' ? open : panel.hidden;
      /* キーボード表示時にブラウザがページをスクロールさせることがあるため、
         開く前の位置を覚えておき、閉じるときに戻す */
      if (willOpen && pageScrollY === null) pageScrollY = window.scrollY;
      if (willOpen) {
        var searchPanel = document.querySelector('.yura-search-panel');
        if (searchPanel && !searchPanel.hidden) {
          searchPanel.hidden = true;
          var searchFab = document.querySelector('.yura-search-fab');
          if (searchFab) searchFab.setAttribute('aria-expanded', 'false');
        }
      }
      panel.hidden = !willOpen;
      if (!willOpen && pageScrollY !== null) {
        window.scrollTo(0, pageScrollY);
        pageScrollY = null;
      }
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
       合わせ先はレイアウトの高さ（innerHeight）とする。全ページの
       viewport 設定（interactive-widget=resizes-content）により、
       キーボード表示時はレイアウト自体が見える範囲まで縮み、その下端が
       実機でもキーボードの上端に一致した（2026-12-05 実測）。
       仮想キーボードAPIの boundingRect は実機では実際のキーボードより
       小さく返り、visualViewport の高さも実表示より小さく返るため、
       どちらも合わせ先には使わない（判定には使う）。
       baseInH はキーボードを閉じているときの innerHeight の最大値。 */
    var baseInH = window.innerHeight;
    var vv = window.visualViewport;

    function fitPanel() {
      if (panel.hidden) return;
      if (window.innerHeight > baseInH) baseInH = window.innerHeight;
      /* キーボード表示の判定: レイアウト自体が縮む方式（resizes-content）では
         innerHeight の低下で、見える範囲だけが縮む方式では visualViewport
         との差で判定する */
      var contentKb = baseInH - window.innerHeight > 80;
      var visualKb = !contentKb && vv && (window.innerHeight - vv.height > 80);
      if (contentKb || visualKb) {
        /* キーボード表示中は余白ゼロ: 上端・左右とも画面端に密着させる */
        var topEdge = vv ? vv.offsetTop : 0;
        var h = contentKb ? window.innerHeight : vv.height;
        panel.style.left = '0px';
        panel.style.right = '0px';
        panel.style.top = topEdge + 'px';
        panel.style.height = Math.max(240, h) + 'px';
        panel.style.bottom = 'auto';
        panel.classList.add('yura-faq-kb');
        /* 下端の実際の表示位置を測って、目標の下端に合わせ直す */
        var delta = (topEdge + h) - panel.getBoundingClientRect().bottom;
        if (Math.abs(delta) > 1) {
          panel.style.height = Math.max(240, h + delta) + 'px';
        }
      } else {
        panel.classList.remove('yura-faq-kb');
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
    if (vv) {
      vv.addEventListener('resize', fitPanel);
      vv.addEventListener('scroll', fitPanel);
    }

    input.addEventListener('focus', function () { startKbLoop(); window.setTimeout(fitPanel, 350); });
    input.addEventListener('blur', function () { window.setTimeout(fitPanel, 60); });
    fab.addEventListener('click', function () { toggle(); });
    document.addEventListener('click', function (event) {
      if (panel.hidden) return;
      var path = event.composedPath ? event.composedPath() : [];
      if (path.indexOf(panel) !== -1 || path.indexOf(fab) !== -1) return;
      if (panel.contains(event.target) || fab.contains(event.target)) return;
      toggle(false);
    });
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
