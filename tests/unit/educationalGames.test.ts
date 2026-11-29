import {
  generateQuestion,
  isCorrect,
  parseAnswer,
  pointsForStreak,
  type MathDifficulty,
} from '@/lib/games/mathSpeedQuiz'
import {
  MEMORY_PAIR_COUNT,
  MEMORY_SYMBOLS,
  buildDeck,
  isMatch,
  shuffleWith,
  type MemoryDifficulty,
} from '@/lib/games/memoryMatch'

/** Deterministic LCG so generated data is reproducible in tests. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

describe('math speed quiz — generateQuestion', () => {
  const difficulties: MathDifficulty[] = ['easy', 'medium', 'hard']

  it.each(difficulties)('%s: answers always equal the operation result', (d) => {
    const rng = seeded(42)
    for (let i = 0; i < 500; i++) {
      const q = generateQuestion(d, rng)
      const expected =
        q.operator === '+'
          ? q.left + q.right
          : q.operator === '-'
            ? q.left - q.right
            : q.operator === '×'
              ? q.left * q.right
              : q.left / q.right
      expect(q.answer).toBe(expected)
    }
  })

  it.each(difficulties)('%s: subtraction never goes negative', (d) => {
    const rng = seeded(7)
    for (let i = 0; i < 500; i++) {
      const q = generateQuestion(d, rng)
      if (q.operator === '-') {
        expect(q.answer).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('division is always exact and never by zero', () => {
    const rng = seeded(99)
    for (let i = 0; i < 1000; i++) {
      const q = generateQuestion('hard', rng)
      if (q.operator === '÷') {
        expect(q.right).toBeGreaterThan(0)
        expect(Number.isInteger(q.answer)).toBe(true)
        expect(q.right * q.answer).toBe(q.left)
      }
    }
  })

  it('easy only uses + and -', () => {
    const rng = seeded(1)
    const ops = new Set<string>()
    for (let i = 0; i < 300; i++) ops.add(generateQuestion('easy', rng).operator)
    expect([...ops].sort()).toEqual(['+', '-'])
  })

  it('hard uses all four operators over enough samples', () => {
    const rng = seeded(2)
    const ops = new Set<string>()
    for (let i = 0; i < 500; i++) ops.add(generateQuestion('hard', rng).operator)
    expect(ops.size).toBe(4)
  })

  it('uses the injected rng (same seed, same question)', () => {
    expect(generateQuestion('medium', seeded(5))).toEqual(
      generateQuestion('medium', seeded(5)),
    )
  })
})

describe('math speed quiz — answer checking and scoring', () => {
  it('parseAnswer accepts integers and trims whitespace', () => {
    expect(parseAnswer(' 42 ')).toBe(42)
    expect(parseAnswer('-7')).toBe(-7)
  })

  it('parseAnswer rejects non-integers and junk', () => {
    expect(parseAnswer('')).toBeNull()
    expect(parseAnswer('3.5')).toBeNull()
    expect(parseAnswer('abc')).toBeNull()
    expect(parseAnswer('1e3')).toBeNull()
  })

  it('isCorrect compares against the question answer', () => {
    const q = { left: 6, right: 7, operator: '×' as const, answer: 42 }
    expect(isCorrect(q, '42')).toBe(true)
    expect(isCorrect(q, ' 42 ')).toBe(true)
    expect(isCorrect(q, '41')).toBe(false)
    expect(isCorrect(q, '')).toBe(false)
  })

  it('pointsForStreak gives +1 per block of 3 in a row', () => {
    expect(pointsForStreak(1)).toBe(1)
    expect(pointsForStreak(2)).toBe(1)
    expect(pointsForStreak(3)).toBe(2)
    expect(pointsForStreak(5)).toBe(2)
    expect(pointsForStreak(6)).toBe(3)
  })
})

describe('memory match — deck building', () => {
  const difficulties: MemoryDifficulty[] = ['easy', 'medium', 'hard']

  it.each(difficulties)('%s: deck has 2 cards per pair', (d) => {
    const deck = buildDeck(d, seeded(3))
    expect(deck).toHaveLength(MEMORY_PAIR_COUNT[d] * 2)
    const counts = new Map<number, number>()
    for (const c of deck) counts.set(c.pairId, (counts.get(c.pairId) ?? 0) + 1)
    expect([...counts.values()].every((n) => n === 2)).toBe(true)
  })

  it('every card has a unique slot id 0..n-1', () => {
    const deck = buildDeck('hard', seeded(4))
    expect(deck.map((c) => c.id)).toEqual(deck.map((_, i) => i))
  })

  it('each pair uses a distinct symbol from the set', () => {
    const deck = buildDeck('hard', seeded(8))
    const symbolsByPair = new Map<number, string>()
    for (const c of deck) {
      expect(MEMORY_SYMBOLS).toContain(c.symbol)
      const existing = symbolsByPair.get(c.pairId)
      if (existing) expect(existing).toBe(c.symbol)
      else symbolsByPair.set(c.pairId, c.symbol)
    }
    expect(new Set(symbolsByPair.values()).size).toBe(symbolsByPair.size)
  })

  it('isMatch: same pair, different slot', () => {
    const [a, b, c] = [
      { id: 0, pairId: 1, symbol: 'π' },
      { id: 1, pairId: 1, symbol: 'π' },
      { id: 2, pairId: 2, symbol: '√' },
    ]
    expect(isMatch(a, b)).toBe(true)
    expect(isMatch(a, a)).toBe(false)
    expect(isMatch(a, c)).toBe(false)
  })

  it('shuffleWith keeps all items and does not mutate input', () => {
    const input = [1, 2, 3, 4, 5]
    const out = shuffleWith(input, seeded(11))
    expect(input).toEqual([1, 2, 3, 4, 5])
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5])
  })
})
