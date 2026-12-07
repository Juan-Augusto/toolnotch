"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AppButton } from "@/components/ui";
import {
  ROUND_SECONDS,
  generateQuestion,
  isCorrect,
  pointsForStreak,
  type MathDifficulty,
  type MathQuestion,
} from "@/lib/games/mathSpeedQuiz";

type Phase = "idle" | "playing" | "finished";

const DIFFICULTIES: MathDifficulty[] = ["easy", "medium", "hard"];

export default function AppMathSpeedQuiz() {
  const t = useTranslations("games.mathSpeedQuiz");
  const [phase, setPhase] = useState<Phase>("idle");
  const [difficulty, setDifficulty] = useState<MathDifficulty>("easy");
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const secondsRef = useRef(ROUND_SECONDS);

  const nextQuestion = useCallback(() => {
    setQuestion(generateQuestion(difficulty));
    setInput("");
    inputRef.current?.focus();
  }, [difficulty]);

  const start = () => {
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setAnswered(0);
    setCorrectCount(0);
    secondsRef.current = ROUND_SECONDS;
    setSecondsLeft(ROUND_SECONDS);
    setFeedback(null);
    setPhase("playing");
    setQuestion(generateQuestion(difficulty));
    setInput("");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    inputRef.current?.focus();
    const id = window.setInterval(() => {
      const next = secondsRef.current - 1;
      secondsRef.current = next;
      setSecondsLeft(next);
      if (next <= 0) {
        window.clearInterval(id);
        setPhase("finished");
        setQuestion(null);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== "playing" || !question || input.trim() === "") return;

    setAnswered((n) => n + 1);
    if (isCorrect(question, input)) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setScore((s) => s + pointsForStreak(nextStreak));
      setCorrectCount((c) => c + 1);
      setFeedback("correct");
    } else {
      setStreak(0);
      setFeedback("wrong");
    }
    nextQuestion();
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(Math.max(secondsLeft, 0) % 60).padStart(2, "0");
  const accuracy =
    answered > 0 ? Math.round((correctCount / answered) * 100) : 0;

  return (
    <section
      aria-label={t("title")}
      className="w-full border border-border bg-tertiary/20 p-4 sm:p-6 rounded-[2px]"
    >
      {phase === "idle" && (
        <div className="flex flex-col gap-5">
          <fieldset>
            <legend className="text-xs font-semibold uppercase text-label mb-2">
              {t("difficultyLabel")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={difficulty === d}
                  onClick={() => setDifficulty(d)}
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
          </fieldset>
          <p className="text-sm text-label">{t("howToPlay")}</p>
          <div>
            <AppButton color="primary" onClick={start}>
              {t("start")}
            </AppButton>
          </div>
        </div>
      )}

      {phase === "playing" && question && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-mono">
            <span aria-live="polite">
              {t("timeLeft")}: {minutes}:{seconds}
            </span>
            <span>
              {t("score")}: {score}
            </span>
            <span>
              {t("streak")}: {streak}
            </span>
          </div>

          <div
            className="text-center text-4xl sm:text-5xl font-bold font-mono text-foreground"
            aria-label={t("questionLabel")}
          >
            {question.left} {question.operator} {question.right} = ?
          </div>

          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={t("answerLabel")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-background border border-border px-4 py-3 text-lg font-mono text-foreground rounded-[2px] focus:outline-none focus:border-secondary"
            />
            <AppButton type="submit" color="secondary" disabled={input.trim() === ""}>
              {t("submit")}
            </AppButton>
          </form>

          <p
            role="status"
            className={`min-h-[1.25rem] text-sm ${
              feedback === "correct" ? "text-secondary" : feedback === "wrong" ? "text-danger" : "text-label"
            }`}
          >
            {feedback === "correct" && t("correct")}
            {feedback === "wrong" && t("wrong")}
          </p>
        </div>
      )}

      {phase === "finished" && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-bold text-foreground">{t("timeUp")}</h3>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <dt className="text-label">{t("score")}</dt>
              <dd className="font-mono text-2xl font-bold">{score}</dd>
            </div>
            <div>
              <dt className="text-label">{t("correctLabel")}</dt>
              <dd className="font-mono text-2xl font-bold">
                {correctCount}/{answered}
              </dd>
            </div>
            <div>
              <dt className="text-label">{t("accuracy")}</dt>
              <dd className="font-mono text-2xl font-bold">{accuracy}%</dd>
            </div>
            <div>
              <dt className="text-label">{t("bestStreak")}</dt>
              <dd className="font-mono text-2xl font-bold">{bestStreak}</dd>
            </div>
          </dl>
          <div>
            <AppButton color="primary" onClick={start}>
              {t("playAgain")}
            </AppButton>
          </div>
        </div>
      )}
    </section>
  );
}
