/**
 * Pure logic for the Math Speed Quiz game. No React, no DOM — safe for Jest.
 *
 * `rng` is injected (returns a float in [0, 1)) so tests can be deterministic.
 */

export type MathDifficulty = "easy" | "medium" | "hard";
export type MathOperator = "+" | "-" | "×" | "÷";

export interface MathQuestion {
  left: number;
  right: number;
  operator: MathOperator;
  answer: number;
}

export type Rng = () => number;

const OPERATORS_BY_DIFFICULTY: Record<MathDifficulty, MathOperator[]> = {
  easy: ["+", "-"],
  medium: ["+", "-", "×"],
  hard: ["+", "-", "×", "÷"],
};

const RANGE_BY_DIFFICULTY: Record<MathDifficulty, { max: number }> = {
  easy: { max: 20 },
  medium: { max: 12 },
  hard: { max: 25 },
};

function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/**
 * Build one question. Subtraction never yields a negative answer and
 * division is always exact (the dividend is built as divisor × quotient).
 */
export function generateQuestion(
  difficulty: MathDifficulty,
  rng: Rng = Math.random,
): MathQuestion {
  const ops = OPERATORS_BY_DIFFICULTY[difficulty];
  const operator = ops[randInt(rng, 0, ops.length - 1)];
  const { max } = RANGE_BY_DIFFICULTY[difficulty];

  switch (operator) {
    case "+": {
      const left = randInt(rng, 1, max);
      const right = randInt(rng, 1, max);
      return { left, right, operator, answer: left + right };
    }
    case "-": {
      const a = randInt(rng, 1, max);
      const b = randInt(rng, 1, max);
      const left = Math.max(a, b);
      const right = Math.min(a, b);
      return { left, right, operator, answer: left - right };
    }
    case "×": {
      const left = randInt(rng, 2, max);
      const right = randInt(rng, 2, max);
      return { left, right, operator, answer: left * right };
    }
    case "÷": {
      const divisor = randInt(rng, 2, Math.min(max, 12));
      const quotient = randInt(rng, 2, Math.min(max, 12));
      return {
        left: divisor * quotient,
        right: divisor,
        operator,
        answer: quotient,
      };
    }
  }
}

/** Parse a user-entered answer. Returns null when it is not an integer. */
export function parseAnswer(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
}

export function isCorrect(question: MathQuestion, input: string): boolean {
  const value = parseAnswer(input);
  return value !== null && value === question.answer;
}

/** Points per correct answer, with a streak bonus of +1 per 3 in a row. */
export function pointsForStreak(streakAfterAnswer: number): number {
  return 1 + Math.floor(streakAfterAnswer / 3);
}

export const ROUND_SECONDS = 60;
