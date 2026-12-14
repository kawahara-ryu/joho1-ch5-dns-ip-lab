/* ============================================================================
   （5章体験型）DNSとIPアドレス案内所 〜数字暗記地獄とサブネット仕切り職人〜
   main.js - 全マシマシ6大進化＆すっきり整理版（1画面1ウィジェット原則）
   ============================================================================ */

// ---------- BGM & Web Audio API SE ----------
const bgmTitle = new Audio('bgm_title.mp3');
bgmTitle.loop = true;
bgmTitle.volume = 0.28;

const bgmMain = new Audio('bgm_main.mp3');
bgmMain.loop = true;
bgmMain.volume = 0.25;

let bgmEnabled = false;
let currentScreen = 'title'; // 'title' | 'game' | 'clear'
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playSE(type) {
  if (!bgmEnabled) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.06);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'lookup') {
      [660, 880, 1174].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.15, now + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.01, now + i * 0.055 + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.1);
      });
    } else if (type === 'danger') {
      [210, 155].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.18, now + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.01, now + i * 0.12 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.15);
      });
    } else if (type === 'clear') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.2, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.01, now + i * 0.08 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.2);
      });
    }
  } catch (e) {
    // Audio ignore
  }
}

function syncBgmButtons() {
  const label = bgmEnabled ? '🔊 BGM: ON' : '🔇 BGM: OFF';
  const btn1 = document.getElementById('btn-title-bgm');
  const btn2 = document.getElementById('btn-game-bgm');
  if (btn1) btn1.textContent = label;
  if (btn2) btn2.textContent = label;
}

function updateBgmPlayback() {
  bgmTitle.pause();
  bgmMain.pause();
  if (!bgmEnabled) return;
  if (currentScreen === 'title') {
    bgmTitle.play().catch(() => {});
  } else {
    bgmMain.play().catch(() => {});
  }
}

function toggleBgm() {
  bgmEnabled = !bgmEnabled;
  if (bgmEnabled) playSE('click');
  syncBgmButtons();
  updateBgmPlayback();
}

// ---------- ドメイン辞書（STEP 1 進化①） ----------
const DOMAIN_CATALOG = {
  cafe: {
    domain: 'neko-cafe.jp',
    ip: '203.0.113.45',
    path: '/menu.html',
    name: 'ねこカフェ公式 (.jp:日本',
    icon: '🍰'
  },
  school: {
    domain: 'neko-high.ed.jp',
    ip: '198.51.100.12',
    path: '/index.html',
    name: 'ねこ高校 (.ed.jp:教育機関',
    icon: '🏫'
  },
  gov: {
    domain: 'neko-tax.go.jp',
    ip: '192.0.2.88',
    path: '/shinkoku.html',
    name: 'ねこ税務庁 (.go.jp:政府機関',
    icon: '🏛️'
  }
};

// ---------- 比較対象PC辞書（STEP 3 進化③） ----------
const SUBNET_TARGETS = {
  near: {
    ip: '192.168.1.20',
    octets: [192, 168, 1, 20],
    label: '🖥️ .1.20 (近所)'
  },
  farHost: {
    ip: '192.168.1.200',
    octets: [192, 168, 1, 200],
    label: '🖨️ .1.200 (/25で別町内!'
  },
  otherNet: {
    ip: '192.168.2.20',
    octets: [192, 168, 2, 20],
    label: '💻 .2.20 (別町内)'
  }
};

// ---------- ポート番号ミッション辞書（STEP 5 進化⑤） ----------
const PORT_MISSIONS = {
  443: { port: 443, name: '🔒 HTTPS(暗号化Web', short: 'HTTPS Web' },
  80:  { port: 80,  name: '🌐 HTTP(通常Web',   short: 'HTTP Web' },
  25:  { port: 25,  name: '📤 SMTP(メール送信', short: 'メール送信' },
  110: { port: 110, name: '📥 POP3(メール受信', short: 'メール受信' },
  53:  { port: 53,  name: '📞 DNS(名前解決',    short: 'DNS照会' }
};

// ---------- ゲーム状態 ----------
const state = {
  currentStep: 0, // 0..4
  score: 100,
  missCount: 0,
  completedSteps: [false, false, false, false, false],

  // STEP 1: DNS & URL解剖
  s1DomainKey: 'cafe', // 'cafe' | 'school' | 'gov'
  s1Resolved: false,

  // STEP 2: IPv4 (8bitスイッチ) & IPv6
  s2Octet4Bits: [0, 0, 0, 0, 1, 1, 1, 1], // 15
  s2Exhausted: false,
  s2Ipv6Active: false,

  // STEP 3: サブネットマスク & 比較対象PC
  s3Prefix: 24, // 16 | 24 | 25
  s3TargetKey: 'near', // 'near' | 'farHost' | 'otherNet'
  s3AndChecked: false,

  // STEP 4: NAPT & DHCP
  s4DhcpHost: 15, // 15 or 18
  s4NaptOn: false,

  // STEP 5: ポート番号 & ミッション切替
  s5TargetPort: 443,
  s5SelectedPort: null // 443 | 80 | 25 | 110 | 53
};

