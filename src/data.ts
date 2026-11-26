// 相模原市の公式ページ等から 2026-11-26 時点で収集した情報。
// 金額・条件は変わることがあるため、表示時は必ず「公式ページで確認」を添える。

export const DATA_AS_OF = '2026年11月26日';

export type Ward = 'midori' | 'chuo' | 'minami';

export interface Contact {
  name: string;
  tel: string;
  address: string;
  hours: string;
}

export const CENTERS: Record<Ward, Contact> = {
  midori: {
    name: '緑子育て支援センター',
    tel: '042-775-8815',
    address: '緑区西橋本5-3-21 緑区合同庁舎3階',
    hours: '平日 9:00〜17:00（津久井保健センターは火曜のみ・要事前連絡）',
  },
  chuo: {
    name: '中央子育て支援センター',
    tel: '042-769-9221',
    address: '中央区富士見6-1-1 ウェルネスさがみはら1階',
    hours: '平日 9:00〜17:00',
  },
  minami: {
    name: '南子育て支援センター',
    tel: '042-701-7700',
    address: '南区相模大野6-22-1 南保健福祉センター3階',
    hours: '平日 9:00〜17:00',
  },
};

export const WARD_LABEL: Record<Ward, string> = {
  midori: '緑区',
  chuo: '中央区',
  minami: '南区',
};

export const OTHER_CONTACTS = {
  kyufu: { name: '子育て給付課（手当給付班）', tel: '042-769-8232', address: '中央区中央2-11-15 市役所本館4階', hours: '平日' },
  gakumu: { name: '学務課（就学支援班）', tel: '042-769-9262', address: '中央区中央2-11-15 市役所第2別館5階', hours: '平日' },
  hoiku: { name: '保育課（教育・保育支援班）', tel: '042-769-8340', address: '市役所', hours: '平日' },
  kokuho: { name: '国保年金課・緑／南区役所区民課・まちづくりセンター・出張所', tel: '042-707-8111（国保コールセンター）', address: '中央区中央2-11-15 ほか', hours: '平日 8:30〜17:00（国保年金課・区民課は第2・第4土曜の午前も開庁）' },
  line: { name: 'かながわひとり親家庭相談LINE', tel: 'LINE ID：@kana_hitorioya', address: 'LINEで友だち追加', hours: '火・木・土 14:00〜21:00（祝日・年末年始を除く）' },
} satisfies Record<string, Contact>;

export type Timing = 'week' | 'month' | 'within90' | 'afterCert' | 'beforeStudy' | 'yearly' | 'anytime';

export const TIMING_META: Record<Timing, { label: string; lead: string }> = {
  week: { label: '今週やること', lead: '期限が短いか、遅れると取り戻せないもの' },
  month: { label: '今月やること', lead: '早めに動くほど得をするもの' },
  within90: { label: '90日以内に検討', lead: '落ち着いたら確認したいもの' },
  afterCert: { label: '児童扶養手当の証書が届いたら', lead: '手当の認定が条件になっているもの' },
  beforeStudy: { label: '資格・就職を考えるなら', lead: '始める前の相談が必須のもの' },
  yearly: { label: '毎年のこと', lead: '時期が来たら忘れずに' },
  anytime: { label: 'いつでも相談できる', lead: '迷ったらここへ' },
};

export type Where = 'center' | keyof typeof OTHER_CONTACTS | 'water' | 'tax' | 'facility';

export interface Item {
  id: string;
  title: string;
  summary: string;
  why: string;
  amount?: string;
  docs?: string[];
  where: Where;
  url: string;
  caution?: string;
}

