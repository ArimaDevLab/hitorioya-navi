import { useEffect, useMemo, useState } from 'react';
import {
  CENTERS,
  DATA_AS_OF,
  ITEMS,
  OTHER_CONTACTS,
  TIMING_META,
  WARD_LABEL,
  WATER_OFFICES,
  type Contact,
  type Item,
  type Timing,
  type Ward,
} from './data';
import {
  buildResult,
  EMPTY_ANSWERS,
  type Answers,
  type ChildAge,
  type FuyouEstimate,
} from './engine';

type StepId = 'ward' | 'status' | 'children' | 'insurance' | 'recipient' | 'work' | 'income' | 'support' | 'housing';

interface Option<T> {
  value: T;
  label: string;
  hint?: string;
}

const STATUS_OPTIONS: Option<Answers['status']>[] = [
  { value: 'divorced', label: '離婚が成立した' },
  { value: 'separated', label: '別居中・調停中' },
  { value: 'considering', label: '離婚を考えている' },
  { value: 'bereaved', label: '配偶者と死別した' },
  { value: 'unmarried', label: '結婚せずに子どもを育てている' },
];

const AGE_LABEL: Record<ChildAge, string> = {
  preschool: '小学校入学前',
  elementary: '小学生',
  junior: '中学生',
  high: '高校生年代',
};

function stepsFor(a: Answers): StepId[] {
  const before = a.status === 'separated' || a.status === 'considering';
  const s: StepId[] = ['ward', 'status', 'children'];
  if (!before) s.push('insurance', 'recipient');
  s.push('work', 'income', 'support', 'housing');
  return s;
}

const STORAGE_KEY = 'hitorioya-navi:done';

function loadDone(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export default function App() {
  const [screen, setScreen] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState<Record<string, boolean>>(loadDone);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      /* 保存できない環境では何もしない */
    }
  }, [done]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen, stepIndex]);

  useEffect(() => {
    const openAll = () => document.querySelectorAll('details').forEach((d) => (d.open = true));
    window.addEventListener('beforeprint', openAll);
    return () => window.removeEventListener('beforeprint', openAll);
  }, []);

  const steps = stepsFor(answers);
  const step = steps[stepIndex];

  const update = (patch: Partial<Answers>, advance = true) => {
    const next = { ...answers, ...patch };
    setAnswers(next);
    if (advance) goNext(next);
  };

  const goNext = (next: Answers = answers) => {
    const s = stepsFor(next);
    if (stepIndex + 1 >= s.length) setScreen('result');
    else setStepIndex(stepIndex + 1);
  };

  const goBack = () => {
    if (stepIndex === 0) setScreen('intro');
    else setStepIndex(stepIndex - 1);
  };

  const restart = () => {
    setAnswers(EMPTY_ANSWERS);
    setStepIndex(0);
    setScreen('intro');
  };

  return (
    <div className="shell">
      <header className="masthead">
        <button className="brand" onClick={restart} aria-label="最初の画面へ">
          <span className="brand-mark" aria-hidden>90</span>
          <span>
            <span className="brand-title">親子の新生活 はじめの90日ナビ</span>
            <span className="brand-sub">相模原市版・試作</span>
          </span>
        </button>
      </header>

      <main>
        {screen === 'intro' && <Intro onStart={() => { setScreen('quiz'); setStepIndex(0); }} />}
        {screen === 'quiz' && (
          <Quiz
            step={step}
            index={stepIndex}
            total={steps.length}
            answers={answers}
            onAnswer={update}
            onNext={() => goNext()}
            onBack={goBack}
          />
        )}
        {screen === 'result' && (
          <ResultView
            answers={answers}
            done={done}
            onToggle={(id) => setDone((d) => ({ ...d, [id]: !d[id] }))}
            onEdit={() => { setScreen('quiz'); setStepIndex(0); }}
            onRestart={restart}
          />
        )}
      </main>

      <footer className="footer">
        <p>
          このツールは個人が作成した試作品で、相模原市の公式サービスではありません。内容は{DATA_AS_OF}時点の公式ページ等をもとにしています。
          実際に使えるか・金額・期限は、必ず窓口または公式ページで確認してください。
        </p>
        <p>入力した内容はどこにも送信・保存されません（チェックした「済み」だけがこの端末に残ります）。</p>
      </footer>
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="intro">
      <p className="eyebrow">離婚・別居・死別のあと、相模原市で暮らす親子へ</p>
      <h1>
        最初の90日に、
        <br />
        何を、いつまでに。
      </h1>
      <p className="lead">
        離婚や死別のあと、手続きと支援制度は30以上あります。9つの質問に答えると、あなたに関係するものだけを「今週」「今月」に分けて並べます。
      </p>
      <ul className="promises">
        <li><strong>約2分</strong>名前や住所は聞きません</li>
        <li><strong>送信なし</strong>答えはこの画面の中だけ</li>
        <li><strong>窓口つき</strong>あなたの区の電話番号まで</li>
      </ul>
      <button className="primary" onClick={onStart}>はじめる</button>
      <p className="small">まだ離婚していない方・考え中の方も使えます。</p>
    </section>
  );
}