// ---------- 各ステップの定義データ ----------
const STEP_META = [
  {
    stepNum: 1,
    bannerTitle: 'もし「DNS」がなかったら？（URLの構造と名前解決',
    bannerGoal: '🎯 ドメイン名をIPアドレスに変換しよう！',
    compassId: 'compass-dns',
    speaker: 'dns',
    roleName: '📞 案内嬢ナビィ',
    emotionBadge: '📞 名前解決ナビ',
    emotion: 'normal',
    guideMsg: 'URLの真ん中にある <code>neko-cafe.jp</code> が<strong>ドメイン名</strong>ニャ！コンピュータは数字の<strong>IPアドレス（203.0.113.45）</strong>でしか通信できないから、<strong>DNS</strong>で変換するニャ！',
    hintText: 'URLバーの各パーツをクリックすると役割がわかります。①でDNSに問い合わせてIPを調べ、②でWebサーバへ接続しよう！',
    keypointTitle: 'DNS（名前解決）とURLの3構造',
    keypointHtml: `
      <ul>
        <li><strong>URLの構造</strong>：<code>https://</code>（プロトコル）＋ <code>neko-cafe.jp</code>（ドメイン名）＋ <code>/menu.html</code>（パス）。</li>
        <li><strong>DNS（名前解決）</strong>：人間向けの<strong>ドメイン名</strong>と機器向けの<strong>IPアドレス</strong>を相互変換する電話帳システム！</li>
      </ul>
    `,
    quiz: {
      badge: '📝 STEP 1 理解度チェック（DNSと名前解決',
      question: '人間が覚えやすい「ドメイン名（neko-cafe.jpなど）」を、コンピュータが通信に使う「IPアドレス（203.0.113.45など）」へ変換する仕組み（システム）を何というか？',
      options: [
        'DHCP（動的アドレス割当',
        'DNS（ドメインネームシステム',
        'NAPT（IPマスカレード',
        'HTTPS（暗号化通信'
      ],
      answerIndex: 1,
      explanation: '大正解ニャ！✨ ドメイン名とIPアドレスを対応させて変換（名前解決）する電話帳の仕組みが <strong>DNS（Domain Name System）</strong> です！'
    }
  },
  {
    stepNum: 2,
    bannerTitle: 'IPv4（32ビット）の枯渇とIPv6（128ビット',
    bannerGoal: '🎯 8ビット（0〜255）の仕組みとIPv6移行を体験しよう！',
    compassId: 'compass-dns',
    speaker: 'dns',
    roleName: '📞 案内嬢ナビィ',
    emotionBadge: '🔢 アドレス空間ナビ',
    emotion: 'normal',
    guideMsg: '<strong>IPv4</strong>は「8ビット×4区切り＝<strong>32ビット</strong>（約43億個）」ニャ！下の<strong>0/1ビットスイッチ</strong>を押してみて！8ビットだから1区切りは <code>0〜255</code> が限界ニャ！',
    hintText: '8ビットが全て1（11111111）のとき10進数で255になります。①でIPv4枯渇を確認し、②で128ビットのIPv6へ切り替えよう！',
    keypointTitle: 'IPv4（32ビット）と IPv6（128ビット）の比較',
    keypointHtml: `
      <ul>
        <li><strong>IPv4</strong>：<strong>32ビット</strong>（8ビット×4個、<code>0〜255</code>をドットで区切る）。総数は約43億個（2の32乗）。</li>
        <li><strong>IPv6</strong>：<strong>128ビット</strong>（16進数コロン区切り）。総数は約340澗個（2の128乗）で<strong>枯渇問題を解決</strong>！</li>
      </ul>
    `,
    quiz: {
      badge: '📝 STEP 2 理解度チェック（IPv4とIPv6',
      question: '従来のIPv4アドレスが枯渇（不足）したため導入が進んでいる「IPv6」のビット数と、IPv4のビット数の正しい組み合わせはどれか？',
      options: [
        'IPv4：16ビット ／ IPv6：64ビット',
        'IPv4：32ビット ／ IPv6：64ビット',
        'IPv4：64ビット ／ IPv6：128ビット',
        'IPv4：32ビット ／ IPv6：128ビット'
      ],
      answerIndex: 3,
      explanation: '完璧ニャ！🎉 <strong>IPv4は32ビット</strong>（8ビット×4＝約43億個）、<strong>IPv6は4倍の128ビット</strong>（2の128乗＝事実上無限）です！'
    }
  },
  {
    stepNum: 3,
    bannerTitle: 'サブネットマスク仕切り板＆AND演算判定',
    bannerGoal: '🎯 町名（ネットワーク部）と番地（ホスト部）を仕切ろう！',
    compassId: 'compass-sub',
    speaker: 'subnet',
    roleName: '🪚 マスク親方',
    emotionBadge: '🪚 サブネット職人',
    emotion: 'normal',
    guideMsg: '<strong>サブネットマスク</strong>と<strong>AND演算（論理積）</strong>すれば同じ町内（LAN）か一発でわかるぜ！特に <code>🖨️ .1.200</code> を選んで <code>/24</code> と <code>/25</code> を切り替えると結果が逆転するのを試してみな！',
    hintText: 'ホスト部が「全て0（ネットワークアドレス）」と「全て1（ブロードキャストアドレス）」の2つは機器に割り当てられません（256-2＝254台）！',
    keypointTitle: 'サブネットマスクと使えるホスト台数',
    keypointHtml: `
      <ul>
        <li><strong>サブネットマスク</strong>：<code>255.255.255.0</code>（<code>/24</code>）のように、先頭何ビットが<strong>ネットワーク部</strong>かを示す仕切り板。</li>
        <li><strong>予約済みアドレス（2個除外）</strong>：ホスト部<strong>全0（ネットワークアドレス）</strong>と<strong>全1（ブロードキャストアドレス）</strong>は機器に割り当て不可！</li>
      </ul>
    `,
    quiz: {
      badge: '📝 STEP 3 理解度チェック',
      question: '「ipconfig」コマンド実行結果にも表示される「255.255.255.0」のように、IPv4アドレス（32ビット）のどこまでが「同じLAN（ネットワーク部）」で、どこからが「個々の機器（ホスト部）」かを区別するための値を何というか？',
      options: [
        'サブネットマスク（例：255.255.255.0 の場合、残り8ビット＝254台の機器を識別',
        'デフォルトゲートウェイ（LANの出入口となるルータのアドレス',
        'トップレベルドメイン（.jp や .com などのドメイン末尾',
        'パリティビット（データの誤りを検出するための1ビット'
      ],
      answerIndex: 0,
      explanation: 'お見事だぜニャ！🪚 <strong>サブネットマスク（255.255.255.0 など）</strong>によってネットワーク部とホスト部を仕切り、同じLAN内かどうかを判定できます（ホスト部8ビットなら256−2＝254台まで接続可能）！'
    }
  },
  {
    stepNum: 4,
    bannerTitle: 'プライベートIP vs グローバルIP（IPアドレス変換',
    bannerGoal: '🎯 ルータのIPアドレス変換で複数端末からネットへ出よう！',
    compassId: 'compass-sub',
    speaker: 'subnet',
    roleName: '🪚 マスク親方',
    emotionBadge: '🛂 ルータ関所番',
    emotion: 'normal',
    guideMsg: '家庭や学校の<strong>プライベートIP</strong>のままじゃ外のインターネット（WAN）には出られねぇ！ルータの<strong>IPアドレス変換機能（NAPT）</strong>で<strong>グローバルIP</strong>に変換するぜ！',
    hintText: '①でルータのIPアドレス変換機能（NAPT）をONにして変換表を起動し、②でインターネットへ同時接続しよう！',
    keypointTitle: 'プライベートIPとグローバルIPの使い分け',
    keypointHtml: `
      <ul>
        <li><strong>プライベートIP</strong>：家庭や学校のLAN内部だけで使うアドレス。<strong>グローバルIP</strong>：インターネット上で重複しない世界に1つのアドレス。</li>
        <li><strong>IPアドレス変換（NAPT等）のメリット</strong>：①<strong>IPv4アドレスの節約</strong>、②外部からLAN内部の端末へ直接侵入されるのを防ぐ<strong>セキュリティ向上</strong>！</li>
      </ul>
    `,
    quiz: {
      badge: '📝 STEP 4 理解度チェック',
      question: '家庭や学校のLAN内で「プライベートIPアドレス」を使い、インターネット接続時にルータ（ファイアウォール）の「IPアドレス変換機能（NAPT等）」で「グローバルIPアドレス」に変換して利用するメリットとして、最も適切なものはどれか？',
      options: [
        'すべての端末に世界中で重複しないグローバルIPアドレスを1つずつ固定で割り当てられる',
        'ドメイン名やDNSサーバを使わずにWebページを閲覧できるようになる',
        '限られたグローバルIPアドレス（IPv4）を節約でき、外部からLAN内部の端末へ直接アクセスされるのを防ぎセキュリティが高まる',
        '光ファイバーの信号変換（ONUの役割）が不要になる'
      ],
      answerIndex: 2,
      explanation: 'バッチリだぜニャ！🛂 プライベートIPとグローバルIPを分けてルータで<strong>IPアドレス変換（NAPT等）</strong>を行うことで、<strong>グローバルIPの節約</strong>と<strong>外部からの直接侵入防止（セキュリティ向上）</strong>の2大メリットが得られます！'
    }
  },
  {
    stepNum: 5,
    bannerTitle: 'アプリケーション層のプロトコルと窓口（ポート番号',
    bannerGoal: '🎯 Web（HTTP/HTTPS）やメール（SMTP/POP/IMAP）を正しい窓口へ届けよう！',
    compassId: 'compass-port',
    speaker: 'dns',
    roleName: '📞 案内嬢ナビィ',
    emotionBadge: '🚪 プロトコル案内係',
    emotion: 'normal',
    guideMsg: '1台のサーバ（同じIPアドレスの建物）の中では、<strong>Web（HTTP/HTTPS）</strong>や<strong>メール（SMTP/POP/IMAP）</strong>など複数のアプリが動いているニャ！どのプロトコル宛てかを見分ける<strong>「マンションの部屋番号」がポート番号</strong>ニャ！',
    hintText: '送りたい通信プロトコル（HTTPS=443、HTTP=80、SMTP=25、POP3=110、DNS=53）に合う部屋番号の扉を選んで通信しよう！',
    keypointTitle: 'アプリケーション層のプロトコル',
    keypointHtml: `
      <ul>
        <li><strong>Web閲覧</strong>：<strong>HTTP</strong>（平文・80番）／ <strong>HTTPS</strong>（TLS暗号化・443番）。<strong>名前解決</strong>：<strong>DNS</strong>（53番）。</li>
        <li><strong>電子メール</strong>：送信・転送は <strong>SMTP</strong>（25番）、受信（端末へダウンロード）は <strong>POP</strong>（110番）、サーバ上で管理し複数端末で閲覧するのは <strong>IMAP</strong>！</li>
      </ul>
    `,
    quiz: {
      badge: '📝 STEP 5 理解度チェック',
      question: '1台のサーバ内で通信相手となるアプリケーション（窓口）を識別するとき、用途とプロトコル名の組み合わせとして、正しいものはどれか？',
      options: [
        'Web閲覧：SMTP ／ メール送信：HTTP ／ 名前解決：POP',
        'Web閲覧：HTTP・HTTPS ／ メール送信：SMTP ／ メール受信：POP・IMAP ／ 名前解決：DNS',
        'Web閲覧：POP ／ メール送信：IMAP ／ メール受信：DNS ／ 名前解決：HTTP',
        'Web閲覧：ONU ／ メール送信：VLAN ／ メール受信：DHCP ／ 名前解決：hub'
      ],
      answerIndex: 1,
      explanation: '全ステップ制覇ニャ！🎉 <strong>Web閲覧はHTTP/HTTPS</strong>、<strong>メール送信はSMTP</strong>、<strong>メール受信はPOPまたはIMAP</strong>、<strong>ドメイン名の名前解決はDNS</strong>が使われます！'
    }
  }
];

// ---------- ヘルパー：サブネットAND演算 ----------
function calcNetworkAddress(octets, prefix) {
  const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : ((0xFFFFFFFF << (32 - prefix)) >>> 0);
  const netInt = (ipInt & maskInt) >>> 0;
  return [
    (netInt >>> 24) & 255,
    (netInt >>> 16) & 255,
    (netInt >>> 8) & 255,
    netInt & 255
  ].join('.');
}

// ---------- 画面切り替え ----------
function switchScreen(target) {
  currentScreen = target;
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  const targetEl = document.getElementById(`screen-${target}`);
  if (targetEl) targetEl.classList.add('active');
  updateBgmPlayback();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startGame() {
  playSE('click');
  switchScreen('game');
  loadStep(0);
}

function backToTitle() {
  playSE('click');
  switchScreen('title');
}

function jumpToStep(stepIdx) {
  playSE('click');
  loadStep(stepIdx);
}

function jumpToStepFromClear(stepIdx) {
  playSE('click');
  switchScreen('game');
  loadStep(stepIdx);
}

// ---------- スコア・ミス更新 ----------
function updateStatsUI() {
  const scoreEl = document.getElementById('score-val');
  const missEl = document.getElementById('miss-val');
  if (scoreEl) scoreEl.textContent = state.score;
  if (missEl) missEl.textContent = state.missCount;

  document.querySelectorAll('#step-nav .step-pill').forEach((btn, idx) => {
    btn.classList.toggle('active', idx === state.currentStep);
    btn.classList.toggle('done', state.completedSteps[idx]);
  });
  if (typeof syncDnsWorldMap === 'function') syncDnsWorldMap();
}

function recordTrapPenalty() {
  state.missCount += 1;
  state.score = Math.max(50, state.score - 5);
  updateStatsUI();
}

// ---------- ガイドキャラクター＆バウンス演出 ----------
function setGuideUI(speakerKey, roleText, badgeText, emotion, msgHtml) {
  const card = document.getElementById('guide-card');
  const avatar = document.getElementById('guide-avatar');
  const roleEl = document.getElementById('speaker-role');
  const badgeEl = document.getElementById('emotion-badge');
  const msgEl = document.getElementById('guide-msg');

  if (card) card.setAttribute('data-emotion', emotion || 'normal');
  if (avatar) avatar.src = speakerKey === 'subnet' ? 'subnet_cat.png' : 'dns_cat.png';
  if (roleEl) roleEl.textContent = roleText;
  if (badgeEl) badgeEl.textContent = badgeText;
  if (msgEl) msgEl.innerHTML = msgHtml;
}

function triggerFx(elId, text, variant) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = 'fx-burst';
  void el.offsetWidth;
  el.classList.add('fx-show');
  if (variant === 'danger') el.classList.add('fx-danger');
  if (variant === 'success') el.classList.add('fx-success');
}

function triggerPacketAnim(emoji, caption, animClass, wireText) {
  const pkt = document.getElementById('wire-packet');
  const em = document.getElementById('packet-emoji');
  const cap = document.getElementById('packet-caption');
  const label = document.getElementById('wire-label');
  if (em) em.textContent = emoji;
  if (cap) cap.textContent = caption;
  if (label && wireText) label.textContent = wireText;
  if (pkt) {
    pkt.className = 'wire-packet';
    void pkt.offsetWidth;
    if (animClass) pkt.classList.add(animClass);
  }
  if (typeof pulseDnsPacketOnWorld === 'function') pulseDnsPacketOnWorld(caption || 'PKT');
}

// ---------- ステップ読み込み ----------
function loadStep(stepIdx) {
  state.currentStep = stepIdx;

  if (stepIdx === 0) {
    state.s1DomainKey = 'cafe';
    state.s1Resolved = false;
  } else if (stepIdx === 1) {
    state.s2Octet4Bits = [0, 0, 0, 0, 1, 1, 1, 1];
    state.s2Exhausted = false;
    state.s2Ipv6Active = false;
  } else if (stepIdx === 2) {
    state.s3Prefix = 24;
    state.s3TargetKey = 'near';
    state.s3AndChecked = false;
  } else if (stepIdx === 3) {
    state.s4DhcpHost = 15;
    state.s4NaptOn = false;
  } else if (stepIdx === 4) {
    state.s5TargetPort = 443;
    state.s5SelectedPort = null;
  }

  const meta = STEP_META[stepIdx];
  updateStatsUI();

  document.getElementById('banner-step-badge').textContent = `STEP ${meta.stepNum} / 5`;
  document.getElementById('banner-title').textContent = meta.bannerTitle;
  document.getElementById('banner-goal').textContent = meta.bannerGoal;

  setGuideUI(meta.speaker, meta.roleName, meta.emotionBadge, meta.emotion, meta.guideMsg);
  document.getElementById('hint-text').textContent = meta.hintText;
  document.getElementById('hint-accordion').open = false;
  document.getElementById('keypoint-step-tag').textContent = `STEP ${meta.stepNum}`;
  document.getElementById('keypoint-title').textContent = meta.keypointTitle;
  document.getElementById('keypoint-body').innerHTML = meta.keypointHtml;

  renderCompassStep();
  renderStreetStage();
  renderActionButtons();
}