export const ITEMS: Record<string, Item> = {
  kokuho: {
    id: 'kokuho',
    title: '国民健康保険に加入する',
    summary: '元配偶者の勤務先の保険（扶養）から外れたら、国保への加入手続きが必要です。',
    why: '加入・脱退の届出は14日以内。遅れると保険税は資格が発生した月までさかのぼって課税され、その間の医療費はいったん全額自己負担になります。',
    docs: ['健康保険の資格喪失証明書（元配偶者の勤務先で発行）', '本人確認書類'],
    where: 'kokuho',
    url: 'https://www.city.sagamihara.kanagawa.jp/kurashi/1026448/kokuho/1026464/shikaku/1007834.html',
    caution: '収入が少ない場合の保険税の軽減もあわせて窓口で聞いてみてください。',
  },
  nenkin: {
    id: 'nenkin',
    title: '国民年金の切り替え（第3号→第1号）と免除の相談',
    summary: '扶養されていた配偶者（第3号）から、自分で納める第1号に切り替わります。',
    why: '届出は14日以内。収入が少なければ、保険料の免除・猶予も同時に申請できます。',
    docs: [
      '扶養から外れたことがわかる書類（資格喪失証明書など。元配偶者の勤務先で発行）',
      'マイナンバーカード、または基礎年金番号がわかるもの（基礎年金番号通知書・年金手帳）',
      '本人確認書類',
    ],
    where: 'kokuho',
    url: 'https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html',
    caution: 'マイナンバーカードがあれば、マイナポータルから電子申請もできます（免除の申請も一緒に出せます）。国保の加入と同じ窓口で一度に済ませると楽です。',
  },
  jidoteate: {
    id: 'jidoteate',
    title: '児童手当の受給者を自分に切り替える',
    summary: '元配偶者が受け取っていた児童手当を、子どもと暮らすあなたが受け取れるよう申請します。',
    why: '支給は申請した月の翌月分から。遅れた月の分はもらえません。',
    amount: '3歳未満 月15,000円／3歳〜高校生年代 月10,000円／第3子以降 月30,000円（所得制限なし）',
    docs: ['認定請求書', '通帳', '健康保険の情報がわかるもの', 'マイナンバー確認書類（窓口で確認）'],
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/shisei/1026875/faq/kosodate/1001078.html',
  },
  fuyouteate: {
    id: 'fuyouteate',
    title: '児童扶養手当を申請する',
    summary: 'ひとり親家庭の生活を支える手当です。医療費助成や各種割引など、多くの制度の入口になります。',
    why: '認定されると、医療費助成・水道料金の減免・JR定期の割引などが使えるようになります。早く申請するほど早く支給が始まります。',
    amount: '子1人：月48,050円（全部支給）〜11,340円（一部支給）。2人目以降は1人につき11,350円〜5,680円加算',
    docs: ['あなたと子どもの戸籍謄本（1か月以内に発行されたもの）', 'あなた名義の普通預金通帳', 'マイナンバーがわかるもの', '本人確認書類'],
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/teate_josei/jido_teate/index.html',
    caution: '戸籍謄本は離婚の記載が反映されてから取得します。原則、本人が窓口で手続きします。',
  },
  iryohi: {
    id: 'iryohi',
    title: 'ひとり親家庭等医療費助成を申請する',
    summary: '親と子の保険診療の自己負担分が助成されます。',
    why: '認定日は申請を受け付けた日で決まります。児童扶養手当と同時に申請すると、書類の一部が不要になります。',
    docs: ['申請書・同意書（窓口）', '健康保険の資格確認書等の写し', '戸籍謄本', 'マイナンバー・本人確認書類'],
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/kenko/1026630/1007567/1007578.html',
    caution: '審査中に受診した分は領収書を保管しておくと、あとで請求できます。',
  },
  bengoshi: {
    id: 'bengoshi',
    title: '弁護士の養育費相談を予約する',
    summary: '養育費・親権・面会交流・財産分与などを弁護士に相談できます（1回40分、1人1回）。離婚前から使えます。',
    why: '各区で月1回の午後だけ。予約枠が少ないので先に押さえておくのがおすすめです。',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1013885.html',
    caution: '緑区は第3火曜、南区は第3水曜、中央区は第3木曜の13:30〜15:50（変更の場合あり）。',
  },
  helper: {
    id: 'helper',
    title: '家事ヘルパー（日常生活支援）を登録する',
    summary: '食事の準備・掃除・買い物・洗濯をヘルパーが手伝います。1回2時間、年度内3回まで。',
    why: 'ひとり親になって間もない時期が対象です。年度の予算に達すると受付が止まります。',
    amount: '市民税非課税世帯は無料、それ以外は1回300円',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1018469.html',
    caution: '電子申請・窓口・郵送で登録できます。離婚調停中で別居している場合も対象です。',
  },
  shugaku: {
    id: 'shugaku',
    title: '就学奨励金（就学援助）を相談する',
    summary: '小中学生の学用品費・給食費・修学旅行費などを援助します。',
    why: '児童扶養手当を受けていれば所得以外の基準で対象になります。離婚直後で所得基準に合わなくても学務課に相談できます。',
    where: 'gakumu',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1006895/1006903.html',
  },
  hoikuen: {
    id: 'hoikuen',
    title: '認可保育所に申し込む',
    summary: 'ひとり親世帯は選考で加点があり、保育料の軽減もあります。',
    why: '年度の途中の入園は、利用開始したい月の前月10日が締切です。',
    where: 'hoiku',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/hoikuen/1006704.html',
    caution: '4月入園の1次申込は10〜11月です。加点の詳細は市の審査基準で確認してください。',
  },
  koseishosho: {
    id: 'koseishosho',
    title: '公正証書などの作成費用の補助を申請する',
    summary: '養育費の取り決めを公正証書や調停調書にした費用（公証人手数料・弁護士費用など）を補助します。',
    why: '作成日の翌日から1年以内に申請。領収書が必要なので捨てないでください。',
    amount: '上限5万円',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1023618.html',
    caution: '申請前に電話予約が必要です。',
  },
  kyoseishikko: {
    id: 'kyoseishikko',
    title: '未払い養育費の強制執行費用の補助',
    summary: '未払いの養育費を強制執行で回収する費用（弁護士費用・印紙代など）を補助します。',
    why: '裁判所が申立を受理した翌日から1年以内に申請。まずは弁護士相談で進め方を確認しましょう。',
    amount: '上限10万円',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1035059.html',
  },
  hosho: {
    id: 'hosho',
    title: '養育費保証の保証料の補助',
    summary: '保証会社と1年以上の養育費保証契約を結ぶと、保証料が補助されます。払われなくなっても保証会社が立て替えます。',
    why: '契約日の翌日から1年以内に申請します。',
    amount: '上限10万円',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1023619.html',
  },
  suido: {
    id: 'suido',
    title: '水道料金の減免を申請する',
    summary: '児童扶養手当を受けている世帯は、水道の基本料金などが減免されます。',
    why: '申請した翌月以降の分から適用。知らないと毎月損をします。',
    amount: '基本料金（口径25mm以下）と月8㎥までの従量料金、その消費税相当額',
    docs: ['資格を証明できるもの', '水道のお客様番号がわかるもの（使用量のお知らせ等）'],
    where: 'water',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/fukushi/1026641/shogai/kokyo_waribiki/1006467.html',
    caution: '郵送・電子申請もできます。転居したら再申請が必要です。',
  },
  jr: {
    id: 'jr',
    title: 'JR通勤定期の3割引',
    summary: '児童扶養手当を受けている人と同じ世帯の家族は、JRの通勤定期が3割引になります。',
    why: '市で証明書を2種類発行してもらい、JRの窓口で提示します。',
    docs: ['児童扶養手当証書', '本人の写真（4×3cm）', '印鑑'],
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1017784.html',
  },
  shisetsu: {
    id: 'shisetsu',
    title: '市の施設の無料利用',
    summary: 'アクアリウムさがみはら・市立博物館・市民ギャラリー・麻溝公園ふれあい動物広場が無料になります（所得制限なし）。',
    why: '医療証などを受付で見せるだけです。',
    where: 'facility',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1023793.html',
    caution: '市のページの最終更新が2021年のため、利用前に施設へ確認してください。',
  },
  kunren: {
    id: 'kunren',
    title: '資格取得の給付金（教育訓練・高等職業訓練）',
    summary: '看護師・介護福祉士・保育士などの資格取得中に月7万500円〜10万円、講座受講料の60%（上限20万円）などが支給されます。',
    why: '受講を始める2〜3か月前に事前相談（予約制）が必須です。始めてからでは対象になりません。高等職業訓練の給付金は申請した月の分からしか出ません。',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1018467.html',
  },
  jutaku: {
    id: 'jutaku',
    title: '住宅支援資金貸付（家賃）',
    summary: '就職や転職に向けて動くひとり親に、家賃の実費を無利子で貸し付けます。1年以内に就職し1年続ければ返済が全額免除されます。',
    why: '自立支援計画を先に作る必要があります。',
    amount: '月上限4万円、原則12か月',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1028099.html',
  },
  kojo: {
    id: 'kojo',
    title: '年末調整で「ひとり親控除」を申告する',
    summary: '所得税35万円・住民税30万円の控除があります（合計所得500万円以下）。',
    why: '勤務先の年末調整で申告します。自営業の人は確定申告で。2027年分からは所得税38万円に引き上げられます。',
    where: 'tax',
    url: 'https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/08taikou_01.htm',
  },
  gakushu: {
    id: 'gakushu',
    title: '中学生の家庭教師派遣（学習支援）',
    summary: 'ひとり親家庭の中学生に、無料で家庭教師を派遣します。',
    why: '毎年春に募集し、定員で締め切ります。今年度の受付は終了しているので、来年度の募集を逃さないようにしましょう。',
    where: 'kyufu',
    url: 'https://www.city.sagamihara.kanagawa.jp/kosodate/1026602/kosodate/1026606/1017783/1014325.html',
  },
  soudan: {
    id: 'soudan',
    title: 'ひとり親家庭相談（窓口）',
    summary: 'こども家庭相談員に、生活・お金・仕事のことを何でも相談できます。この一覧にない制度も案内してもらえます。',
    why: '平日 9:00〜12:00／13:00〜17:00。',
    where: 'center',
    url: 'https://www.city.sagamihara.kanagawa.jp/kurashi/sodan/1006027.html',
  },
  line: {
    id: 'line',
    title: 'かながわひとり親家庭相談LINE',
    summary: '仕事・お金・子育て・離婚の悩みをLINEで相談できます。匿名でもOK。',
    why: '平日の昼に窓口へ行けない人向け。火・木・土の14時〜21時。',
    where: 'line',
    url: 'https://www.pref.kanagawa.jp/docs/he8/hitorioyakatei/kanagawahitorioyakateisoudannline.html',
  },
};

export const WATER_OFFICES: Record<Ward, Contact> = {
  chuo: { name: '相模原水道営業所', tel: '042-755-1132', address: '中央区光が丘2-18-56', hours: '平日' },
  minami: { name: '相模原南水道営業所', tel: '042-745-1111', address: '南区相模大野6-3-1', hours: '平日' },
  midori: { name: '津久井水道営業所', tel: '042-784-4822', address: '緑区中野252-1（緑区の一部は市営水道）', hours: '平日' },
};

// 児童扶養手当の所得制限（収入の目安・万円）。扶養親族等の数ごと。相模原市ページ（令和8年4月〜）より。
export const FUYOU_FULL_INCOME = [142, 190, 244, 298];
export const FUYOU_PARTIAL_INCOME = [334, 385, 432, 480];
// 住民税非課税（ひとり親・前年合計所得135万円以下）を給与年収に直した市の例示：2,043,999円
export const NON_TAX_SALARY = 204;
