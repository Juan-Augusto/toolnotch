"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AppButton } from "@/components/ui";
import {
  buildDeck,
  isMatch,
  type MemoryCard,
  type MemoryDifficulty,
} from "@/lib/games/memoryMatch";

const DIFFICULTIES: MemoryDifficulty[] = ["easy", "medium", "hard"];
const FLIP_BACK_MS = 900;

export default function AppMemoryMatch() {
  const t = useTranslations("games.memoryMatch");
  const [difficulty, setDifficulty] = useState<MemoryDifficulty>("easy");
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildDeck("easy"));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const timer = useRef<number | null>(null);

  const newGame = (d: MemoryDifficulty = difficulty) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setDeck(buildDeck(d));
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
  };

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const onCardClick = (index: number) => {
    if (flipped.length >= 2) return;
    if (matched.has(index) || flipped.includes(index)) return;

    const next = [...flipped, index];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((i) => deck[i]);
      if (isMatch(a, b)) {
        setMatched((prev) => new Set([...prev, ...next]));
        setFlipped([]);
      } else {
        timer.current = window.setTimeout(() => {
          setFlipped([]);
          timer.current = null;
        }, FLIP_BACK_MS);
      }
    }
  };

  const won = matched.size === deck.length && deck.length > 0;

  return (
    <section
      aria-label={t("title")}
      className="w-full border border-border bg-tertiary/20 p-4 sm:p-6 rounded-[2px] flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("difficultyLabel")}>
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={difficulty === d}
              onClick={() => {
                setDifficulty(d);
                newGame(d);
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold uppercase rounded-[2px] border cursor-pointer ${
                difficulty === d
                  ? "border-secondary bg-secondary text-white dark:text-black"
                  : "border-border text-foreground"
              }`}
            >
              {t(`difficulty.${d}`)}
            </button>
          ))}
        </div>
        <span className="text-sm font-mono" aria-live="polite">
          {t("moves")}: {moves}
        </span>
      </div>

      <div
        className="grid grid-cols-4 gap-2 sm:gap-3"
      >
        {deck.map((card, index) => {
          const isFaceUp = flipped.includes(index) || matched.has(index);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onCardClick(index)}
              disabled={matched.has(index)}
              aria-label={isFaceUp ? card.symbol : t("hiddenCard")}
              className={`aspect-square flex items-center justify-center text-2xl sm:text-3xl font-bold rounded-[2px] border transition-colors cursor-pointer disabled:cursor-default ${
                matched.has(index)
                  ? "border-secondary bg-secondary/20 text-secondary"
                  : isFaceUp
                    ? "border-border bg-background text-foreground"
                    : "border-border bg-tertiary text-label hover:border-secondary"
              }`}
            >
              {isFaceUp ? card.symbol : "?"}
            </button>
          );
        })}
      </div>

      {won && (
        <div className="flex flex-col gap-3">
          <p role="status" className="text-sm font-semibold text-secondary">
            {t("win", { moves })}
          </p>
          <div>
            <AppButton color="primary" onClick={() => newGame()}>
              {t("playAgain")}
            </AppButton>
          </div>
        </div>
      )}

      {!won && (
        <div>
          <AppButton color="tertiary" small onClick={() => newGame()}>
            {t("newGame")}
          </AppButton>
        </div>
      )}
    </section>
  );
}