// ---------- 左カラム：現在ステップ連動1行コンパス ----------
function renderCompassStep() {
  const s = state.currentStep;
  const meta = STEP_META[s];
  document.getElementById('compass-step-label').textContent = `STEP ${meta.stepNum}`;
  const viewEl = document.getElementById('compass-current-view');

  if (s === 0) {
    const d = DOMAIN_CATALOG[state.s1DomainKey];
    viewEl.innerHTML = `
      <div class="compass-row">
        <div class="compass-label">① 📞 ドメイン名 ⇄ IPアドレス（DNS）</div>
        <div class="compass-flow">
          <span class="k-pill k-dns">${d.domain}</span>
          <span class="k-arrow">⇄</span>
          <span class="k-pill k-ip">${d.ip}</span>
        </div>
      </div>
    `;
  } else if (s === 1) {
    viewEl.innerHTML = `
      <div class="compass-row">
        <div class="compass-label">② 🔢 32bit(43億個) ➔ 128bit(340澗個)</div>
        <div class="compass-flow">
          <span class="k-pill k-dns">IPv4: 32bit</span>
          <span class="k-arrow">➔</span>
          <span class="k-pill k-ip">IPv6: 128bit</span>
        </div>
      </div>
    `;
  } else if (s === 2) {
    viewEl.innerHTML = `
      <div class="compass-row">
        <div class="compass-label">③ 🪚 ネットワーク部（町名）｜ホスト部（番地）</div>
        <div class="compass-flow">
          <span class="k-pill k-net">192.168.1.</span>
          <span class="k-arrow">｜</span>
          <span class="k-pill k-host">15 (/${state.s3Prefix})</span>
        </div>
      </div>
    `;
  } else if (s === 3) {
    viewEl.innerHTML = `
      <div class="compass-row">
        <div class="compass-label">④ 🛂 プライベートIP ⇄ グローバルIP（NAPT）</div>
        <div class="compass-flow">
          <span class="k-pill k-host">192.168.1.x</span>
          <span class="k-arrow">⇄</span>
          <span class="k-pill k-ip">203.0.113.10:Port</span>
        </div>
      </div>
    `;
  } else if (s === 4) {
    viewEl.innerHTML = `
      <div class="compass-row">
        <div class="compass-label">⑤ 🚪 IPアドレス（建物）＋ ポート番号（部屋）</div>
        <div class="compass-flow">
          <span class="k-pill k-ip">203.0.113.45</span>
          <span class="k-arrow">：</span>
          <span class="k-pill k-port">443(Web) / 25(Mail)</span>
        </div>
      </div>
    `;
  }
}