interface QuizProps {
  step: StepId;
  index: number;
  total: number;
  answers: Answers;
  onAnswer: (patch: Partial<Answers>, advance?: boolean) => void;
  onNext: () => void;
  onBack: () => void;
}

function Quiz({ step, index, total, answers, onAnswer, onNext, onBack }: QuizProps) {
  return (
    <section className="quiz">
      <div className="progress" aria-label={`質問 ${index + 1} / ${total}`}>
        <div className="progress-bar" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
      <div className="quiz-top">
        <button className="ghost" onClick={onBack}>← 戻る</button>
        <span className="count">{index + 1} / {total}</span>
      </div>
      <QuestionBody step={step} answers={answers} onAnswer={onAnswer} onNext={onNext} />
    </section>
  );
}

function Choices<T>({ options, value, onPick }: { options: Option<T>[]; value: T | null; onPick: (v: T) => void }) {
  return (
    <div className="choices">
      {options.map((o) => (
        <button
          key={String(o.value)}
          className={`choice ${value === o.value ? 'selected' : ''}`}
          onClick={() => onPick(o.value)}
        >
          <span>{o.label}</span>
          {o.hint && <span className="hint">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

function QuestionBody({ step, answers, onAnswer, onNext }: Omit<QuizProps, 'index' | 'total' | 'onBack'>) {
  switch (step) {
    case 'ward':
      return (
        <>
          <h2>お住まいはどちらですか？</h2>
          <p className="q-help">相談・申請の窓口が区ごとに違います。</p>
          <Choices<Answers['ward']>
            options={[
              { value: 'midori', label: '緑区', hint: '橋本・城山・津久井・相模湖・藤野など' },
              { value: 'chuo', label: '中央区', hint: '相模原・淵野辺・上溝など' },
              { value: 'minami', label: '南区', hint: '相模大野・東林間・相武台など' },
              { value: 'outside', label: '相模原市の外' },
            ]}
            value={answers.ward}
            onPick={(v) => onAnswer({ ward: v })}
          />
        </>
      );
    case 'status':
      return (
        <>
          <h2>今の状況に近いものは？</h2>
          <Choices options={STATUS_OPTIONS} value={answers.status} onPick={(v) => onAnswer({ status: v })} />
        </>
      );
    case 'children':
      return <ChildrenQuestion answers={answers} onAnswer={onAnswer} onNext={onNext} />;
    case 'insurance':
      return (
        <>
          <h2>あなたの健康保険は？</h2>
          <p className="q-help">離婚で一番見落としやすい手続きです。</p>
          <Choices<Answers['insurance']>
            options={[
              { value: 'own', label: '自分の勤務先の保険に入っている' },
              { value: 'dependent', label: '元配偶者の扶養に入っていた', hint: '会社の保険証が元配偶者の名前だった' },
              { value: 'kokuho', label: 'もともと国民健康保険' },
              { value: 'unknown', label: 'わからない' },
            ]}
            value={answers.insurance}
            onPick={(v) => onAnswer({ insurance: v })}
          />
        </>
      );
    case 'recipient':
      return (
        <>
          <h2>児童手当は、誰の口座に振り込まれていましたか？</h2>
          <p className="q-help">中学生・高校生年代までの子どもに国から出る手当です（児童扶養手当とは別）。</p>
          <Choices<Answers['recipient']>
            options={[
              { value: 'me', label: '自分' },
              { value: 'ex', label: '元配偶者' },
              { value: 'unknown', label: 'わからない' },
            ]}
            value={answers.recipient}
            onPick={(v) => onAnswer({ recipient: v })}
          />
        </>
      );
    case 'work':
      return (
        <>
          <h2>お仕事は？</h2>
          <Choices<Answers['work']>
            options={[
              { value: 'fulltime', label: '正社員' },
              { value: 'parttime', label: 'パート・派遣・契約社員' },
              { value: 'self', label: '自営業・フリーランス' },
              { value: 'none', label: '今は働いていない・仕事を探している' },
            ]}
            value={answers.work}
            onPick={(v) => onAnswer({ work: v }, false)}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={answers.wantsQualification}
              onChange={(e) => onAnswer({ wantsQualification: e.target.checked }, false)}
            />
            <span>資格を取ったり、学び直したりしたい（看護師・介護福祉士・保育士など）</span>
          </label>
          <button className="primary" disabled={answers.work === null} onClick={() => onNext()}>次へ</button>
        </>
      );
    case 'income':
      return <IncomeQuestion answers={answers} onAnswer={onAnswer} onNext={onNext} />;
    case 'support':
      return (
        <>
          <h2>養育費の取り決めは？</h2>
          <Choices<Answers['support']>
            options={[
              { value: 'formal', label: '公正証書・調停調書などの書面がある' },
              { value: 'verbal', label: '口約束やメモだけ' },
              { value: 'none', label: 'まだ決めていない・決めていない' },
              { value: 'unpaid', label: '決めたのに払われていない' },
            ]}
            value={answers.support}
            onPick={(v) => onAnswer({ support: v })}
          />
          {answers.status === 'bereaved' && <p className="q-help">死別の場合は「決めていない」を選んでください。</p>}
        </>
      );
    case 'housing':
      return (
        <>
          <h2>お住まいの形は？</h2>
          <Choices<Answers['housing']>
            options={[
              { value: 'rent', label: '賃貸（家賃を払っている）' },
              { value: 'own', label: '持ち家' },
              { value: 'family', label: '実家・親族の家' },
            ]}
            value={answers.housing}
            onPick={(v) => onAnswer({ housing: v })}
          />
        </>
      );
  }
}

function ChildrenQuestion({ answers, onAnswer, onNext }: Omit<QuizProps, 'step' | 'index' | 'total' | 'onBack'>) {
  const kids = answers.children.length ? answers.children : (['preschool'] as ChildAge[]);
  useEffect(() => {
    if (!answers.children.length) onAnswer({ children: kids }, false);
    // 初回のみ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setCount = (n: number) => {
    const next = [...kids];
    while (next.length < n) next.push('preschool');
    next.length = n;
    onAnswer({ children: next }, false);
  };
  return (
    <>
      <h2>一緒に暮らすお子さんは？</h2>
      <div className="stepper" role="group" aria-label="人数">
        <button onClick={() => setCount(Math.max(1, kids.length - 1))} aria-label="減らす">−</button>
        <span><strong>{kids.length}</strong> 人</span>
        <button onClick={() => setCount(Math.min(6, kids.length + 1))} aria-label="増やす">＋</button>
      </div>
      <div className="kids">
        {kids.map((age, i) => (
          <div className="kid" key={i}>
            <span className="kid-label">{i + 1}人目</span>
            <div className="segmented">
              {(Object.keys(AGE_LABEL) as ChildAge[]).map((k) => (
                <button
                  key={k}
                  className={age === k ? 'on' : ''}
                  onClick={() => {
                    const next = [...kids];
                    next[i] = k;
                    onAnswer({ children: next }, false);
                  }}
                >
                  {AGE_LABEL[k]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button className="primary" onClick={() => onNext()}>次へ</button>
    </>
  );
}

function IncomeQuestion({ answers, onAnswer }: Omit<QuizProps, 'step' | 'index' | 'total' | 'onBack'>) {
  const [text, setText] = useState(answers.income !== null ? String(answers.income) : '');
  const value = text.trim() === '' ? null : Number(text);
  const valid = value !== null && Number.isFinite(value) && value >= 0 && value < 10000;
  return (
    <>
      <h2>あなたの去年の年収は、だいたいいくらですか？</h2>
      <p className="q-help">税金や保険料が引かれる前の額（給与の総支給額）。だいたいで大丈夫です。手当の対象かどうかの目安に使います。</p>
      <div className="income">
        <input
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="例：200"
          value={text}
          onChange={(e) => setText(e.target.value.replace(/[^0-9]/g, ''))}
          aria-label="年収（万円）"
        />
        <span>万円</span>
      </div>
      <button className="primary" disabled={!valid} onClick={() => onAnswer({ income: value, incomeAnswered: true }, true)}>
        次へ
      </button>
      <button className="ghost wide" onClick={() => { onAnswer({ income: null, incomeAnswered: true }, true); }}>
        わからない
      </button>
    </>
  );
}

const FUYOU_TEXT: Record<FuyouEstimate, { label: string; tone: string }> = {
  full: { label: '全部支給の可能性', tone: 'good' },
  partial: { label: '一部支給の可能性', tone: 'good' },
  borderline: { label: '所得制限の境目付近', tone: 'mid' },
  unlikely: { label: '所得制限を超える見込み', tone: 'low' },
  unknown: { label: '年収がわからないため要確認', tone: 'mid' },
  notYet: { label: '離婚成立後に対象（原則）', tone: 'mid' },
};

function resolveContacts(item: Item, ward: Ward | null): Contact[] {
  switch (item.where) {
    case 'center':
      return ward ? [CENTERS[ward]] : Object.values(CENTERS);
    case 'water':
      return ward ? [WATER_OFFICES[ward]] : Object.values(WATER_OFFICES);
    case 'tax':
      return [{ name: '勤務先（年末調整）／税務署（確定申告）', tel: '', address: '', hours: '' }];
    case 'facility':
      return [{ name: '各施設の受付', tel: '', address: '', hours: '' }];
    default:
      return [OTHER_CONTACTS[item.where]];
  }
}

function telHref(tel: string) {
  const m = tel.match(/[0-9-]{10,}/);
  return m ? `tel:${m[0].replace(/-/g, '')}` : undefined;
}

const TIMING_ORDER: Timing[] = ['week', 'month', 'within90', 'afterCert', 'beforeStudy', 'yearly', 'anytime'];

function ResultView({
  answers,
  done,
  onToggle,
  onEdit,
  onRestart,
}: {
  answers: Answers;
  done: Record<string, boolean>;
  onToggle: (id: string) => void;
  onEdit: () => void;
  onRestart: () => void;
}) {
  const result = useMemo(() => buildResult(answers), [answers]);
  const ward = answers.ward && answers.ward !== 'outside' ? answers.ward : null;
  const groups = TIMING_ORDER.map((t) => ({ timing: t, items: result.items.filter((i) => i.timing === t) })).filter(
    (g) => g.items.length,
  );
  const weekCount = result.items.filter((i) => i.timing === 'week').length;
  const fuyou = FUYOU_TEXT[result.fuyou];

  return (
    <section className="result">
      {answers.ward === 'outside' && (
        <div className="notice">
          この試作版は相模原市の制度だけを載せています。お住まいの市区町村では内容が違うので、窓口に確認してください。
        </div>
      )}
      <p className="eyebrow">あなたのリスト</p>
      <h1 className="result-title">
        {weekCount > 0 ? (
          <>今週やることは<span className="num">{weekCount}</span>つ</>
        ) : (
          <>まずは今月から</>
        )}
      </h1>
      <div className="summary">
        <div>
          <span className="k">児童扶養手当</span>
          <span className={`v tone-${fuyou.tone}`}>{fuyou.label}</span>
        </div>
        {result.nonTaxable !== null && (
          <div>
            <span className="k">住民税</span>
            <span className="v">{result.nonTaxable ? '非課税の可能性' : '課税の見込み'}</span>
          </div>
        )}
        <div>
          <span className="k">窓口</span>
          <span className="v">{ward ? CENTERS[ward].name : '各区の子育て支援センター'}</span>
        </div>
      </div>
      <p className="small">※年収からの目安です。養育費の8割が所得に加わるなど、実際の判定は窓口で行われます。</p>

      {groups.map((g) => (
        <div className={`group t-${g.timing}`} key={g.timing}>
          <div className="group-head">
            <h2>{TIMING_META[g.timing].label}</h2>
            <p>{TIMING_META[g.timing].lead}</p>
          </div>
          {g.items.map((ri) => {
            const item = ITEMS[ri.id];
            const isDone = !!done[ri.id];
            return (
              <article className={`card ${isDone ? 'is-done' : ''}`} key={ri.id}>
                <div className="card-head">
                  <label className="done-toggle" title="済みにする">
                    <input type="checkbox" checked={isDone} onChange={() => onToggle(ri.id)} />
                    <span className="box" aria-hidden />
                    <span className="sr">済み</span>
                  </label>
                  <div>
                    <h3>{item.title}</h3>
                    {ri.note && <p className="note">{ri.note}</p>}
                    <p>{item.summary}</p>
                    {item.amount && <p className="amount">{item.amount}</p>}
                  </div>
                </div>
                <details>
                  <summary>くわしく（なぜ今・持ち物・窓口）</summary>
                  <dl>
                    <dt>なぜこのタイミング？</dt>
                    <dd>{item.why}</dd>
                    {item.docs && (
                      <>
                        <dt>主な持ち物</dt>
                        <dd>
                          <ul>{item.docs.map((d) => <li key={d}>{d}</li>)}</ul>
                        </dd>
                      </>
                    )}
                    <dt>窓口</dt>
                    <dd>
                      {resolveContacts(item, ward).map((c) => (
                        <div className="contact" key={c.name}>
                          <strong>{c.name}</strong>
                          {c.tel && (
                            telHref(c.tel) ? <a href={telHref(c.tel)}>{c.tel}</a> : <span>{c.tel}</span>
                          )}
                          {c.address && <span>{c.address}</span>}
                          {c.hours && <span>{c.hours}</span>}
                        </div>
                      ))}
                    </dd>
                    {item.caution && (
                      <>
                        <dt>注意</dt>
                        <dd>{item.caution}</dd>
                      </>
                    )}
                  </dl>
                  <a className="official" href={item.url} target="_blank" rel="noreferrer">公式ページで確認する ↗</a>
                </details>
              </article>
            );
          })}
        </div>
      ))}

      <div className="actions">
        <button className="primary" onClick={() => window.print()}>印刷・PDFで保存</button>
        <button className="ghost wide" onClick={onEdit}>答えを直す</button>
        <button className="ghost wide" onClick={onRestart}>最初からやり直す</button>
      </div>
      <p className="small">お住まい：{ward ? WARD_LABEL[ward] : '—'}／子ども {answers.children.length}人</p>
    </section>
  );
}
