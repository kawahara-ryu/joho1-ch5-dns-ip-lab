/**
 * 共通テスト実戦演習 ＆ LegoSuite 全マシマシ統合モジュール
 * 対象: （5章体験型）DNSとIPアドレス案内所
 */
(function initCh5DnsIpSuite() {
    if (typeof LegoSuite === 'undefined') return;

    const sound = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : null;
    const APP_ID = 'ch5-dns-ip';
    const PASSCODE = 'ドメインは電話帳でサブネットは町内の仕切りニャ';

    let suiteScore = 0;
    const syncStampIfReady = () => {
        if (typeof LegoUI !== 'undefined' && LegoUI.recordStamp) {
            LegoUI.recordStamp(APP_ID, {
                title: 'DNSとIPアドレス案内所',
                chapter: 5,
                charName: '案内嬢ナビィ＆マスク親方',
                bestScore: Math.max(1800, suiteScore),
                rank: suiteScore >= 2400 ? 'SSS' : 'AAA',
                passcode: PASSCODE
            });
        }
    };

    const suite = LegoSuite.create({
        appId: APP_ID,
        appTitle: 'DNSとIPアドレス案内所',
        chapter: 5,
        unitTitle: 'DNS・IPv4/IPv6・サブネットマスク ＆ NAPT/ポート番号',
        charName: 'DNS案内嬢ナビィ＆マスク親方',
        mascotSrc: './dns_cat.png',
        mascotQuote: 'ドメイン名からIPアドレスを引くのがDNS、町名と番地を仕切るのがサブネットマスクニャ！',
        passcode: PASSCODE,
        sound,
        getScore: () => suiteScore,
        addScore: (pts) => {
            suiteScore += pts;
            if (suiteScore >= 1200) syncStampIfReady();
        },
        onMiss: () => {},
        jobLadder: [
            { minScore: 0, title: '電話帳めくり見習い' },
            { minScore: 1000, title: 'IPアドレス案内係' },
            { minScore: 2200, title: 'サブネット仕切り親方' },
            { minScore: 3400, title: 'NAPT＆DNS総合局長' }
        ],
        cramFormulas: [
            { head: 'DNS（名前解決）', body: 'ドメイン名(neko.jp) ⇄ IPアドレス(203.0.113.45) を対応付けるネットの電話帳！' },
            { head: 'IPv4 vs IPv6', body: 'IPv4＝32bit(8bit×4＝0〜255、約43億個で枯渇) ／ IPv6＝128bit(16進数表記、ほぼ無限)' },
            { head: 'サブネット＆ホスト数', body: 'マスク1＝ネットワーク部、0＝ホスト部。割当可能台数 ＝ 2^(ホストbit) − 2（全0/全1除外！）' },
            { head: 'NAPTとポート番号', body: 'NAPT＝複数プライベートIP＋ポート番号を1つのグローバルIPへ変換 ／ HTTPS=443, HTTP=80' }
        ],
        diagnoseMistake: (q) => {
            if (['ア', 'イ', 'ウ'].includes(q.label)) {
                return { id: 'dns_ipv', name: 'DNS・IPv4/IPv6ビット数うっかり症', tip: 'IPv4は8bit×4＝32bit(各0〜255)、IPv6は128bit！名前解決はDNS！' };
            }
            if (['エ', 'オ'].includes(q.label)) {
                return { id: 'subnet_cut', name: 'サブネット−2忘れ＆ANDミス病', tip: 'ホスト部すべて0（ネットワーク）とすべて1（ブロードキャスト）の2個はPCに使えない！' };
            }
            return { id: 'napt_port', name: 'グローバルIP・NAPT・ポート混同症', tip: 'IP＝建物の住所、ポート番号＝アプリの部屋番号！NAPTで家庭内複数台が同時ネット接続！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：DNS名前解決 ＆ IPv4/IPv6・サブネット仕切り（2026本試験型）',
                badge: 'DNS問合せ図SVG・IPv4/v6比較＆サブネット構造表（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：2026本試験の定番', body: 'ドメイン名から通信先のIPアドレスを調べる仕組み＝<b>DNS</b>！' },
                    { head: 'STEP 2：IPv4の32bit構造', body: '8bit(0〜255)×4個＝<b>32bit</b>（256以上が入っていたら不正なIPv4！）。枯渇対策が<b>128bitのIPv6</b>！' },
                    { head: 'STEP 3：サブネットの−2ルール', body: 'ホスト部8bitなら 2⁸ = 256通り − 2(全0と全1) ＝ <b>254台</b>の端末へ割当可能！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        インターネット上の通信では機器の住所であるIPアドレスを使うが、人間には数字の羅列が覚えにくい。そこで <code>www.neko-cafe.jp</code> のような文字の住所（<span class="ls-blank-chip" id="ls-chip-0">ア</span>）とIPアドレスを対応付けて変換する仕組みが<strong>図1</strong>の <span class="ls-blank-chip" id="ls-chip-1">イ</span> である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">📞 図1：DNS名前解決フロー ＆ 表1：IPv4・IPv6とサブネット構造</div>
                        <div class="ls-img-figure">
                            <img src="./dns_cat.png" alt="DNS案内嬢ナビィ" class="ls-img-thumb">
                            <svg class="ls-svg-light" viewBox="0 0 350 100" style="flex:1;min-width:220px;" aria-label="DNS名前解決フロー">
                                <rect x="8" y="32" width="68" height="36" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
                                <text x="42" y="54" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1e3a8a">PCブラウザ</text>
                                <rect x="132" y="8" width="88" height="32" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
                                <text x="176" y="28" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">［イ］サーバ</text>
                                <rect x="266" y="32" width="76" height="36" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.6"/>
                                <text x="304" y="49" text-anchor="middle" font-size="9" font-weight="800" fill="#14532d">Webサーバ</text>
                                <text x="304" y="61" text-anchor="middle" font-size="7.5" font-weight="700" fill="#166534">203.0.113.45</text>
                                <path d="M76 42 L130 24" stroke="#d97706" stroke-width="1.8"/>
                                <text x="90" y="21" text-anchor="middle" font-size="8" font-weight="800" fill="#b45309">①IP教えて!</text>
                                <path d="M130 34 L76 50" stroke="#2563eb" stroke-width="1.6" stroke-dasharray="3 2"/>
                                <text x="176" y="56" text-anchor="middle" font-size="8" font-weight="800" fill="#1d4ed8">②203.0.113.45だよ</text>
                                <path d="M76 60 L264 60" stroke="#16a34a" stroke-width="2.2"/>
                                <text x="176" y="76" text-anchor="middle" font-size="8.5" font-weight="800" fill="#15803d">③判明したIPアドレスへ直接Webアクセス！</text>
                                <text x="176" y="93" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">※IPアドレス：192.168.10.25 ／ マスク：255.255.255.0 (/24)</text>
                            </svg>
                        </div>
                        <table class="ls-table" style="margin-top:8px;">
                            <thead><tr><th>規格</th><th>ビット長</th><th>1区切りの範囲・表記</th><th>特徴</th></tr></thead>
                            <tbody>
                                <tr><td>IPv4</td><td class="hl-blank">［ウ］bit</td><td>8bit×4 (各 0〜255)</td><td>約43億個（枯渇が問題化）</td></tr>
                                <tr><td>IPv6</td><td class="hl-blank">［エ］bit</td><td>16進数表記 (コロン区切り)</td><td>約340澗個（ほぼ無限）</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>のとおり、従来のIPv4は <span class="ls-blank-chip" id="ls-chip-2">ウ</span> ビットで構成されるため枯渇が進み、次世代のIPv6では <span class="ls-blank-chip" id="ls-chip-3">エ</span> ビットへ拡張された。またIPv4アドレス <code>192.168.10.25</code> にサブネットマスク <code>255.255.255.0</code> を適用すると、前半24ビットが「町名」にあたる <span class="ls-blank-chip" id="ls-chip-4">オ</span> 部（<code>192.168.10</code>）、後半8ビットが「番地」にあたる <span class="ls-blank-chip" id="ls-chip-5">カ</span> 部（<code>25</code>）に分けられる。この後半8ビットで端末へ実際に割り当て可能なIPアドレスの最大数は、全ビット0と全ビット1の2個を除いた <span class="ls-blank-chip" id="ls-chip-6">キ</span> 個である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：neko-cafe.jp のように人間が覚えやすい文字表記の住所', opts: ['ドメイン名', 'MACアドレス', 'ポート番号', 'ハッシュ値'], ans: 0, hint: '学校の .ed.jp や企業の .co.jp などの名前部分！', exp: 'IPアドレスに対応付けられた文字の住所を<strong>ドメイン名</strong>といいます。' },
                    { label: 'イ', title: '空欄［イ］：ドメイン名とIPアドレスを相互変換する仕組み（図1・2026本試験）', opts: ['DNS', 'HTTP', 'SMTP', 'DHCP'], ans: 0, hint: 'Domain Name System の略3文字！インターネットの電話帳！', exp: '通信先のIPアドレスをドメイン名から特定する仕組みが <strong>DNS</strong> です。' },
                    { label: 'ウ', title: '空欄［ウ］：IPv4のアドレス全体のビット長（8ビット×4区切り）（表1）', opts: ['32', '16', '64', '128'], ans: 0, hint: '8ビットが4つ並んでいるので 8 × 4 ＝ ？', exp: 'IPv4は 8bit × 4 ＝ <strong>32ビット</strong>（約43億通り）です。' },
                    { label: 'エ', title: '空欄［エ］：IPv4枯渇を解決するため拡張されたIPv6のビット長（表1）', opts: ['128', '32', '48', '64'], ans: 0, hint: 'IPv4（32bit）の4倍のビット長！', exp: 'IPv6は <strong>128ビット</strong> で表され、地球上の全機器に割り当てても枯渇しません。' },
                    { label: 'オ', title: '空欄［オ］：サブネットマスクで「1」が立っている前半（町名）の部分', opts: ['ネットワーク', 'ホスト', 'ペイロード', 'ローカル'], ans: 0, hint: '同じLAN（同じ町内）に属する機器どうしで共通する部分！', exp: '所属するネットワーク自体を識別する前半部分を<strong>ネットワーク部</strong>といいます。' },
                    { label: 'カ', title: '空欄［カ］：サブネットマスクで「0」になっている後半（個別の番地）の部分', opts: ['ホスト', 'ネットワーク', 'ルート', 'ゲート'], ans: 0, hint: '同じLAN内の1台1台のPCやスマホ（ホスト機器）を区別する部分！', exp: 'ネットワーク内の個別端末を識別する後半部分を<strong>ホスト部</strong>といいます。' },
                    { label: 'キ', title: '空欄［キ］：ホスト部8ビット（2⁸=256通り）のうち端末へ割り当て可能な最大個数', opts: ['254', '255', '256', '128'], ans: 0, hint: '0（ネットワークアドレス）と255（ブロードキャスト）の2個を引くよ！', exp: '2⁸ − 2 ＝ 256 − 2 ＝ <strong>254個</strong> が端末に割り当て可能な最大数です。' }
                ]
            },
            {
                shortName: '類題2（応用）：プライベートIP・NAPT変換 ＆ ポート番号・DHCP',
                badge: 'NAPTルータ変換図SVG・主要ポート番号表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：グローバル vs プライベートIP', body: '世界で唯一＝<b>グローバルIP</b>、家庭/学校LAN内専用＝<b>プライベートIP</b>（<code>192.168.x.x</code> 等）！' },
                    { head: 'STEP 2：NAPTの仕組み', body: '図1のとおり、IPアドレスだけでなく<b>ポート番号</b>も組み合わせて変換するから、1個のグローバルIPで家族全員が同時通信できる！' },
                    { head: 'STEP 3：DHCP とポート番号', body: 'IP自動割当＝<b>DHCP</b>！Webの暗号化通信(HTTPS)の標準ポート番号＝<b>443</b>（HTTPは80）！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        IPv4アドレスを節約するため、家庭や学校のLAN内では自由に使用できる <span class="ls-blank-chip" id="ls-chip-0">ア</span> IPアドレス（例：<code>192.168.1.10</code>）を使い、インターネット上では世界で重複しない <span class="ls-blank-chip" id="ls-chip-1">イ</span> IPアドレスを使う。<strong>図1</strong>のように、家庭内ルータが複数のプライベートIPとポート番号を組み合わせて1つのグローバルIPへ変換し、複数端末の同時通信を可能にする技術を <span class="ls-blank-chip" id="ls-chip-2">ウ</span> という。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🛂 図1：ルータによるNAPT変換 ＆ 表1：主要ポート番号（アプリの部屋番号）</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：家庭内LAN ⇄ ルータ［ウ］⇄ WAN</div>
                                <svg class="ls-svg-light" viewBox="0 0 265 126" aria-label="NAPT変換図">
                                    <rect x="6" y="14" width="84" height="36" rx="5" fill="#dbeafe" stroke="#2563eb"/>
                                    <text x="48" y="29" text-anchor="middle" font-size="8" font-weight="800" fill="#1e3a8a">PC A (LAN内)</text>
                                    <text x="48" y="42" text-anchor="middle" font-size="7.5" font-weight="700" fill="#1d4ed8">192.168.1.10:5001</text>
                                    <rect x="6" y="72" width="84" height="36" rx="5" fill="#fce7f3" stroke="#db2777"/>
                                    <text x="48" y="87" text-anchor="middle" font-size="8" font-weight="800" fill="#9d174d">スマホB (LAN内)</text>
                                    <text x="48" y="100" text-anchor="middle" font-size="7.5" font-weight="700" fill="#be185d">192.168.1.11:5002</text>
                                    <rect x="108" y="28" width="60" height="68" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
                                    <text x="138" y="54" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e">ルータ</text>
                                    <text x="138" y="70" text-anchor="middle" font-size="8.5" font-weight="800" fill="#b45309">［ウ］変換</text>
                                    <line x1="90" y1="32" x2="108" y2="50" stroke="#2563eb" stroke-width="1.8"/>
                                    <line x1="90" y1="90" x2="108" y2="74" stroke="#db2777" stroke-width="1.8"/>
                                    <rect x="184" y="32" width="76" height="60" rx="6" fill="#dcfce7" stroke="#16a34a"/>
                                    <text x="222" y="49" text-anchor="middle" font-size="8" font-weight="800" fill="#14532d">共通グローバルIP</text>
                                    <text x="222" y="64" text-anchor="middle" font-size="7.5" font-weight="800" fill="#15803d">203.0.113.5:6001</text>
                                    <text x="222" y="78" text-anchor="middle" font-size="7.5" font-weight="800" fill="#15803d">203.0.113.5:6002</text>
                                    <line x1="168" y1="62" x2="184" y2="62" stroke="#16a34a" stroke-width="2.2"/>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：代表的な［エ］一覧</div>
                                <table class="ls-table">
                                    <thead><tr><th>番号</th><th>プロトコル</th><th>用途</th></tr></thead>
                                    <tbody>
                                        <tr><td>80</td><td>HTTP</td><td>Web閲覧（平文）</td></tr>
                                        <tr><td class="hl-blank">［オ］</td><td>HTTPS</td><td>Web閲覧（暗号化）</td></tr>
                                        <tr><td>25</td><td>SMTP</td><td>メール送信</td></tr>
                                        <tr><td>53</td><td>DNS</td><td>名前解決</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        IPアドレスが「建物の住所」にあたるとすれば、1台のコンピュータ内でWeb・メールなどどのアプリ宛ての通信かを識別する「部屋番号」を <span class="ls-blank-chip" id="ls-chip-3">エ</span> という。<strong>表1</strong>のとおり、暗号化されたWeb通信（HTTPS）で使われる標準番号は <span class="ls-blank-chip" id="ls-chip-4">オ</span> 番である。また、Wi-Fiに繋いだスマホやPCへIPアドレス・サブネットマスク・デフォルトゲートウェイなどを自動で割り当てるプロトコルを <span class="ls-blank-chip" id="ls-chip-5">カ</span> という。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：家庭や学校のLAN内だけで自由に使えるIPアドレス', opts: ['プライベート', 'グローバル', 'ブロードキャスト', 'パブリック'], ans: 0, hint: '192.168.x.x のように内部限定（Private）で使うIP！', exp: '組織・家庭内LAN限定で重複利用も許されるのが<strong>プライベート</strong>IPアドレスです。' },
                    { label: 'イ', title: '空欄［イ］：インターネット上で世界中に1つだけ割り当てられるIPアドレス', opts: ['グローバル', 'プライベート', 'ローカル', 'ループバック'], ans: 0, hint: '地球規模（Global）で一意に決まるIPアドレス！', exp: 'インターネット上で重複なく一意に識別されるのが<strong>グローバル</strong>IPアドレスです。' },
                    { label: 'ウ', title: '空欄［ウ］：IPとポート番号の両方を変換し複数端末の同時接続を可能にする技術（図1）', opts: ['NAPT', 'HTML', 'MIME', 'RAID'], ans: 0, hint: 'NAT（IP1対1変換）にポート（Port）変換を加えた技術！', exp: 'IPアドレス＋ポート番号の組合せで複数端末を1つのグローバルIPに束ねるのが <strong>NAPT</strong>（IPマスカレード）です。' },
                    { label: 'エ', title: '空欄［エ］：1台の機器内でどのアプリ・サービス宛てか識別する番号（表1）', opts: ['ポート番号', 'シリアル番号', 'MACアドレス', 'サブネット値'], ans: 0, hint: '「港（Port）」の窓口番号＝アプリの部屋番号！', exp: '通信先のアプリケーションを識別する番号を<strong>ポート番号</strong>といいます。' },
                    { label: 'オ', title: '空欄［オ］：HTTPS（暗号化Web通信）で使われる標準ポート番号（表1）', opts: ['443', '25', '80', '110'], ans: 0, hint: 'HTTPが80番、安全なHTTPSは3桁の「よん・よん・さん」！', exp: 'HTTPSのウェルノウンポート番号は <strong>443</strong> 番です（HTTPは80番）。' },
                    { label: 'カ', title: '空欄［カ］：LAN接続時にIPアドレス等を自動割り当てするプロトコル', opts: ['DHCP', 'DNS', 'FTP', 'NTP'], ans: 0, hint: 'スマホをWi-Fiに繋ぐだけで手動入力なしにIPをもらえる仕組み！', exp: 'IPアドレスやサブネットマスクを自動配布するプロトコルが <strong>DHCP</strong> です。' }
                ]
            },
            {
                shortName: '類題3（2027予想）：Webアクセスログ読解（HTTP）＆ ルータ転送表ループ検出',
                badge: 'アクセスログ表＋ルータ転送表SVG・2026進研連続直撃（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：ブラウザは最初に HTML を取得', body: '<code>/index.html</code> を読んでから CSS・画像・API を順次リクエスト！<b>404</b>＝未発見、<b>500</b>＝サーバ内部エラー！' },
                    { head: 'STEP 2：R1⇄R2 の次ホップ相互参照＝ループ', body: 'R1がR2へ、R2がR1へ送り返す設定ミスで<b>ルーティングループ</b>が発生！' },
                    { head: 'STEP 3：無限循環を止める TTL と修正先', body: 'IPヘッダの <b>TTL</b> が経由ごとに1減って0で破棄！R2の次ホップを <b>R3</b> へ直せば解決！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        Webページの表示障害とネットワーク到達不良を調べるため、Webサーバのアクセスログ（<strong>表1</strong>）と校内ルータ3台の転送表（<strong>図1</strong>）を確認した。ブラウザは最初に <span class="ls-blank-chip" id="ls-chip-0">ア</span> を取得・解析し、記述されているCSS・画像・APIへ順にリクエストを送る。<strong>表1</strong>のステータスコードから、画像 <code>/logo.png</code> の <code>404</code> は <span class="ls-blank-chip" id="ls-chip-1">イ</span> を意味し、<code>/api/buy</code> の <code>500</code> は <span class="ls-blank-chip" id="ls-chip-2">ウ</span> を意味する。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🌐 表1：Webサーバアクセスログ ＆ 図1：ルータ転送表の障害（宛先 10.0.2.0/24）</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：ブラウザ読込時の連続アクセスログ</div>
                                <table class="ls-table">
                                    <thead><tr><th>時刻</th><th>要求パス</th><th>コード</th></tr></thead>
                                    <tbody>
                                        <tr><td>09:10.01</td><td class="hl-blank"><code>/index.html</code></td><td>200</td></tr>
                                        <tr><td>09:10.06</td><td><code>/app.css</code></td><td>200</td></tr>
                                        <tr><td>09:10.09</td><td><code>/logo.png</code></td><td class="hl-blank">404［イ］</td></tr>
                                        <tr><td>09:10.14</td><td><code>/api/buy</code></td><td class="hl-blank">500［ウ］</td></tr>
                                    </tbody>
                                </table>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：R1・R2・R3 の転送設定（宛先 10.0.2.0/24）</div>
                                <svg class="ls-svg-light" viewBox="0 0 264 134" aria-label="ルータ転送表とルーティングループ図">
                                    <line x1="64" y1="36" x2="112" y2="36" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="4 2"/>
                                    <line x1="158" y1="36" x2="196" y2="36" stroke="#16a34a" stroke-width="2.2"/>
                                    <path d="M68,24 Q90,8 112,24" fill="none" stroke="#dc2626" stroke-width="1.8"/>
                                    <path d="M112,48 Q90,64 68,48" fill="none" stroke="#dc2626" stroke-width="1.8"/>
                                    <text x="90" y="13" text-anchor="middle" font-size="7.5" font-weight="900" fill="#dc2626">［エ］!</text>

                                    <rect x="20" y="20" width="44" height="32" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
                                    <text x="42" y="40" text-anchor="middle" font-size="10" font-weight="900" fill="#1e3a8a">R1</text>

                                    <rect x="114" y="20" width="44" height="32" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
                                    <text x="136" y="40" text-anchor="middle" font-size="10" font-weight="900" fill="#991b1b">R2</text>

                                    <rect x="196" y="20" width="56" height="32" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
                                    <text x="224" y="34" text-anchor="middle" font-size="9" font-weight="900" fill="#14532d">R3</text>
                                    <text x="224" y="46" text-anchor="middle" font-size="7" font-weight="700" fill="#15803d">10.0.2.0/24</text>

                                    <rect x="8" y="72" width="76" height="52" rx="5" fill="#f8fafc" stroke="#2563eb" stroke-width="1.4"/>
                                    <text x="46" y="88" text-anchor="middle" font-size="8" font-weight="800" fill="#1e3a8a">R1 転送表</text>
                                    <text x="46" y="104" text-anchor="middle" font-size="8" fill="#334155">次ホップ:</text>
                                    <text x="46" y="117" text-anchor="middle" font-size="8.5" font-weight="900" fill="#2563eb">→ R2</text>

                                    <rect x="94" y="72" width="76" height="52" rx="5" fill="#fff1f2" stroke="#dc2626" stroke-width="1.6"/>
                                    <text x="132" y="88" text-anchor="middle" font-size="8" font-weight="800" fill="#991b1b">R2 転送表</text>
                                    <text x="132" y="104" text-anchor="middle" font-size="8" fill="#991b1b">次ホップ:</text>
                                    <text x="132" y="117" text-anchor="middle" font-size="8.5" font-weight="900" fill="#dc2626">→ R1 (誤!)</text>

                                    <rect x="180" y="72" width="76" height="52" rx="5" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.4"/>
                                    <text x="218" y="88" text-anchor="middle" font-size="8" font-weight="800" fill="#14532d">R3 転送表</text>
                                    <text x="218" y="104" text-anchor="middle" font-size="8" fill="#334155">次ホップ:</text>
                                    <text x="218" y="117" text-anchor="middle" font-size="8" font-weight="900" fill="#15803d">直接接続</text>
                                </svg>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        一方、<strong>図1</strong>では宛先 <code>10.0.2.0/24</code> へのパケットを R1 が R2 へ送り、R2 が再び R1 へ送り返す設定ミスにより <span class="ls-blank-chip" id="ls-chip-3">エ</span> が発生している。この場合、パケットが永遠に循環して帯域を圧迫するのを防ぐため、ルータを通過するたびに値が1ずつ減り0になると破棄されるIPヘッダ項目 <span class="ls-blank-chip" id="ls-chip-4">オ</span> が働く。通信を復旧させる正しい修正は <span class="ls-blank-chip" id="ls-chip-5">カ</span> である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：表1でブラウザが最初に取得し後続のCSSや画像読込の起点となるファイル', opts: ['/index.html', '/app.css', '/logo.png', '/api/buy'], ans: 0, hint: '時刻 09:10.01 の一番上の行を確認しよう！HTMLを読んでからCSSや画像を取りに行くよ！', exp: '最初にHTML本体（<strong>/index.html</strong>）を取得・解析し、参照先のCSS・画像・APIを要求します。' },
                    { label: 'イ', title: '空欄［イ］：表1で画像 /logo.png に返されたHTTPステータスコード 404 の意味', opts: ['要求したファイルがサーバ上に見つからない', 'サーバ内のプログラムで予期せぬ障害が起きた', '要求が正常に処理されファイル本体を返送した', '別URLへ恒久的に移転したため再転送を指示した'], ans: 0, hint: '404 Not Found！リンク切れやファイル配置ミスで超おなじみ！', exp: 'HTTP <strong>404 Not Found</strong> は「指定されたファイル・URLがサーバに見つからない」状態です。' },
                    { label: 'ウ', title: '空欄［ウ］：表1で /api/buy に返されたHTTPステータスコード 500 の意味', opts: ['Webサーバ側のプログラム処理で内部エラーが発生した', 'ブラウザ側のパスワード入力ミスで認証が拒否された', '通信が正常に完了して注文データが確定保存された', '要求した画像ファイルがキャッシュから高速返却された'], ans: 0, hint: '500番台はサーバ側のエラー（500 Internal Server Error）！', exp: 'HTTP <strong>500</strong> は「サーバ内部の処理エラー（プログラム不具合やDB障害等）」を表します。' },
                    { label: 'エ', title: '空欄［エ］：図1のようにルータ同士がパケットを往復させ続ける経路障害の名称', opts: ['ルーティングループ', 'アドレス枯渇エラー', 'パケット暗号化失敗', '名前解決タイムアウト'], ans: 0, hint: '経路制御（Routing）が輪っか（Loop）のように回り続ける障害！', exp: '次ホップが循環してパケットが往復し続ける障害を<strong>ルーティングループ</strong>といいます。' },
                    { label: 'オ', title: '空欄［オ］：ルータ経由ごとに1ずつ減算され、0になるとパケットを破棄するIPヘッダ項目', opts: ['TTL（生存時間）', 'MAC（物理番号）', 'URL（所在表記）', 'DNS（名前辞書）'], ans: 0, hint: 'Time To Live の略3文字！パケットの寿命カウンタ！', exp: 'IPヘッダの <strong>TTL（Time To Live）</strong> が0になるとルータがパケットを破棄し無限循環を防ぎます。' },
                    { label: 'カ', title: '空欄［カ］：図1で宛先 10.0.2.0/24 へ正常にパケットを届けるための修正内容', opts: ['R2 の転送表の次ホップを R3 へ修正する', 'R1 の転送表の次ホップを R1 自身へ修正する', 'R3 の転送表の直接接続の行を削除して空にする', 'R1 と R2 の間の物理ケーブルを2本に増設する'], ans: 0, hint: 'R2 が R1 へ送り返しているのが原因！10.0.2.0/24 を持つ隣のルータはどこ？', exp: 'R2 の次ホップを R1 から <strong>R3</strong> へ修正すれば R1→R2→R3→10.0.2.0/24 と正常に届きます。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'dns-rp1', tab: '答案1：IPアドレス300番事件', student: '🐱 数字うろ覚え猫の答案',
                intro: 'IPv4アドレスの1区切りに入る数値の上限を突破している！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'IPv4アドレスは8ビットの2進数を4つ並べて32ビットで構成されるニャ。', isWrong: false },
                    { text: '新設サーバのIPv4アドレスを「192.168.300.5」と設定すれば通信できるニャ！', isWrong: true },
                    { text: '8ビットで表せる整数は 0〜255 なので、256以上の数値は絶対に書けないニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 8ビットの上限ルールでツッコめ！',
                tsukkomiOpts: [
                    'IPv4の1区切りは8ビット＝0〜255まで！300は範囲外で設定エラーになる！',
                    'IPv4の1区切りは0〜999までOKなので300でも問題なく通信できる！',
                    '192.168.で始まるアドレスはグローバルIPなので使ってはいけない！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'dns_ipv', name: 'IPv4範囲(0〜255)突破症', tip: 'IPv4の各オクテットは8bit＝0〜255！256以上は100%不正！' },
                exp: '8ビットで表せるのは 0〜255 の256通りだけ。<strong>300は範囲外</strong>で無効なIPv4アドレスです！'
            },
            {
                id: 'dns-rp2', tab: '答案2：同一IPで通信？', student: '🪚 寝ぼけマスク親方の答案',
                intro: '2026共通テスト追試のひっかけ選択肢そのままの勘違い答案だ！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '同じLAN内にある2台のPCが互いにパケットをやり取りする設定を組んだぜ。', isWrong: false },
                    { text: '2台のPC間で通信するためには、両方にまったく同一のIPアドレスを割り当てる必要があるぜ！', isWrong: true },
                    { text: '正しくはネットワーク部を同じにして、ホスト部（番地）は別々の番号を割り当てるぜ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ ネットワーク部とホスト部のルールで訂正せよ！',
                tsukkomiOpts: [
                    '同一LAN内ではIPの重複NG！ネットワーク部を揃え、ホスト部は機器ごとに別番号にせよ！',
                    'ネットワーク部もホスト部もすべてバラバラの番号にしないとLAN内で通信できない！',
                    'ホスト部を全部0にすれば何台でも同じIPで同時通信できる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'subnet_cut', name: '同一LAN内IP重複OK勘違い病', tip: 'ネットワーク部（町名）＝共通、ホスト部（番地）＝機器ごとに唯一！' },
                exp: '同一IPを振るとアドレス競合で通信不能！<strong>ネットワーク部を共通、ホスト部を個別</strong>にします。'
            },
            {
                id: 'dns-rp3', tab: '答案3：ホスト256台フル割当', student: '📞 うっかり案内嬢の答案',
                intro: 'サブネットマスク /24 で端末へ割り当てられる台数を「−2」し忘れている！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '192.168.10.0/24 のネットワークはホスト部が8ビット（2⁸＝256通り）あるニャ。', isWrong: false },
                    { text: 'だから 0番から255番まで全部使って、ちょうど256台のPCへIPを割り当てられるニャ！', isWrong: true },
                    { text: '全ビット0と全ビット1は予約アドレスなので端末には割り当てられないニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 使えない2つの予約アドレスを指摘せよ！',
                tsukkomiOpts: [
                    '全0（ネットワークアドレス）と全1（ブロードキャスト）の2個は不可！最大254台だ！',
                    '奇数番地は使えないので半分の128台しか割り当てられない！',
                    '0番だけ使えないので最大255台のPCへ割り当てられる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'subnet_cut', name: 'サブネット−2忘れ病', tip: '割当可能台数 ＝ 2^(ホスト部のビット数) − 2！' },
                exp: 'ホスト部全0と全1の2個を除いた <strong>256 − 2 ＝ 254台</strong> が割り当て上限です。'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: 'DNS', text: 'ドメイン名とIPアドレスを相互変換する仕組みは？', o: ['DNS', 'DHCP', 'HTTP', 'NAPT'], a: 0 },
                { tag: 'IPv4', text: 'IPv4アドレスのビット長は合計何ビット？', o: ['32ビット', '16ビット', '64ビット', '128ビット'], a: 0 },
                { tag: 'IPv6', text: 'IPv4枯渇対策で導入されたIPv6は何ビット？', o: ['128ビット', '32ビット', '48ビット', '64ビット'], a: 0 },
                { tag: 'IPv4範囲', text: 'IPv4の1区切りに入る数値の正しい範囲は？', o: ['0〜255', '1〜256', '0〜127', '0〜999'], a: 0 },
                { tag: 'サブネット', text: 'ホスト部8bitのとき端末に割当可能な最大台数は？', o: ['254台', '256台', '255台', '128台'], a: 0 },
                { tag: '変換', text: '複数プライベートIP＋ポート番号を1つのグローバルIPへ変換するのは？', o: ['NAPT', 'DNS', 'SMTP', 'ARP'], a: 0 },
                { tag: 'ポート', text: 'HTTPS（暗号化Web通信）の標準ポート番号は？', o: ['443', '80', '25', '53'], a: 0 },
                { tag: '自動割当', text: 'LAN接続時にIPアドレスを自動配布するプロトコルは？', o: ['DHCP', 'DNS', 'HTTP', 'TCP'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 2026本試験', q: 'ドメイン名から通信先のIPアドレスを特定する仕組みはどれ？', choices: ['① DNS', '② WWW', '③ DHCP', '④ NAPT'], ans: 0, exp: 'ドメイン名 ⇄ IPアドレスの電話帳＝DNS（Domain Name System）！' },
            { badge: 'LIVE Q2 // IPv4 vs IPv6', q: 'IPv4とIPv6のビット長の正しい組合せは？', choices: ['① IPv4=16bit / IPv6=64bit', '② IPv4=32bit / IPv6=128bit', '③ IPv4=64bit / IPv6=256bit', '④ IPv4=8bit / IPv6=32bit'], ans: 1, exp: 'IPv4＝32ビット（約43億）、IPv6＝128ビット（ほぼ無限）！' },
            { badge: 'LIVE Q3 // サブネット', q: 'ホスト部が4ビット（2⁴=16通り）のとき、PCへ割り当て可能な最大台数は？', choices: ['① 16台', '② 15台', '③ 14台', '④ 8台'], ans: 2, exp: '全0（ネットワーク）と全1（ブロードキャスト）の2個を引いて 16 − 2 ＝ 14台！' },
            { badge: 'LIVE Q4 // NAPT', q: '家庭内複数台のプライベートIPを1個のグローバルIPへ変換し同時接続する技術は？', choices: ['① DNS', '② NAPT', '③ DHCP', '④ HTTPS'], ans: 1, exp: 'IPアドレス＋ポート番号を同時変換して複数端末をさばくのが NAPT！' },
            { badge: 'LIVE Q5 // ポート番号', q: 'Web暗号化通信(HTTPS)で使われる標準ポート番号は？', choices: ['① 25番', '② 53番', '③ 80番', '④ 443番'], ans: 3, exp: 'HTTP＝80、HTTPS＝443、SMTP＝25、DNS＝53！' }
        ]
    });

    window.appExamSuite = suite;
    const bindBtns = () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
        document.querySelectorAll('[data-suite-open="mock"]').forEach((b) => b.addEventListener('click', () => suite.openMock()));
        document.querySelectorAll('[data-suite-open="hub"]').forEach((b) => b.addEventListener('click', () => suite.openHub()));
    };
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindBtns);
    else bindBtns();
})();