// ---------- 3ゾーン通信ステージ描画（進化⑥：1行パケット荷札統合） ----------
function renderStreetStage() {
  const s = state.currentStep;
  const senderBox = document.getElementById('sender-box');
  const receiverBox = document.getElementById('receiver-box');
  const thiefLair = document.getElementById('thief-lair');
  const centerAvatar = document.getElementById('center-mini-avatar');
  const pktTag = document.getElementById('packet-tag-mini');

  senderBox.className = 'data-box-card';
  receiverBox.className = 'data-box-card';
  thiefLair.setAttribute('data-thief-state', 'watching');

  if (s === 0) {
    const d = DOMAIN_CATALOG[state.s1DomainKey];
    document.getElementById('sender-role-badge').textContent = '💻 自分のスマホ';
    document.getElementById('sender-name').textContent = 'ブラウザ（クライアント';
    document.getElementById('network-role-badge').textContent = '📞 DNSサーバ';
    document.getElementById('receiver-role-badge').textContent = `${d.icon} 宛先Webサーバ`;
    document.getElementById('receiver-name').textContent = d.name;
    centerAvatar.src = 'dns_cat.png';

    pktTag.textContent = state.s1Resolved
      ? `📦 荷札: 元192.168.1.15 ➔ 先${d.ip}`
      : `📦 荷札: 元192.168.1.15 ➔ 先IP未定(?)`;

    document.getElementById('sender-keys').innerHTML = `<span class="k-pill k-dns">Domain: ${d.domain}</span>`;
    document.getElementById('receiver-keys').innerHTML = `<span class="k-pill k-ip">IP: ${d.ip}</span>`;

    if (!state.s1Resolved) {
      document.getElementById('sender-box-icon').textContent = '📱';
      document.getElementById('sender-box-tag').textContent = 'IPアドレス不明';
      document.getElementById('sender-box-text').textContent = `${d.domain} に行きたい`;

      document.getElementById('thief-status-badge').textContent = '📞 DNS電話帳';
      document.getElementById('thief-speech').textContent = `「${d.domain} のIPアドレスを調べるなら①を押してニャ！」`;
      document.getElementById('thief-loot').innerHTML = `<span class="loot-empty">問い合わせ待機中</span>`;

      document.getElementById('receiver-box-icon').textContent = d.icon;
      document.getElementById('receiver-box-tag').textContent = '接続待ち';
      document.getElementById('receiver-box-text').textContent = `IP: ${d.ip}`;
      triggerPacketAnim('❓', '名前解決前', '', '①でDNSサーバにIPアドレスを問い合わせよう');
    } else {
      senderBox.classList.add('box-success');
      thiefLair.setAttribute('data-thief-state', 'foiled');
      document.getElementById('sender-box-icon').textContent = '🎯';
      document.getElementById('sender-box-tag').textContent = '名前解決完了！';
      document.getElementById('sender-box-text').textContent = `宛先IP: ${d.ip}`;

      document.getElementById('thief-status-badge').textContent = '⭕ 変換完了';
      document.getElementById('thief-speech').textContent = `「${d.domain} は ${d.ip} ニャ！」`;
      document.getElementById('thief-loot').innerHTML = `<span class="k-pill k-ip">${d.ip}</span>`;

      document.getElementById('receiver-box-icon').textContent = d.icon;
      document.getElementById('receiver-box-tag').textContent = 'アクセス準備OK';
      document.getElementById('receiver-box-text').textContent = '②ボタンでWeb接続！';
      triggerPacketAnim('📞', d.ip, 'anim-send-left', 'IPアドレス判明！②でWebサーバへ接続しよう');
    }
  } else if (s === 1) {
    const oct4Val = parseInt(state.s2Octet4Bits.join(''), 2);
    document.getElementById('sender-role-badge').textContent = '🔢 アドレス発給局';
    document.getElementById('sender-name').textContent = state.s2Ipv6Active ? 'IPv6 (128ビット' : 'IPv4 (32ビット';
    document.getElementById('network-role-badge').textContent = '🌍 アドレス在庫';
    document.getElementById('receiver-role-badge').textContent = '📱 世界のスマホ・IoT';
    document.getElementById('receiver-name').textContent = '数十億台の機器';
    centerAvatar.src = 'dns_cat.png';

    pktTag.textContent = state.s2Ipv6Active
      ? '📦 荷札: 2001:db8::15 (128bit IPv6'
      : `📦 荷札: 192.168.1.${oct4Val} (32bit IPv4)`;

    document.getElementById('sender-keys').innerHTML = state.s2Ipv6Active
      ? `<span class="k-pill k-ip">128bit (約340澗個)</span>`
      : `<span class="k-pill k-dns">32bit (約43億個)</span>`;
    document.getElementById('receiver-keys').innerHTML = `<span class="k-pill k-net">第4オクテット: ${oct4Val}</span>`;

    if (!state.s2Exhausted && !state.s2Ipv6Active) {
      document.getElementById('sender-box-icon').textContent = '🔢';
      document.getElementById('sender-box-tag').textContent = 'IPv4 (32bit';
      document.getElementById('sender-box-text').textContent = `192.168.1.${oct4Val}`;

      document.getElementById('thief-status-badge').textContent = '📉 在庫わずか';
      document.getElementById('thief-speech').textContent = '「8ビット×4＝32ビット（約43億個）しかないニャ…」';
      document.getElementById('thief-loot').innerHTML = `<span class="k-pill k-dns">1区切り 0〜255</span>`;

      document.getElementById('receiver-box-icon').textContent = '📱';
      document.getElementById('receiver-box-tag').textContent = '接続待ち';
      document.getElementById('receiver-box-text').textContent = 'スマホ・家電・車…';
      triggerPacketAnim('🔢', `192.168.1.${oct4Val}`, '', '下の0/1スイッチを触るか、①で世界中の機器を繋ごう');
    } else if (state.s2Exhausted && !state.s2Ipv6Active) {
      senderBox.classList.add('box-danger');
      thiefLair.setAttribute('data-thief-state', 'stole');
      document.getElementById('sender-box-icon').textContent = '💥';
      document.getElementById('sender-box-tag').textContent = 'IPv4 枯渇発生！';
      document.getElementById('sender-box-text').textContent = '43億個すべて満杯！';

      document.getElementById('thief-status-badge').textContent = '🚨 在庫ゼロ';
      document.getElementById('thief-speech').textContent = '「32ビットじゃ足りないニャ！②でIPv6へ切り替えて！」';
      document.getElementById('thief-loot').innerHTML = `<span class="k-pill k-host">空きアドレス 0個</span>`;

      document.getElementById('receiver-box-icon').textContent = '😵';
      document.getElementById('receiver-box-tag').textContent = '割り当て不能';
      document.getElementById('receiver-box-text').textContent = '新しい機器が繋がらない';
      triggerPacketAnim('🚨', 'アドレス枯渇', 'anim-intercept', '②で128ビットの「IPv6」へ切り替えよう！');
    } else {
      senderBox.classList.add('box-success');
      receiverBox.classList.add('box-success');
      thiefLair.setAttribute('data-thief-state', 'foiled');
      document.getElementById('sender-box-icon').textContent = '✨';
      document.getElementById('sender-box-tag').textContent = 'IPv6 (128bit';
      document.getElementById('sender-box-text').textContent = '2001:db8::8a2e:370:7334';

      document.getElementById('thief-status-badge').textContent = '🌈 無限在庫';
      document.getElementById('thief-speech').textContent = '「128ビット（約340澗個）で地球の砂粒より多いニャ！」';
      document.getElementById('thief-loot').innerHTML = `<span class="k-pill k-ip">128ビット開通</span>`;

      document.getElementById('receiver-box-icon').textContent = '🎉';
      document.getElementById('receiver-box-tag').textContent = '全機器接続OK';
      document.getElementById('receiver-box-text').textContent = '枯渇問題を完全解決！';
    }
  } else if (s === 2) {
    const t = SUBNET_TARGETS[state.s3TargetKey];
    const myNet = calcNetworkAddress([192, 168, 1, 15], state.s3Prefix);
    const targetNet = calcNetworkAddress(t.octets, state.s3Prefix);
    const isSameLan = myNet === targetNet;

    document.getElementById('sender-role-badge').textContent = '💻 自分のPC';
    document.getElementById('sender-name').textContent = 'IP: 192.168.1.15';
    document.getElementById('network-role-badge').textContent = '🪚 AND演算判定';
    document.getElementById('receiver-role-badge').textContent = '🖥️ 通信相手PC';
    document.getElementById('receiver-name').textContent = `IP: ${t.ip}`;
    centerAvatar.src = 'subnet_cat.png';

    pktTag.textContent = `📦 荷札: .1.15 (町名:${myNet}) ➔ ${t.ip} (町名:${targetNet})`;

    const maskStr = state.s3Prefix === 16 ? '255.255.0.0 (/16)' : (state.s3Prefix === 25 ? '255.255.255.128 (/25)' : '255.255.255.0 (/24)');
    document.getElementById('sender-keys').innerHTML = `<span class="k-pill k-net">Mask: ${maskStr}</span>`;
    document.getElementById('receiver-keys').innerHTML = `<span class="k-pill ${isSameLan ? 'k-net' : 'k-host'}">${isSameLan ? '⭕ 同一LAN' : '❌ 別サブネット'}</span>`;

    document.getElementById('sender-box-icon').textContent = '💻';
    document.getElementById('sender-box-tag').textContent = `町名: ${myNet}`;
    document.getElementById('sender-box-text').textContent = '自分: 192.168.1.15';

    if (!state.s3AndChecked) {
      document.getElementById('thief-status-badge').textContent = '🪚 仕切り職人';
      document.getElementById('thief-speech').textContent = '「仕切り板（/16・/24・/25）や相手PCを切り替えて①でAND演算だぜ！」';
      document.getElementById('thief-loot').innerHTML = `<span class="loot-empty">AND演算待ち</span>`;

      document.getElementById('receiver-box-icon').textContent = '🖥️';
      document.getElementById('receiver-box-tag').textContent = `相手町名: ${targetNet}`;
      document.getElementById('receiver-box-text').textContent = `相手: ${t.ip}`;
      triggerPacketAnim('🪚', `/${state.s3Prefix} 仕切り中`, '', '①でAND演算して同じネットワークか判定しよう');
    } else {
      senderBox.classList.add('box-success');
      receiverBox.classList.add(isSameLan ? 'box-success' : 'box-danger');
      thiefLair.setAttribute('data-thief-state', isSameLan ? 'foiled' : 'stole');
      document.getElementById('thief-status-badge').textContent = isSameLan ? '⭕ 同一LAN一致' : '❌ 別町内(ルータへ';
      document.getElementById('thief-speech').textContent = isSameLan
        ? `「両方ともネットワーク部が ${myNet} で同じ町内（直接通信OK）だぜ！」`
        : `「自分が ${myNet} で相手が ${targetNet}！別町内だからルータ経由になるぜ！」`;
      document.getElementById('thief-loot').innerHTML = `<span class="k-pill ${isSameLan ? 'k-net' : 'k-host'}">${myNet} vs ${targetNet}</span>`;

      document.getElementById('receiver-box-icon').textContent = isSameLan ? '🤝' : '🚧';
      document.getElementById('receiver-box-tag').textContent = isSameLan ? '⭕ 同一LAN確認！' : '❌ 別ネットワーク！';
      document.getElementById('receiver-box-text').textContent = `相手町名: ${targetNet}`;
      triggerPacketAnim(isSameLan ? '⭕' : '🚧', isSameLan ? `${myNet} 一致` : '別サブネット', 'anim-send-right', '②でサブネット開通を確定しよう！');
    }
  } else if (s === 3) {
    const myIp = `192.168.1.${state.s4DhcpHost}`;
    document.getElementById('sender-role-badge').textContent = '🏠 家庭内LAN端末';
    document.getElementById('sender-name').textContent = 'プライベートIP端末';
    document.getElementById('network-role-badge').textContent = '🛂 ルータ(NAPT';
    document.getElementById('receiver-role-badge').textContent = '🌐 インターネット(WAN)';
    document.getElementById('receiver-name').textContent = '外部Webサーバ';
    centerAvatar.src = 'subnet_cat.png';

    pktTag.textContent = state.s4NaptOn
      ? '📦 荷札: 元203.0.113.10:60001(Global変換) ➔ 先Web'
      : `📦 荷札: 元${myIp}(Private) ➔ WAN通行不可`;

    document.getElementById('sender-keys').innerHTML = `<span class="k-pill k-host">DHCP割当: ${myIp}</span>`;
    document.getElementById('receiver-keys').innerHTML = `<span class="k-pill k-ip">Globalのみ通行可</span>`;

    document.getElementById('sender-box-icon').textContent = '🏠';
    document.getElementById('sender-box-tag').textContent = 'プライベートIP';
    document.getElementById('sender-box-text').textContent = `${myIp} (内線)`;

    if (!state.s4NaptOn) {
      document.getElementById('thief-status-badge').textContent = '🛂 NAPT: OFF';
      document.getElementById('thief-speech').textContent = '「プライベートIPのままじゃ外の世界（WAN）には出せねぇぜ！」';
      document.getElementById('thief-loot').innerHTML = `<span class="loot-empty">変換OFF</span>`;

      document.getElementById('receiver-box-icon').textContent = '🌐';
      document.getElementById('receiver-box-tag').textContent = 'WAN関所';
      document.getElementById('receiver-box-text').textContent = 'グローバルIP必須';
      triggerPacketAnim('🛂', 'NAPT未起動', '', '①でルータのNAPT（IPマスカレード）をONにしよう');
    } else {
      senderBox.classList.add('box-success');
      thiefLair.setAttribute('data-thief-state', 'foiled');
      document.getElementById('thief-status-badge').textContent = '⭕ NAPT: ON';
      document.getElementById('thief-speech').textContent = `「${myIp} ⇄ グローバルIP 203.0.113.10:60001 に変換中だぜ！」`;
      document.getElementById('thief-loot').innerHTML = `<span class="k-pill k-ip">Global: 203.0.113.10</span>`;

      document.getElementById('receiver-box-icon').textContent = '🌍';
      document.getElementById('receiver-box-tag').textContent = 'WAN通行OK';
      document.getElementById('receiver-box-text').textContent = '②で外の世界へ通信！';
      triggerPacketAnim('🔄', 'Global IPへ変換済', 'anim-send-right', '②でインターネットへ同時接続しよう！');
    }
  } else if (s === 4) {
    const targetM = PORT_MISSIONS[state.s5TargetPort];
    const sel = state.s5SelectedPort;
    const isMatched = sel === state.s5TargetPort;

    document.getElementById('sender-role-badge').textContent = '💻 自分の端末';
    document.getElementById('sender-name').textContent = `目的: ${targetM.short}`;
    document.getElementById('network-role-badge').textContent = '🚪 ポート振り分け';
    document.getElementById('receiver-role-badge').textContent = '🏢 サーバマンション';
    document.getElementById('receiver-name').textContent = 'IP: 203.0.113.45';
    centerAvatar.src = 'dns_cat.png';

    pktTag.textContent = sel
      ? `📦 荷札: 元203.0.113.10 ➔ 先203.0.113.45:${sel}`
      : '📦 荷札: 元203.0.113.10 ➔ 先203.0.113.45:?(Port未定';

    const portLabel = sel ? `Port: ${sel}番` : 'Port: 未指定';
    document.getElementById('sender-keys').innerHTML = `<span class="k-pill k-ip">IP: 203.0.113.45</span><span class="k-pill k-port">${portLabel}</span>`;
    document.getElementById('receiver-keys').innerHTML = `<span class="k-pill k-port">目標: ${targetM.name}</span>`;

    document.getElementById('sender-box-icon').textContent = isMatched ? '🎯' : '🌐';
    document.getElementById('sender-box-tag').textContent = sel ? `${sel}番を選択中` : '部屋番号が未選択';
    document.getElementById('sender-box-text').textContent = sel
      ? `203.0.113.45 : ${sel}`
      : `${targetM.short} は何番の扉？`;

    document.getElementById('thief-status-badge').textContent = '🚪 部屋番号案内';
    document.getElementById('thief-speech').textContent = isMatched
      ? `「${sel}番は ${targetM.name} のお部屋ニャ！そのまま②で送信しよう！」`
      : `「${targetM.name} に対応する部屋番号（ポート番号）の扉を選んでニャ！」`;
    document.getElementById('thief-loot').innerHTML = sel
      ? `<span class="k-pill k-port">選択中: ${sel}番</span>`
      : `<span class="loot-empty">扉を選択してね</span>`;

    document.getElementById('receiver-box-icon').textContent = isMatched ? '🔓' : '🏢';
    document.getElementById('receiver-box-tag').textContent = isMatched ? `${sel}号室: 一致⭕` : '5つのアプリが稼働中';
    document.getElementById('receiver-box-text').textContent = '443 / 80 / 25 / 110 / 53';
  }

  renderCoreWidget();
}

