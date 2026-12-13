import { describe, expect, it } from 'vitest'
import { check, defineModel, estimated, measured, p, pass } from '../src'

// Components that reach the target in every way the first limit can be found: a tie at the stated value broken by a ±,
// two copies with the same crossings, one over the target at no load, one that never reaches it, one switched off
const many = (calls = { n: 0 }) =>
  defineModel({
    load: p.load({ max: 100 }),
    params: {
      big: p.switch({ label: 'Big', default: false }),
      spare: p.switch({ label: 'Spare', default: true }),
    },
    scenarios: { Today: {}, Big: { big: true }, Lean: { spare: false } },
    // read once by each evaluation: what the count counts
    flows: {
      req: {
        rate: ({ load }: any) => {
          calls.n++
          return 100 * load
        },
      },
    },
    components: {
      api: { name: 'API', demand: ({ flows }: any) => flows.req, capacity: measured(1000, 'req/s'), over: 'x' },
      cache: {
        name: 'Cache',
        demand: ({ flows }: any) => flows.req,
        capacity: ({ big }: any) => estimated(big ? 3000 : 1000, 'req/s', { within: 0.3 }),
        over: 'x',
      },
      // as low as the cache at its low bound, sooner at the stated value
      lean: { name: 'Lean', demand: ({ flows }: any) => flows.req, capacity: measured(700, 'req/s'), over: 'x' },
      east: {
        name: 'East',
        demand: ({ flows }: any) => flows.req / 2,
        capacity: estimated(500, 'req/s', { within: 0.2 }),
        over: 'x',
      },
      west: {
        name: 'West',
        demand: ({ flows }: any) => flows.req / 2,
        capacity: estimated(500, 'req/s', { within: 0.2 }),
        over: 'x',
      },
      batch: {
        name: 'Batch',
        demand: ({ big }: any) => (big ? 900 : 100),
        capacity: measured(1000, 'jobs/s'),
        over: 'x',
      },
      archive: { name: 'Archive', demand: ({ flows }: any) => flows.req, capacity: measured(1e12, 'req/s'), over: 'x' },
      spare: {
        name: 'Spare',
        demand: ({ flows }: any) => flows.req * 4,
        capacity: measured(1000, 'req/s'),
        when: ({ spare }: any) => spare,
        over: 'x',
      },
    },
    stages: { api: pass('api') },
    routes: { req: ['api'] },
  } as any)

const order = (x: number | null | undefined) => (x == null ? Number.POSITIVE_INFINITY : x)

/** What every component's crossings say: the ranking, the first limit and the edges, as `evaluate` has them. */
function fromEvery(ev: ReturnType<ReturnType<typeof many>['evaluate']>) {
  const live = Object.values(ev.components).filter((c) => c.util != null)
  const edges = (k: 'targetRange' | 'fullRange') => {
    const rs = live.flatMap((c) => (c[k] ? [c[k]] : []))
    return rs.length ? { low: Math.min(...rs.map((r) => r.low)), high: Math.min(...rs.map((r) => r.high)) } : null
  }
  return {
    target: edges('targetRange'),
    full: edges('fullRange'),
    firstLimit: ev.ranked[0]?.util == null ? undefined : ev.ranked[0]?.id,
    firstFull: live.reduce<(typeof live)[number] | undefined>(
      (a, b) => (a == null || order(b.fullRange?.low) < order(a.fullRange?.low) ? b : a),
      undefined,
    )?.id,
  }
}

describe('crossings found as they are read', () => {
  it('finds the first limit and the edges without every component, as every component has them', () => {
    for (const values of [{}, { big: true }, { spare: false }, { big: true, spare: false }]) {
      // a model of its own, so nothing is found before these are read
      const ev = many().evaluate(values)
      const first = {
        target: ev.target,
        full: ev.full,
        firstLimit: ev.firstLimit?.id,
        firstFull: ev.firstFull?.id,
      }
      expect(first, JSON.stringify(values)).toEqual(fromEvery(many().evaluate(values)))
    }
  })

  it('breaks a tie the way the ranking does', () => {
    expect(many().evaluate().firstLimit?.id).toBe('spare')
    // the cache at its low bound and the lean one reach the target together: the lean one does at its stated value too
    const lean = many().evaluate({ spare: false })
    expect(lean.firstLimit?.id).toBe('lean')
    expect(lean.target?.low).toBe(lean.components.cache!.targetRange?.low)
    // the two copies run out together: the first of them
    expect(many().evaluate({ big: true, spare: false }).firstFull?.id).toBe(
      fromEvery(many().evaluate({ big: true, spare: false })).firstFull,
    )
    // the batch is over the target at no load: it is first, whatever the others do
    expect(many().evaluate({ big: true }).firstLimit?.id).toBe('batch')
    expect(many().evaluate({ big: true }).target?.low).toBe(0)
  })

  it('bisects only what the first limit needs', () => {
    const ranked = { n: 0 }
    const all = many(ranked)
    for (const v of [{}, { spare: false }]) void all.evaluate(v).ranked
    const first = { n: 0 }
    const m = many(first)
    for (const v of [{}, { spare: false }]) {
      void m.evaluate(v).target
      void m.evaluate(v).firstLimit
    }
    expect(first.n * 3).toBeLessThan(ranked.n)
    // a check reads no more than that
    const checked = { n: 0 }
    check(many(checked), [{ underTarget: 1 }, { scenario: 'Lean', notFull: 1 }])
    expect(checked.n * 2).toBeLessThan(ranked.n)
  })

  it('still fails the evaluation where a formula fails at a load its scan reaches', () => {
    const m = defineModel({
      load: p.load({ max: 100 }),
      flows: { req: { rate: ({ load }: any) => 100 * load } },
      components: {
        api: { name: 'API', demand: ({ flows }: any) => flows.req, capacity: measured(1000, 'req/s'), over: 'x' },
        late: {
          name: 'Late',
          demand: ({ flows }: any) => {
            if (flows.req > 50_000) throw new Error('loadmap: too much for the late one')
            return flows.req
          },
          capacity: measured(1e9, 'req/s'),
          over: 'x',
        },
      },
      stages: { api: pass('api') },
      routes: { req: ['api'] },
    } as any)
    expect(() => m.evaluate()).toThrow('too much for the late one')
  })
})
