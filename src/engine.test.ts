import { describe, expect, it } from 'vitest';
import { buildResult, estimateFuyou, EMPTY_ANSWERS, type Answers } from './engine';
import { ITEMS } from './data';

const base = (over: Partial<Answers>): Answers => ({ ...EMPTY_ANSWERS, ward: 'chuo', ...over });
const ids = (a: Answers, timing?: string) =>
  buildResult(a).items.filter((i) => !timing || i.timing === timing).map((i) => i.id);

describe('estimateFuyou', () => {
  it('子1人・年収180万は全部支給', () => {
    expect(estimateFuyou(base({ status: 'divorced', children: ['elementary'], income: 180 }))).toBe('full');
  });
  it('子1人・年収300万は一部支給', () => {
    expect(estimateFuyou(base({ status: 'divorced', children: ['elementary'], income: 300 }))).toBe('partial');
  });
  it('子2人・年収430万は一部支給（境目432万）', () => {
    expect(estimateFuyou(base({ status: 'divorced', children: ['junior', 'high'], income: 430 }))).toBe('partial');
  });
  it('子1人・年収500万は対象外の見込み', () => {
    expect(estimateFuyou(base({ status: 'divorced', children: ['preschool'], income: 500 }))).toBe('unlikely');
  });
  it('離婚前は notYet', () => {
    expect(estimateFuyou(base({ status: 'considering', children: ['preschool'], income: 100 }))).toBe('notYet');
  });
  it('年収不明は unknown', () => {
    expect(estimateFuyou(base({ status: 'divorced', children: ['preschool'], income: null }))).toBe('unknown');
  });
});

describe('buildResult', () => {
  it('扶養だった人は国保と年金が今週', () => {
    const r = ids(base({ status: 'divorced', children: ['preschool'], insurance: 'dependent', income: 150 }), 'week');
    expect(r).toEqual(expect.arrayContaining(['kokuho', 'nenkin', 'fuyouteate', 'iryohi']));
  });
  it('自分の保険がある人には国保を出さない', () => {
    expect(ids(base({ status: 'divorced', children: ['preschool'], insurance: 'own', income: 150 }))).not.toContain('kokuho');
  });
  it('児童手当の受給者が元配偶者なら切替を出す', () => {
    expect(ids(base({ status: 'divorced', children: ['high'], recipient: 'ex' }), 'week')).toContain('jidoteate');
  });
  it('離婚前は弁護士相談を出し、扶養手当は出さない', () => {
    const r = ids(base({ status: 'considering', children: ['elementary'], income: 150 }));
    expect(r).toContain('bengoshi');
    expect(r).not.toContain('fuyouteate');
  });
  it('高収入なら扶養手当・水道減免を出さない', () => {
    const r = ids(base({ status: 'divorced', children: ['elementary'], income: 600 }));
    expect(r).not.toContain('fuyouteate');
    expect(r).not.toContain('suido');
  });
  it('養育費未払いは強制執行補助と弁護士相談', () => {
    const r = ids(base({ status: 'divorced', children: ['elementary'], support: 'unpaid', income: 200 }));
    expect(r).toEqual(expect.arrayContaining(['kyoseishikko', 'bengoshi']));
  });
  it('資格希望なら訓練給付', () => {
    expect(ids(base({ status: 'divorced', children: ['preschool'], wantsQualification: true, income: 150 }))).toContain('kunren');
  });
  it('相談窓口は常に出る', () => {
    expect(ids(base({}))).toEqual(expect.arrayContaining(['soudan', 'line']));
  });
  it('すべてのIDがデータに存在する', () => {
    const r = buildResult(
      base({
        status: 'divorced', children: ['preschool', 'elementary', 'junior'], insurance: 'unknown', recipient: 'unknown',
        work: 'parttime', wantsQualification: true, income: 150, support: 'formal', housing: 'rent',
      }),
    );
    for (const i of r.items) expect(ITEMS[i.id]).toBeDefined();
    expect(new Set(r.items.map((i) => i.id)).size).toBe(r.items.length);
  });
});