// ---------- 中央メインウィジェット描画（メインステージ統合型） ----------
function renderCoreWidget() {
  const slot = document.getElementById('core-widget-slot');
  const s = state.currentStep;

  if (s === 0) {
    const dk = state.s1DomainKey;
    const d = DOMAIN_CATALOG[dk];
    slot.innerHTML = `
      <div class="sub-widget-box">
        <div class="widget-row">
          <div>
            <strong>🌐 ドメイン切替：</strong>
            <button type="button" class="btn-mini ${dk==='cafe'?'btn-mini-active':''}" onclick="s1SelectDomain('cafe')">🍰 .jp(一般)</button>
            <button type="button" class="btn-mini ${dk==='school'?'btn-mini-active':''}" onclick="s1SelectDomain('school')">🏫 .ed.jp(学校)</button>
            <button type="button" class="btn-mini ${dk==='gov'?'btn-mini-active':''}" onclick="s1SelectDomain('gov')">🏛️ .go.jp(政府)</button>
          </div>
          <div class="url-anatomy-bar" title="クリックでURLの各パーツを解剖！">
            <span class="url-seg seg-proto" onclick="s1InspectUrlPart('proto')">🔒 https://</span>
            <span class="url-seg seg-domain" onclick="s1InspectUrlPart('domain')">📞 ${d.domain}</span>
            <span class="url-seg seg-path" onclick="s1InspectUrlPart('path')">📄 ${d.path}</span>
          </div>
        </div>
      </div>
    `;
  } else if (s === 1) {
    const bits = state.s2Octet4Bits;
    const oct4Val = parseInt(bits.join(''), 2);
    const bitBtnsHtml = bits.map((b, idx) =>
      `<button type="button" class="bit-btn ${b === 1 ? 'bit-on' : ''}" onclick="s2ToggleBit(${idx})">${b}</button>`
    ).join('');

    slot.innerHTML = `
      <div class="sub-widget-box">
        <div class="widget-row">
          <strong>🔬 32ビット透視＆第4オクテット2進数スイッチ：</strong>
          <div>
            <button type="button" class="btn-mini" onclick="s2SetOctetPreset(0)">全0 (.0:NW)</button>
            <button type="button" class="btn-mini" onclick="s2SetOctetPreset(15)">標準 (.15)</button>
            <button type="button" class="btn-mini" onclick="s2SetOctetPreset(255)">全1 (.255:BC)</button>
          </div>
        </div>
        <div class="subnet-board">
          <div class="octet-box octet-net">
            <span class="octet-dec">192</span>
            <span class="octet-bin">11000000</span>
            <span class="octet-role">第1(8bit)</span>
          </div>
          <div class="octet-box octet-net">
            <span class="octet-dec">168</span>
            <span class="octet-bin">10101000</span>
            <span class="octet-role">第2(8bit)</span>
          </div>
          <div class="octet-box octet-net">
            <span class="octet-dec">1</span>
            <span class="octet-bin">00000001</span>
            <span class="octet-role">第3(8bit)</span>
          </div>
          <div class="octet-box octet-host">
            <span class="octet-dec">${oct4Val}</span>
            <div class="bit-toggle-row">${bitBtnsHtml}</div>
            <span class="octet-role">👆 0/1で変換(0〜255)</span>
          </div>
        </div>
      </div>
    `;
  } else if (s === 2) {
    const p = state.s3Prefix;
    const tk = state.s3TargetKey;
    const t = SUBNET_TARGETS[tk];
    const hostBits = 32 - p;
    const totalAddresses = Math.pow(2, hostBits);
    const usableHosts = totalAddresses - 2;

    slot.innerHTML = `
      <div class="sub-widget-box">
        <div class="widget-row">
          <div>
            <strong>🪚 仕切り：</strong>
            <button type="button" class="btn-mini ${p===16?'btn-mini-active':''}" onclick="s3ChangePrefix(16)">/16</button>
            <button type="button" class="btn-mini ${p===24?'btn-mini-active':''}" onclick="s3ChangePrefix(24)">/24(標準)</button>
            <button type="button" class="btn-mini ${p===25?'btn-mini-active':''}" onclick="s3ChangePrefix(25)">/25(半分)</button>
          </div>
          <div>
            <strong>🖥️ 比較相手：</strong>
            <button type="button" class="btn-mini ${tk==='near'?'btn-mini-ok':''}" onclick="s3SelectTarget('near')">.1.20(近所)</button>
            <button type="button" class="btn-mini ${tk==='farHost'?'btn-mini-warn':''}" onclick="s3SelectTarget('farHost')">.1.200(/25で別!)</button>
            <button type="button" class="btn-mini ${tk==='otherNet'?'btn-mini-warn':''}" onclick="s3SelectTarget('otherNet')">.2.20(別町内)</button>
          </div>
          <span class="k-pill k-net">使える台数：${totalAddresses}−2＝<strong>${usableHosts}台</strong></span>
        </div>
        <div class="subnet-board">
          <div class="octet-box octet-net">
            <span class="octet-dec">192</span>
            <span class="octet-bin">Mask: 255</span>
            <span class="octet-role">🌐 ネットワーク部</span>
          </div>
          <div class="octet-box octet-net">
            <span class="octet-dec">168</span>
            <span class="octet-bin">Mask: 255</span>
            <span class="octet-role">🌐 ネットワーク部</span>
          </div>
          ${p === 16 ? `<div class="subnet-divider-bar">🪚 /16 仕切り</div>` : ''}
          <div class="octet-box ${p >= 24 ? 'octet-net' : 'octet-host'}">
            <span class="octet-dec">1 (相手:${t.octets[2]})</span>
            <span class="octet-bin">Mask: ${p >= 24 ? '255' : '0'}</span>
            <span class="octet-role">${p >= 24 ? '🌐 ネットワーク部' : '🏠 ホスト部'}</span>
          </div>
          ${p >= 24 ? `<div class="subnet-divider-bar">🪚 /${p} 仕切り</div>` : ''}
          <div class="octet-box octet-host">
            <span class="octet-dec">15 (相手:${t.octets[3]})</span>
            <span class="octet-bin">Mask: ${p === 25 ? '128' : '0'}</span>
            <span class="octet-role">🏠 ホスト部（番地）</span>
          </div>
        </div>
      </div>
    `;
  } else if (s === 3) {
    const nOn = state.s4NaptOn;
    const h = state.s4DhcpHost;
    slot.innerHTML = `
      <div class="sub-widget-box">
        <div class="widget-row">
          <strong>🛂 ルータ内部のNAPT変換テーブル（1つのGlobal IPをポートで共有）：</strong>
          <button type="button" class="btn-mini" onclick="s4RenewDhcp()">🔄 DHCPで自動再割当</button>
        </div>
        <div class="napt-mini-grid">
          <div class="napt-pill ${nOn ? 'napt-active' : ''}">
            <span>📱 兄: <code>192.168.1.${h}:5000</code></span>
            <span>⇄</span>
            <span><code>${nOn ? '203.0.113.10:60001' : '(NAPT:OFF'}</code></span>
          </div>
          <div class="napt-pill ${nOn ? 'napt-active' : ''}">
            <span>🎮 妹: <code>192.168.1.${h + 1}:5000</code></span>
            <span>⇄</span>
            <span><code>${nOn ? '203.0.113.10:60002' : '(NAPT:OFF'}</code></span>
          </div>
        </div>
      </div>
    `;
  } else if (s === 4) {
    const tp = state.s5TargetPort;
    const sel = state.s5SelectedPort;
    const targetM = PORT_MISSIONS[tp];

    slot.innerHTML = `
      <div class="sub-widget-box">
        <div class="widget-row">
          <div>
            <strong>📦 送りたい通信：</strong>
            <button type="button" class="btn-mini" onclick="s5SetMission(443)" style="${tp===443?'background:#FEF08A;':''}">🔒 HTTPS</button>
            <button type="button" class="btn-mini" onclick="s5SetMission(80)" style="${tp===80?'background:#FEF08A;':''}">🌐 HTTP</button>
            <button type="button" class="btn-mini" onclick="s5SetMission(25)" style="${tp===25?'background:#FEF08A;':''}">📤 SMTP送信</button>
            <button type="button" class="btn-mini" onclick="s5SetMission(110)" style="${tp===110?'background:#FEF08A;':''}">📥 POP3受信</button>
            <button type="button" class="btn-mini" onclick="s5SetMission(53)" style="${tp===53?'background:#FEF08A;':''}">📞 DNS</button>
          </div>
          <span class="k-pill k-port">目標：${targetM.name}</span>
        </div>
        <div class="port-doors-grid">
          <button type="button" class="btn-port-door ${sel === 443 ? 'door-opened' : ''}" onclick="s5SelectPort(443)">
            🔒 443番<br><small>HTTPS (暗号Web)</small>
          </button>
          <button type="button" class="btn-port-door ${sel === 80 ? 'door-opened' : ''}" onclick="s5SelectPort(80)">
            🌐 80番<br><small>HTTP (通常Web)</small>
          </button>
          <button type="button" class="btn-port-door ${sel === 25 ? 'door-opened' : ''}" onclick="s5SelectPort(25)">
            📤 25番<br><small>SMTP (送信)</small>
          </button>
          <button type="button" class="btn-port-door ${sel === 110 ? 'door-opened' : ''}" onclick="s5SelectPort(110)">
            📥 110番<br><small>POP3 (受信)</small>
          </button>
          <button type="button" class="btn-port-door ${sel === 53 ? 'door-opened' : ''}" onclick="s5SelectPort(53)">
            📞 53番<br><small>DNS (名前解決)</small>
          </button>
        </div>
      </div>
    `;
  }
}

