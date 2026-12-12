/**
 * Pure logic for the Memory Match game. No React, no DOM — safe for Jest.
 *
 * Cards show math/science glyphs so the game reinforces notation recognition.
 */

export type MemoryDifficulty = "easy" | "medium" | "hard";

export interface MemoryCard {
  /** Unique id for the card slot (index after shuffle). */
  id: number;
  /** Cards sharing a pairId match each other. */
  pairId: number;
  symbol: string;
}

export type Rng = () => number;

export const MEMORY_PAIR_COUNT: Record<MemoryDifficulty, number> = {
  easy: 4,
  medium: 6,
  hard: 8,
};

export const MEMORY_SYMBOLS = [
  "π", "√", "∑", "Δ", "Ω", "∞", "θ", "λ", "μ", "σ", "φ", "∫", "≈", "∂", "ε", "ψ",
];

export function shuffleWith<T>(items: T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Build a shuffled deck of `pairCount` pairs. Symbols are picked without
 * repetition; `pairCount` is clamped to the available symbol set.
 */
export function buildDeck(
  difficulty: MemoryDifficulty,
  rng: Rng = Math.random,
): MemoryCard[] {
  const pairCount = Math.min(MEMORY_PAIR_COUNT[difficulty], MEMORY_SYMBOLS.length);
  const symbols = shuffleWith(MEMORY_SYMBOLS, rng).slice(0, pairCount);
  const raw = symbols.flatMap((symbol, pairId) => [
    { pairId, symbol },
    { pairId, symbol },
  ]);
  return shuffleWith(raw, rng).map((card, id) => ({ id, ...card }));
}

/** Two cards match when they share a pairId and are not the same slot. */
export function isMatch(a: MemoryCard, b: MemoryCard): boolean {
  return a.id !== b.id && a.pairId === b.pairId;
}
