import {
  FUYOU_FULL_INCOME,
  FUYOU_PARTIAL_INCOME,
  NON_TAX_SALARY,
  type Timing,
  type Ward,
} from './data';

export type Status = 'divorced' | 'separated' | 'considering' | 'bereaved' | 'unmarried';
export type ChildAge = 'preschool' | 'elementary' | 'junior' | 'high';
export type Insurance = 'own' | 'dependent' | 'kokuho' | 'unknown';
export type Recipient = 'me' | 'ex' | 'unknown';
export type Work = 'fulltime' | 'parttime' | 'self' | 'none';
export type Support = 'formal' | 'verbal' | 'none' | 'unpaid';
export type Housing = 'rent' | 'own' | 'family';

export interface Answers {
  ward: Ward | 'outside' | null;
  status: Status | null;
  children: ChildAge[];
  insurance: Insurance | null;
  recipient: Recipient | null;
  work: Work | null;
  wantsQualification: boolean;
  income: number | null; // 給与年収（万円）。null = わからない
  incomeAnswered: boolean;
  support: Support | null;
  housing: Housing | null;
}

export const EMPTY_ANSWERS: Answers = {
  ward: null,
  status: null,
  children: [],
  insurance: null,
  recipient: null,
  work: null,
  wantsQualification: false,
  income: null,
  incomeAnswered: false,
  support: null,
  housing: null,
};

export type FuyouEstimate = 'full' | 'partial' | 'borderline' | 'unlikely' | 'unknown' | 'notYet';

function threshold(list: number[], dependents: number): number {
  if (dependents < list.length) return list[dependents];
  // 4人以上は概算（1人増えるごとに直前の差分を加える）
  const last = list[list.length - 1];
  const step = list[list.length - 1] - list[list.length - 2];
  return last + step * (dependents - (list.length - 1));
}

/** 児童扶養手当の見込み（あくまで収入目安による推定） */
export function estimateFuyou(a: Answers): FuyouEstimate {
  if (a.status === 'separated' || a.status === 'considering') return 'notYet';
  const n = Math.max(a.children.length, 1);
  if (a.income === null) return 'unknown';
  const full = threshold(FUYOU_FULL_INCOME, n);
  const partial = threshold(FUYOU_PARTIAL_INCOME, n);
  if (a.income <= full) return 'full';
  if (a.income <= partial) return 'partial';
  if (a.income <= partial + 30) return 'borderline';
  return 'unlikely';
}

export function likelyNonTaxable(a: Answers): boolean | null {
  if (a.income === null) return null;
  return a.income < NON_TAX_SALARY;
}

export interface ResultItem {
  id: string;
  timing: Timing;
  note?: string;
}

export interface Result {
  fuyou: FuyouEstimate;
  nonTaxable: boolean | null;
  items: ResultItem[];
}

export function buildResult(a: Answers): Result {
  const fuyou = estimateFuyou(a);
  const nonTaxable = likelyNonTaxable(a);
  const fuyouPossible = fuyou === 'full' || fuyou === 'partial' || fuyou === 'borderline' || fuyou === 'unknown';
  const afterDivorce = a.status === 'divorced' || a.status === 'bereaved' || a.status === 'unmarried';
  const beforeDivorce = a.status === 'separated' || a.status === 'considering';
  const hasAge = (age: ChildAge) => a.children.includes(age);
  const items: ResultItem[] = [];
  const add = (id: string, timing: Timing, note?: string) => items.push({ id, timing, note });

  // 今週：離婚で生じる切り替え
  if (afterDivorce && (a.insurance === 'dependent' || a.insurance === 'unknown')) {
    const note = a.insurance === 'unknown' ? '元配偶者の扶養に入っていた場合に必要です。' : undefined;
    add('kokuho', 'week', note);
    add('nenkin', 'week', note);
  }
  if (afterDivorce && a.children.length > 0 && (a.recipient === 'ex' || a.recipient === 'unknown')) {
    add('jidoteate', 'week', a.recipient === 'unknown' ? '受け取りが元配偶者のままなら必要です。' : undefined);
  }
  if (afterDivorce && fuyouPossible) {
    const note =
      fuyou === 'full'
        ? '入力した年収だと「全部支給」の可能性があります。'
        : fuyou === 'partial'
          ? '入力した年収だと「一部支給」の可能性があります。'
          : fuyou === 'borderline'
            ? '所得制限の境目付近です。控除や養育費の扱いで変わるので、窓口で確認を。'
            : '年収がわからない場合も、まずは窓口で確認を。';
    add('fuyouteate', 'week', note);
    add('iryohi', 'week');
  }

  // 今月
  if (beforeDivorce || a.support === 'verbal' || a.support === 'none' || a.support === 'unpaid') {
    add('bengoshi', 'month', beforeDivorce ? '離婚前から使えます。取り決めは書面（公正証書など）にしておくのが大切です。' : undefined);
  }
  if ((afterDivorce || a.status === 'separated') && fuyou !== 'unlikely') {
    add('helper', 'month', nonTaxable ? '住民税非課税なら無料です。' : undefined);
  }
  if (hasAge('elementary') || hasAge('junior')) add('shugaku', 'month');
  if (hasAge('preschool') && a.work !== null) add('hoikuen', 'month');
  if (a.support === 'formal') add('koseishosho', 'month', '公正証書などを作った費用の領収書があれば対象です。');
  if (a.support === 'unpaid') add('kyoseishikko', 'month', '取り決めが公正証書・調停調書などになっている場合に使えます。');

  // 90日以内
  if (a.support === 'formal' && fuyou !== 'unlikely') add('hosho', 'within90');

  // 手当証書が届いたら
  if (afterDivorce && fuyouPossible) {
    add('suido', 'afterCert');
    if (a.work === 'fulltime' || a.work === 'parttime') add('jr', 'afterCert', 'JRで通勤している場合。');
  }
  if (afterDivorce && a.children.length > 0) add('shisetsu', 'afterCert', '所得制限はありません。');

  // 資格・就職
  if (a.wantsQualification) add('kunren', 'beforeStudy');
  if (a.housing === 'rent' && afterDivorce && fuyouPossible && (a.wantsQualification || a.work === 'none' || a.work === 'parttime')) {
    add('jutaku', 'beforeStudy');
  }

  // 毎年
  if (afterDivorce && (a.work === 'fulltime' || a.work === 'parttime' || a.work === 'self')) add('kojo', 'yearly');
  if (hasAge('junior') || hasAge('elementary')) {
    add('gakushu', 'yearly', hasAge('junior') ? undefined : '子どもが中学生になったら対象です。');
  }

  // いつでも
  add('soudan', 'anytime');
  add('line', 'anytime');

  return { fuyou, nonTaxable, items };
}