// ---------- 下部アクション操作バー（ボタン専用スリム帯） ----------
function renderActionButtons() {
  const bar = document.getElementById('action-control-bar');
  const s = state.currentStep;

  if (s === 0) {
    const d = DOMAIN_CATALOG[state.s1DomainKey];
    bar.innerHTML = `
      <div class="exp-buttons-grid">
        <button type="button" class="btn-exp btn-exp-trap" onclick="s1TrapNoDns()">
          <span class="exp-tag">⚠️ ワナ実験①</span>
          <span class="exp-main-label">DNSなしで「${d.domain}」へ送信</span>
        </button>
        <button type="button" class="btn-exp btn-exp-trap" onclick="s1TrapTypoIp()">
          <span class="exp-tag">⚠️ ワナ実験②</span>
          <span class="exp-main-label">数字暗記ミス（203.0.113.99）へ送信</span>
        </button>
        <button type="button" class="btn-exp btn-exp-step ${!state.s1Resolved ? 'pulse-guide' : ''}" onclick="s1AskDns()">
          <span class="exp-tag">手順 ①</span>
          <span class="exp-main-label">📞 DNSで「${d.domain}」のIPを調べる</span>
        </button>
        <button type="button" class="btn-exp btn-exp-clear ${state.s1Resolved ? 'pulse-guide' : ''}" ${!state.s1Resolved ? 'disabled' : ''} onclick="s1ConnectWeb()">
          <span class="exp-tag">手順 ②（クリア）</span>
          <span class="exp-main-label">🚀 判明したIP（${d.ip}）へ接続！</span>
        </button>
      </div>
    `;
  } else if (s === 1) {
    bar.innerHTML = `
      <div class="exp-buttons-grid">
        <button type="button" class="btn-exp btn-exp-trap" onclick="s2TrapOverflow()">
          <span class="exp-tag">⚠️ ワナ実験</span>
          <span class="exp-main-label">「192.168.300.1」を設定してみる</span>
        </button>
        <button type="button" class="btn-exp btn-exp-step ${!state.s2Exhausted ? 'pulse-guide' : ''}" onclick="s2TriggerExhaustion()">
          <span class="exp-tag">手順 ①</span>
          <span class="exp-main-label">📈 世界中のスマホを繋ぐ（IPv4枯渇）</span>
        </button>
        <button type="button" class="btn-exp btn-exp-clear ${state.s2Exhausted ? 'pulse-guide' : ''}" ${!state.s2Exhausted ? 'disabled' : ''} onclick="s2UpgradeIpv6()">
          <span class="exp-tag">手順 ②（クリア）</span>
          <span class="exp-main-label">✨ 128ビットの「IPv6」へ切り替える！</span>
        </button>
      </div>
    `;
  } else if (s === 2) {
    const t = SUBNET_TARGETS[state.s3TargetKey];
    const maskText = state.s3Prefix === 16 ? '255.255.0.0' : (state.s3Prefix === 25 ? '255.255.255.128' : '255.255.255.0');
    bar.innerHTML = `
      <div class="exp-buttons-grid">
        <button type="button" class="btn-exp btn-exp-trap" onclick="s3TrapReserved()">
          <span class="exp-tag">⚠️ ワナ実験</span>
          <span class="exp-main-label">ホスト部「.0」や「.255」をPCに割当</span>
        </button>
        <button type="button" class="btn-exp btn-exp-step ${!state.s3AndChecked ? 'pulse-guide' : ''}" onclick="s3RunAndCheck()">
          <span class="exp-tag">手順 ①</span>
          <span class="exp-main-label">🔍 AND演算で「${t.ip}」と比較</span>
        </button>
        <button type="button" class="btn-exp btn-exp-clear ${state.s3AndChecked ? 'pulse-guide' : ''}" ${!state.s3AndChecked ? 'disabled' : ''} onclick="s3ConfirmSubnet()">
          <span class="exp-tag">手順 ②（クリア）</span>
          <span class="exp-main-label">🪚 サブネット開通（${maskText}）！</span>
        </button>
      </div>
    `;
  } else if (s === 3) {
    const nOn = state.s4NaptOn;
    bar.innerHTML = `
      <div class="exp-buttons-grid">
        <button type="button" class="btn-exp btn-exp-trap" onclick="s4TrapDirectWan()">
          <span class="exp-tag">⚠️ ワナ実験</span>
          <span class="exp-main-label">プライベートIPのままWANへ出る</span>
        </button>
        <button type="button" class="btn-exp btn-exp-step ${!nOn ? 'pulse-guide' : ''}" onclick="s4EnableNapt()">
          <span class="exp-tag">手順 ①</span>
          <span class="exp-main-label">🛂 ルータの「NAPT変換」をONにする</span>
        </button>
        <button type="button" class="btn-exp btn-exp-clear ${nOn ? 'pulse-guide' : ''}" ${!nOn ? 'disabled' : ''} onclick="s4ConnectWan()">
          <span class="exp-tag">手順 ②（クリア）</span>
          <span class="exp-main-label">🌐 グローバルIPに変換して同時接続！</span>
        </button>
      </div>
    `;
  } else if (s === 4) {
    const tp = state.s5TargetPort;
    const isMatched = state.s5SelectedPort === tp;
    bar.innerHTML = `
      <div class="exp-buttons-grid">
        <button type="button" class="btn-exp btn-exp-trap" onclick="s5TrapNoPort()">
          <span class="exp-tag">⚠️ ワナ実験</span>
          <span class="exp-main-label">ポート番号なしでIPアドレスへ送信</span>
        </button>
        <button type="button" class="btn-exp btn-exp-step ${!isMatched ? 'pulse-guide' : ''}" onclick="s5SelectPort(${tp})">
          <span class="exp-tag">手順 ①</span>
          <span class="exp-main-label">🚪 「${tp}番」の扉を選択</span>
        </button>
        <button type="button" class="btn-exp btn-exp-clear ${isMatched ? 'pulse-guide' : ''}" ${!isMatched ? 'disabled' : ''} onclick="s5DeliverPacket()">
          <span class="exp-tag">手順 ②（クリア）</span>
          <span class="exp-main-label">🎉 IP＋ポート${tp}番で部屋へ接続！</span>
        </button>
      </div>
    `;
  }
}

// ============================================================================
// 統合ステージ ＋ 下部アクションボタンバーの更新ラッパー
// ============================================================================
function renderWorkbench() {
  renderStreetStage();
  renderActionButtons();
}

// ============================================================================
// STEP 1 アクション（DNSと名前解決 ＋ URL解剖）
// ============================================================================
function s1SelectDomain(domainKey) {
  playSE('click');
  state.s1DomainKey = domainKey;
  state.s1Resolved = false;
  renderStreetStage();
  renderWorkbench();
  const d = DOMAIN_CATALOG[domainKey];
  triggerFx('sender-fx', `${d.icon} ${d.domain}`, 'success');
}

function s1InspectUrlPart(part) {
  playSE('click');
  const d = DOMAIN_CATALOG[state.s1DomainKey];
  if (part === 'proto') {
    triggerFx('sender-fx', '🔒 プロトコル(通信規約', 'success');
    setGuideUI('dns', '📞 案内嬢ナビィ', '🔍 URL解剖：①プロトコル', 'normal', '「先頭の <code>https://</code> は<strong>どの通信ルール（プロトコル）で話すか</strong>を表しているニャ！」');
  } else if (part === 'domain') {
    triggerFx('thief-fx', '📞 ドメイン名(DNSが変換', 'success');
    setGuideUI('dns', '📞 案内嬢ナビィ', '🔍 URL解剖：②ドメイン名', 'happy', `「真ん中の <code>${d.domain}</code> が<strong>ドメイン名（ネット上の住所）</strong>ニャ！ここを<strong>DNSがIPアドレスに変換</strong>するニャ！」`);
  } else {
    triggerFx('receiver-fx', '📄 サーバ内のファイル場所', 'success');
    setGuideUI('dns', '📞 案内嬢ナビィ', '🔍 URL解剖：③ファイルパス', 'normal', `「末尾の <code>${d.path}</code> は、Webサーバに到着した後に開く<strong>ページ（ファイル）の場所</strong>ニャ！」`);
  }
}

function s1TrapNoDns() {
  playSE('danger');
  recordTrapPenalty();
  const d = DOMAIN_CATALOG[state.s1DomainKey];
  const senderBox = document.getElementById('sender-box');
  senderBox.classList.add('box-danger');
  triggerFx('sender-fx', '💥 宛先IP不明！', 'danger');
  triggerPacketAnim('❓', `${d.domain} (IP不明)`, 'anim-intercept', '⚠️ IPアドレス（数字）がないとルータは配達できません！');
  setGuideUI(
    'dns',
    '📞 案内嬢ナビィ',
    '🚨 送信エラー',
    'danger',
    `「<code>${d.domain}</code> のままじゃ、ルータはどの番地に運べばいいかわからないニャ！まず<strong>①でDNSサーバに問い合わせてIPアドレスを調べる（名前解決）</strong>ニャ！」`
  );
}

function s1TrapTypoIp() {
  playSE('danger');
  recordTrapPenalty();
  const receiverBox = document.getElementById('receiver-box');
  receiverBox.classList.add('box-danger');
  document.getElementById('receiver-box-icon').textContent = '🌵';
  document.getElementById('receiver-box-tag').textContent = '別人のサーバ！';
  document.getElementById('receiver-box-text').textContent = '203.0.113.99 (砂漠)';
  triggerFx('receiver-fx', '🌵 数字打ち間違い！', 'danger');
  triggerPacketAnim('🌵', '203.0.113.99 誤着', 'anim-intercept', '⚠️ 数字を1文字間違えるだけで全く別のサーバへ繋がってしまいます！');
  setGuideUI(
    'dns',
    '📞 案内嬢ナビィ',
    '😱 数字暗記地獄',
    'danger',
    '「人間が数字の羅列（IPアドレス）を丸暗記して手打ちすると、1文字違いで別サイトに行っちゃうニャ！だから<strong>DNS</strong>が必要なんだニャ！」'
  );
}

function s1AskDns() {
  playSE('lookup');
  state.s1Resolved = true;
  const d = DOMAIN_CATALOG[state.s1DomainKey];
  renderStreetStage();
  renderWorkbench();
  triggerFx('thief-fx', `📞 名前解決: ${d.ip}`, 'success');
  setGuideUI(
    'dns',
    '📞 案内嬢ナビィ',
    '⭕ 名前解決成功！',
    'happy',
    `「DNS電話帳で <code>${d.domain}</code> を調べたら、IPアドレス <code>${d.ip}</code> が見つかったニャ！<strong>②ボタンでWebサーバへ接続</strong>しよう！」`
  );
}

function s1ConnectWeb() {
  if (!state.s1Resolved) return;
  playSE('clear');
  const d = DOMAIN_CATALOG[state.s1DomainKey];
  const receiverBox = document.getElementById('receiver-box');
  receiverBox.classList.add('box-success');
  document.getElementById('receiver-box-icon').textContent = '🥞';
  document.getElementById('receiver-box-tag').textContent = 'Web表示成功！';
  document.getElementById('receiver-box-text').textContent = `${d.name} へ到着！`;
  triggerFx('receiver-fx', '🎉 Web接続成功！', 'success');
  triggerPacketAnim(d.icon, `${d.ip} 到着！`, 'anim-send-right', '🎉 DNSの名前解決のおかげで目的のWebサーバへ到着！');
  setTimeout(() => openQuizModal(0), 650);
}

// ============================================================================
// STEP 2 アクション（8ビットパチパチスイッチ ＆ IPv4枯渇とIPv6）
// ============================================================================
function s2ToggleBit(bitIdx) {
  playSE('click');
  state.s2Octet4Bits[bitIdx] = state.s2Octet4Bits[bitIdx] === 1 ? 0 : 1;
  const val = parseInt(state.s2Octet4Bits.join(''), 2);
  renderStreetStage();
  renderWorkbench();
  triggerFx('sender-fx', `🔢 2進数 ➔ ${val}`, 'success');
}

function s2SetOctetPreset(decVal) {
  playSE('click');
  const binStr = decVal.toString(2).padStart(8, '0');
  state.s2Octet4Bits = binStr.split('').map(ch => parseInt(ch, 10));
  renderStreetStage();
  renderWorkbench();
  if (decVal === 0) {
    triggerFx('sender-fx', '00000000(2) ＝ 0 (NWアドレス', 'success');
  } else if (decVal === 255) {
    triggerFx('sender-fx', '11111111(2) ＝ 255 (最大・BC', 'success');
  } else {
    triggerFx('sender-fx', `00001111(2) ＝ ${decVal}`, 'success');
  }
}

function s2TrapOverflow() {
  playSE('danger');
  recordTrapPenalty();
  const senderBox = document.getElementById('sender-box');
  senderBox.classList.add('box-danger');
  triggerFx('sender-fx', '💥 255を超えています！', 'danger');
  triggerPacketAnim('🚫', '300 は8bit超過', 'anim-intercept', '⚠️ IPv4の1区切り（8ビット）は 0〜255 までしか表せません！');
  setGuideUI(
    'dns',
    '📞 案内嬢ナビィ',
    '🚨 8ビット上限オーバー',
    'danger',
    '「IPv4の1区切りは<strong>8ビット（2進数8桁）</strong>だから、全部1にした <code>11111111(2) ＝ 255</code> が最大ニャ！<code>300</code> というIPアドレスは絶対に存在しないニャ！」'
  );
}

function s2TriggerExhaustion() {
  playSE('lookup');
  state.s2Exhausted = true;
  renderStreetStage();
  renderWorkbench();
  triggerFx('thief-fx', '🚨 43億個が満杯！', 'danger');
  setGuideUI(
    'dns',
    '📞 案内嬢ナビィ',
    '😱 IPv4アドレス枯渇',
    'danger',
    '「32ビット（約43億個）のIPv4アドレスが世界中のスマホやPCで使い切られたニャ！<strong>②ボタンを押して128ビットの『IPv6』へアップグレード</strong>しよう！」'
  );
}

function s2UpgradeIpv6() {
  if (!state.s2Exhausted) return;
  playSE('clear');
  state.s2Ipv6Active = true;
  renderStreetStage();
  renderWorkbench();
  triggerFx('receiver-fx', '✨ IPv6 (128bit) 開通！', 'success');
  triggerPacketAnim('✨', '128bit 無限空間！', 'anim-send-right', '🎉 128ビットのIPv6でアドレス枯渇を完全解決！');
  setTimeout(() => openQuizModal(1), 650);
}

// ============================================================================
// STEP 3 アクション（サブネットマスク＆比較相手PC切替）
// ============================================================================
function s3ChangePrefix(prefix) {
  playSE('click');
  state.s3Prefix = prefix;
  renderStreetStage();
  renderWorkbench();
  const usable = Math.pow(2, 32 - prefix) - 2;
  triggerFx('thief-fx', `🪚 /${prefix} (最大${usable}台)`, 'success');
}

function s3SelectTarget(targetKey) {
  playSE('click');
  state.s3TargetKey = targetKey;
  renderStreetStage();
  renderWorkbench();
  const t = SUBNET_TARGETS[targetKey];
  triggerFx('receiver-fx', `🖥️ 相手: ${t.ip}`, 'success');
}

function s3TrapReserved() {
  playSE('danger');
  recordTrapPenalty();
  const senderBox = document.getElementById('sender-box');
  senderBox.classList.add('box-danger');
  triggerFx('sender-fx', '💥 .0 と .255 は割当不可！', 'danger');
  triggerPacketAnim('🚫', '予約済みアドレス', 'anim-intercept', '⚠️ ホスト部全0（.0）と全1（.255）はPCに割り当てできません！');
  setGuideUI(
    'subnet',
    '🪚 マスク親方',
    '🚨 予約済みアドレスのワナ',
    'danger',
    '「ホスト部が<strong>全て0（192.168.1.0）はネットワークアドレス（町名そのもの）</strong>、<strong>全て1（192.168.1.255）はブロードキャストアドレス（町内一斉放送用）</strong>だから、PCには割り当てられねぇぜ！（256−2＝254台）」'
  );
}

function s3RunAndCheck() {
  playSE('lookup');
  state.s3AndChecked = true;
  const t = SUBNET_TARGETS[state.s3TargetKey];
  const myNet = calcNetworkAddress([192, 168, 1, 15], state.s3Prefix);
  const targetNet = calcNetworkAddress(t.octets, state.s3Prefix);
  const isSame = myNet === targetNet;

  renderStreetStage();
  renderWorkbench();
  triggerFx('thief-fx', isSame ? `⭕ 同一LAN (${myNet})` : `❌ 別町内 (${targetNet})`, isSame ? 'success' : 'danger');
  setGuideUI(
    'subnet',
    '🪚 マスク親方',
    isSame ? '⭕ AND演算：同一LAN！' : '💡 AND演算：別サブネット！',
    isSame ? 'happy' : 'normal',
    isSame
      ? `「<code>192.168.1.15</code> と <code>${t.ip}</code> に <code>/${state.s3Prefix}</code> をAND演算すると、どちらも<strong>ネットワーク部が ${myNet} で同じLAN</strong>だぜ！②で開通だ！」`
      : `「おっと！<code>/${state.s3Prefix}</code> でAND演算すると、自分は <code>${myNet}</code>、相手（${t.ip}）は <code>${targetNet}</code> になって<strong>別ネットワーク（ルータ経由）</strong>になるぜ！②で開通確定だ！」`
  );
}

function s3ConfirmSubnet() {
  if (!state.s3AndChecked) return;
  playSE('clear');
  triggerFx('receiver-fx', '🎉 サブネット開通！', 'success');
  setTimeout(() => openQuizModal(2), 600);
}

// ============================================================================
// STEP 4 アクション（DHCP ＆ プライベートIP・グローバルIP・NAPT）
// ============================================================================
function s4RenewDhcp() {
  playSE('click');
  state.s4DhcpHost = state.s4DhcpHost === 15 ? 25 : 15;
  renderStreetStage();
  renderWorkbench();
  triggerFx('sender-fx', `🔄 DHCP割当: .1.${state.s4DhcpHost}`, 'success');
}

function s4TrapDirectWan() {
  playSE('danger');
  recordTrapPenalty();
  const senderBox = document.getElementById('sender-box');
  senderBox.classList.add('box-danger');
  triggerFx('sender-fx', '💥 WAN関所でブロック！', 'danger');
  triggerPacketAnim('🛑', 'Private IP 通行止', 'anim-intercept', '⚠️ プライベートIPのままインターネット（WAN）へ出ることはできません！');
  setGuideUI(
    'subnet',
    '🪚 マスク親方',
    '🚨 内線番号のまま外出禁止',
    'danger',
    '「<code>192.168.1.x</code> は世界中の家庭で重複して使われている<strong>プライベートIP（内線番号）</strong>だ！外に出るには<strong>①でルータのNAPTをON</strong>にして<strong>グローバルIP</strong>へ変換しなきゃダメだぜ！」'
  );
}

function s4EnableNapt() {
  playSE('lookup');
  state.s4NaptOn = true;
  renderStreetStage();
  renderWorkbench();
  triggerFx('thief-fx', '🛂 NAPT変換表 起動！', 'success');
  setGuideUI(
    'subnet',
    '🪚 マスク親方',
    '⭕ NAPT起動完了',
    'happy',
    '「ルータの<strong>NAPT（IPマスカレード）変換表</strong>が起動したぜ！これで兄のスマホも妹のゲーム機も、ポート番号（60001/60002）で区別して<strong>1つのグローバルIPを同時共有</strong>できるニャ！②でネット接続しよう！」'
  );
}

function s4ConnectWan() {
  if (!state.s4NaptOn) return;
  playSE('clear');
  const receiverBox = document.getElementById('receiver-box');
  receiverBox.classList.add('box-success');
  document.getElementById('receiver-box-icon').textContent = '🎉';
  document.getElementById('receiver-box-tag').textContent = 'WAN通信成功！';
  document.getElementById('receiver-box-text').textContent = '複数端末で同時ネットOK';
  triggerFx('receiver-fx', '🌐 NAPT通信成功！', 'success');
  triggerPacketAnim('🌐', '203.0.113.10:60001', 'anim-send-right', '🎉 NAPT変換でグローバルIPとしてインターネット通信成功！');
  setTimeout(() => openQuizModal(3), 650);
}

// ============================================================================
// STEP 5 アクション（ポート番号＝マンションの部屋番号）
// ============================================================================
function s5SetMission(portNum) {
  playSE('click');
  state.s5TargetPort = portNum;
  state.s5SelectedPort = null;
  renderStreetStage();
  renderWorkbench();
  const m = PORT_MISSIONS[portNum];
  triggerFx('sender-fx', `📦 目標: ${m.short}`, 'success');
}

function s5TrapNoPort() {
  playSE('danger');
  recordTrapPenalty();
  const receiverBox = document.getElementById('receiver-box');
  receiverBox.classList.add('box-danger');
  triggerFx('receiver-fx', '💥 何号室かわからない！', 'danger');
  triggerPacketAnim('❓', '部屋番号(Port)なし', 'anim-intercept', '⚠️ IPアドレスだけでは、サーバ内のどのアプリ（Web/メール）宛てか判別できません！');
  setGuideUI(
    'dns',
    '📞 案内嬢ナビィ',
    '🚨 部屋番号（ポート）未指定',
    'danger',
    `「建物の住所（IPアドレス <code>203.0.113.45</code>）までは届いたけど、<strong>ポート番号（部屋番号）</strong>がないとどのアプリ係かわからないニャ！<strong>${state.s5TargetPort}番</strong>を選んでニャ！」`
  );
}

function s5SelectPort(portNum) {
  playSE('lookup');
  state.s5SelectedPort = portNum;
  const targetM = PORT_MISSIONS[state.s5TargetPort];
  const clickedM = PORT_MISSIONS[portNum];
  renderStreetStage();
  renderWorkbench();

  if (portNum === state.s5TargetPort) {
    triggerFx('thief-fx', `⭕ ${portNum}番: ${clickedM.short}！`, 'success');
    setGuideUI(
      'dns',
      '📞 案内嬢ナビィ',
      `⭕ ${portNum}番（${clickedM.short}）一致！`,
      'happy',
      `「大正解ニャ！<strong>${clickedM.name}</strong> の部屋番号は <strong>${portNum}番</strong> ニャ！<strong>②ボタンで部屋へパケットを届けよう</strong>！」`
    );
  } else {
    triggerFx('thief-fx', `🚪 ${portNum}番は${clickedM.short}`, 'danger');
    setGuideUI(
      'dns',
      '📞 案内嬢ナビィ',
      '💡 別のアプリの部屋ニャ',
      'normal',
      `「<strong>${portNum}番</strong>は <strong>${clickedM.name}</strong> のお部屋ニャ！今は <strong>${targetM.name}</strong> を送りたいから、<strong>${state.s5TargetPort}番</strong>の扉を選んでニャ！」`
    );
  }
}

function s5DeliverPacket() {
  if (state.s5SelectedPort !== state.s5TargetPort) return;
  playSE('clear');
  const p = state.s5TargetPort;
  const receiverBox = document.getElementById('receiver-box');
  receiverBox.classList.add('box-success');
  document.getElementById('receiver-box-icon').textContent = '🎉';
  document.getElementById('receiver-box-tag').textContent = `${p}号室 到着！`;
  document.getElementById('receiver-box-text').textContent = `203.0.113.45 : ${p}`;
  triggerFx('receiver-fx', `🎉 ポート${p}番へ配達完了！`, 'success');
  triggerPacketAnim('🔒', `203.0.113.45:${p}`, 'anim-send-right', `🎉 IPアドレス（建物）＋ポート${p}番（部屋）でアプリへ到着！`);
  setTimeout(() => openQuizModal(4), 650);
}

// ============================================================================
// クイズモーダル＆朱肉スタンプ＆クリア画面
// ============================================================================
function openQuizModal(stepIdx) {
  const meta = STEP_META[stepIdx];
  const q = meta.quiz;
  const overlay = document.getElementById('stage-overlay');
  document.getElementById('quiz-badge').textContent = q.badge;
  document.getElementById('quiz-title').textContent = `STEP ${meta.stepNum} クリア確認クイズニャ！`;
  document.getElementById('quiz-question').textContent = q.question;

  const optsEl = document.getElementById('quiz-options');
  optsEl.innerHTML = '';
  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-quiz-opt';
    btn.textContent = `${idx + 1}. ${optText}`;
    btn.onclick = () => checkQuizAnswer(stepIdx, idx, btn);
    optsEl.appendChild(btn);
  });

  document.getElementById('quiz-feedback').style.display = 'none';
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
}

function checkQuizAnswer(stepIdx, selectedIdx, clickedBtn) {
  const q = STEP_META[stepIdx].quiz;
  const allBtns = document.querySelectorAll('#quiz-options .btn-quiz-opt');

  if (selectedIdx === q.answerIndex) {
    playSE('clear');
    allBtns.forEach(b => (b.disabled = true));
    clickedBtn.classList.add('opt-correct');
    state.completedSteps[stepIdx] = true;
    updateStatsUI();

    showHankoStamp();

    const fb = document.getElementById('quiz-feedback');
    document.getElementById('feedback-header').textContent = '⭕ 大正解ニャ！理解度バッチリ！';
    document.getElementById('feedback-exp').innerHTML = q.explanation;
    const nextBtn = document.getElementById('btn-next-step');
    nextBtn.textContent = stepIdx < 4 ? `STEP ${stepIdx + 2} へ進む ➔` : '🎉 オールクリア認定証を受け取る！';
    fb.style.display = 'block';
  } else {
    playSE('danger');
    clickedBtn.classList.add('opt-wrong');
    clickedBtn.disabled = true;
    recordTrapPenalty();
  }
}

function proceedAfterQuiz() {
  playSE('click');
  const overlay = document.getElementById('stage-overlay');
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');

  if (state.currentStep < 4) {
    loadStep(state.currentStep + 1);
  } else {
    showClearScreen();
  }
}

function showHankoStamp() {
  const hanko = document.getElementById('hankostamp');
  if (!hanko) return;
  hanko.classList.add('show');
  setTimeout(() => hanko.classList.remove('show'), 1300);
}

function showClearScreen() {
  playSE('clear');
  document.getElementById('clear-score').textContent = `${state.score}点`;
  document.getElementById('clear-miss').textContent = `${state.missCount}回`;

  let rankText = 'Sランク：特級ネットワーク案内マイスター👑';
  if (state.score < 85) rankText = 'Aランク：上級サブネット案内人✨';
  if (state.score < 70) rankText = 'Bランク：見習いアドレス案内人🐾';
  document.getElementById('clear-rank').textContent = rankText;

  switchScreen('clear');
  launchConfetti();
}

function copyKeyword() {
  playSE('click');
  const kw = document.getElementById('classroom-keyword').textContent.trim();
  const fb = document.getElementById('copy-feedback');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(kw).then(() => {
      fb.textContent = '✅ コピー完了！Google Classroom に貼り付けて提出してニャ！';
    }).catch(() => {
      fallbackCopy(kw, fb);
    });
  } else {
    fallbackCopy(kw, fb);
  }
}

function fallbackCopy(text, fb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  fb.textContent = '✅ コピー完了！Google Classroom に貼り付けて提出してニャ！';
}

// ---------- 図解マニュアルモーダル ----------
function openReviewModal() {
  playSE('click');
  const modal = document.getElementById('reviewModal');
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
}

function closeReviewModal() {
  playSE('click');
  const modal = document.getElementById('reviewModal');
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
}

// ---------- 紙吹雪エフェクト ----------
function launchConfetti() {
  const layer = document.getElementById('confetti-layer');
  if (!layer) return;
  layer.innerHTML = '';
  const colors = ['#0284C7', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6'];
  for (let i = 0; i < 42; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    layer.appendChild(piece);
  }
  setTimeout(() => {
    layer.innerHTML = '';
  }, 4500);
}

// ---------- 16-bit NW通信五諸島ワールドマップ連携 ----------
let dnsWorldMap = null;
let dnsPartner = null;

const DNS_ISLAND_NODES = [
  { id: 0, num: 1, col: 1, row: 2, sprite: 'tower', label: 'DNS塔', proto: 'DNS: PORT 53', wname: 'ISLAND 1 // DNS名前解決' },
  { id: 1, num: 2, col: 4, row: 3, sprite: 'house', label: 'IPv4/6島', proto: 'IPv4 32b / v6 128b', wname: 'ISLAND 2 // IPアドレス階層' },
  { id: 2, num: 3, col: 7, row: 2, sprite: 'torii', label: '仕切関所', proto: 'SUBNET AND演算', wname: 'ISLAND 3 // サブネットマスク' },
  { id: 3, num: 4, col: 10, row: 3, sprite: 'office', label: 'NAPT港', proto: 'PRIVATE ⇄ GLOBAL', wname: 'ISLAND 4 // NAPT変換ゲート' },
  { id: 4, num: 5, col: 14, row: 2, sprite: 'castle', label: 'ポート城', proto: 'HTTPS:443 / HTTP:80', wname: 'ISLAND 5 // ポート番号城' }
];

function syncDnsWorldMap() {
  const s = state.currentStep || 0;
  const cur = DNS_ISLAND_NODES[s] || DNS_ISLAND_NODES[0];
  const clearedCount = (state.completedSteps || []).filter(Boolean).length;

  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('dns-hud-wname', cur.wname);
  setTxt('dns-hud-clear', `★ ${clearedCount} / 5 諸島踏破`);
  setTxt('dns-hud-diamonds', '◆'.repeat(s + 1) + '◇'.repeat(4 - s) + ` STEP ${s + 1}/5`);
  setTxt('dns-hud-proto', cur.proto);
  setTxt('dns-hud-score', `SCORE ${state.score}`);
  setTxt('dns-hud-miss', `MISS ${state.missCount}`);

  const s1 = document.getElementById('dns-slot-1');
  const s2 = document.getElementById('dns-slot-2');
  const s3 = document.getElementById('dns-slot-3');
  if (s1) s1.classList.toggle('lit', Boolean(state.completedSteps && state.completedSteps[0]));
  if (s2) s2.classList.toggle('lit', Boolean(state.completedSteps && state.completedSteps[2]));
  if (s3) s3.classList.toggle('lit', Boolean(state.completedSteps && state.completedSteps[4]));

  if (!dnsWorldMap) return;
  const nodes = DNS_ISLAND_NODES.map((n, idx) => {
    let status = 'open';
    if (state.completedSteps && state.completedSteps[idx]) status = 'clear';
    else if (idx === s) status = 'next';
    return {
      id: n.id,
      num: n.num,
      col: n.col,
      row: n.row,
      status,
      selected: idx === s,
      label: n.label
    };
  });

  dnsWorldMap.setConfig({
    nodes,
    preserveActors: true,
    bannerText: `${cur.wname} — 島アイコン(1〜5)タップで切替`
  });
  dnsWorldMap.setActorTarget('penGuide', cur.col, Math.min(4, cur.row + 1));
  dnsWorldMap.setActorTarget('pktFly', Math.min(15, cur.col + 1), cur.row);
}

function pulseDnsPacketOnWorld(label) {
  if (!dnsWorldMap) return;
  const s = state.currentStep || 0;
  const cur = DNS_ISLAND_NODES[s] || DNS_ISLAND_NODES[0];
  dnsWorldMap.setActorTarget('pktFly', Math.min(15, cur.col + 1), cur.row);
  dnsWorldMap.triggerEffect(cur.col, cur.row, '#22D3EE', `📡 ${String(label).slice(0, 10)}`);
}

function initDnsWorldUI() {
  if (!window.LegoPixelWorld) return;
  const NW_GRID = [
    '~~~~~~~~~~~~~~~~',
    '~~..~~~..~~~..~~',
    '~.---+----+---+-',
    '~~..-+----+---~~',
    '~~~~~~~..~~~~~~~'
  ];
  const DECOS = [
    { col: 2, row: 2, sprite: 'tower' },
    { col: 5, row: 3, sprite: 'house' },
    { col: 8, row: 2, sprite: 'torii' },
    { col: 11, row: 3, sprite: 'office' },
    { col: 15, row: 2, sprite: 'castle' }
  ];
  const STREAMS = [
    { fromCol: 1, fromRow: 2, toCol: 4, toRow: 3, color: '#22D3EE' },
    { fromCol: 4, fromRow: 3, toCol: 7, toRow: 2, color: '#FACC15' },
    { fromCol: 7, fromRow: 2, toCol: 10, toRow: 3, color: '#22D3EE' },
    { fromCol: 10, fromRow: 3, toCol: 14, toRow: 2, color: '#A3E635' }
  ];

  if (!dnsWorldMap) {
    dnsWorldMap = LegoPixelWorld.createWorldCanvas('dns-world-canvas', {
      biome: 'network',
      cols: 16,
      rows: 5,
      tile: 40,
      frame: 14,
      grid: NW_GRID,
      decorations: DECOS,
      streams: STREAMS,
      actors: [
        { id: 'penGuide', sprite: 'penguin', col: 1, row: 3, targetCol: 1, targetRow: 3, scale: 2, bubble: '案内!' },
        { id: 'pktFly', sprite: 'packet', col: 2, row: 2, targetCol: 2, targetRow: 2, scale: 2 }
      ],
      onNodeClick: (node) => {
        if (typeof node.id === 'number') jumpToStep(node.id);
      }
    });
  }

  if (!dnsPartner) {
    dnsPartner = LegoPixelWorld.bindInlinePartner({
      canvasId: 'dns-partner-cv',
      petBtnId: 'dns-partner-pet',
      msgElId: 'guide-msg',
      subElId: 'dns-partner-sub',
      charKey: 'penguin',
      storageKey: 'joho1_dns_partner_hearts',
      quotes: [
        'DNSはネットの電話帳！ドメイン名からIPアドレスを調べるペン〜',
        'サブネットマスクは IP と AND演算して町名(ネットワーク部)を出すペン！',
        'なでなで助かるペン…ホスト部全0と全1の2個は端末に振れないペン！'
      ],
      soundGetter: () => ({ playSuccess: () => playSE('lookup'), playClick: () => playSE('click') })
    });
  }
  syncDnsWorldMap();
}

// ---------- 初期化 ----------
window.addEventListener('DOMContentLoaded', () => {
  syncBgmButtons();
  initDnsWorldUI();
});
