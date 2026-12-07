"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2, RotateCcw } from "lucide-react";
import {
  calculateGpa,
  calculateCumulative,
  getGpaCategory,
  type GradeScale,
  type CourseEntry,
} from "@/lib/gpaMath";
import { SCALE_MAX, defaultScale } from "@/lib/gpaStanding";
import { AppButton, AppInput, AppSelect } from "@/components/ui";
import AppGpaSemesterResult from "./AppGpaSemesterResult";
import AppGpaCumulativeResult from "./AppGpaCumulativeResult";

interface Props {
  mode: "semester" | "cumulative";
  locale: string;
}

export default function AppGpaCalculator({ mode, locale }: Props) {
  const t = useTranslations("gpaCalculator");

  const [scale, setScale] = useState<GradeScale>(() => defaultScale(locale));

  const [courses, setCourses] = useState<(CourseEntry & { id: number })[]>([
    { id: 1, grade: 0, credits: 1 },
  ]);
  const [nextId, setNextId] = useState(2);

  const [currentGpa, setCurrentGpa] = useState("");
  const [currentCredits, setCurrentCredits] = useState("");
  const [newGpa, setNewGpa] = useState("");
  const [newCredits, setNewCredits] = useState("");

  function handleScaleChange(next: GradeScale) {
    setScale(next);
    setCourses([{ id: 1, grade: 0, credits: 1 }]);
    setNextId(2);
  }

  function addCourse() {
    if (courses.length >= 20) return;
    setCourses((prev) => [...prev, { id: nextId, grade: 0, credits: 1 }]);
    setNextId((n) => n + 1);
  }

  function removeCourse(id: number) {
    if (courses.length <= 1) return;
    setCourses((prev) => prev.filter((c) => c.id !== id));
  }

  function updateCourse(id: number, field: "grade" | "credits", raw: string) {
    const value = parseFloat(raw);
    setCourses((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, [field]: isNaN(value) ? 0 : value } : c,
      ),
    );
  }

  function resetCalculator() {
    if (mode === "semester") {
      setCourses([{ id: 1, grade: 0, credits: 1 }]);
      setNextId(2);
    } else {
      setCurrentGpa("");
      setCurrentCredits("");
      setNewGpa("");
      setNewCredits("");
    }
  }

  const semesterResult = calculateGpa(courses, scale);
  const semesterCategory =
    semesterResult.totalCredits > 0
      ? getGpaCategory(semesterResult.gpa, scale)
      : null;

  const cGpa = parseFloat(currentGpa);
  const cCred = parseFloat(currentCredits);
  const nGpa = parseFloat(newGpa);
  const nCred = parseFloat(newCredits);
  const cumulativeReady =
    !isNaN(cGpa) &&
    !isNaN(cCred) &&
    !isNaN(nGpa) &&
    !isNaN(nCred) &&
    cCred >= 0 &&
    nCred >= 0;
  const cumulativeGpa = cumulativeReady
    ? calculateCumulative(cGpa, cCred, nGpa, nCred)
    : null;
  const cumulativeCategory =
    cumulativeGpa !== null ? getGpaCategory(cumulativeGpa, scale) : null;
  const delta =
    cumulativeGpa !== null && !isNaN(cGpa) ? cumulativeGpa - cGpa : 0;

  const maxGrade = SCALE_MAX[scale];

  const scaleOptions = [
    { value: "us4", label: t("scaleUs4") },
    { value: "pt20", label: t("scalePt20") },
    { value: "es10", label: t("scaleEs10") },
  ];

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/70">
        <div className="w-full sm:w-72">
          <AppSelect
            id="gpa-scale-select"
            label={t("gradeScale")}
            options={scaleOptions}
            value={scale}
            onChange={(val) => handleScaleChange(val as GradeScale)}
            className="font-mono text-xs sm:text-sm"
          />
        </div>

        <AppButton
          color="tertiary"
          small
          onClick={resetCalculator}
          className="self-end sm:self-auto text-xs font-mono"
          icon={<RotateCcw className="w-3.5 h-3.5" />}
          iconPosition="left"
        >
          {locale === "pt" ? "Limpar" : locale === "es" ? "Limpiar" : "Reset"}
        </AppButton>
      </div>

      {mode === "semester" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 sm:gap-3 px-2 text-xs font-mono font-semibold uppercase text-label tracking-wider select-none">
            <span className="w-7 text-center shrink-0">#</span>
            <label htmlFor={`course-grade-${courses[0]?.id ?? 1}`} className="flex-1 cursor-default">
              {t("grade")}
            </label>
            <label htmlFor={`course-credits-${courses[0]?.id ?? 1}`} className="w-28 sm:w-36 cursor-default">
              {t("credits")}
            </label>
            <span className="w-8 shrink-0" />
          </div>

          <div className="space-y-2.5">
            {courses.map((course, idx) => (
              <div
                key={course.id}
                className="flex items-center gap-2 sm:gap-3 p-2 bg-tertiary border border-border rounded-[2px]"
              >
                <span className="text-xs font-mono font-semibold text-label w-7 text-center shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>

                <div className="flex-1">
                  <AppInput
                    id={`course-grade-${course.id}`}
                    type="number"
                    min="0"
                    max={String(maxGrade)}
                    step={scale === "us4" ? "0.01" : "0.5"}
                    value={course.grade === 0 ? "" : String(course.grade)}
                    onChange={(e) => updateCourse(course.id, "grade", e.target.value)}
                    placeholder={`${t("grade")} (0–${maxGrade})`}
                    aria-label={t("grade")}
                    className="font-mono text-xs sm:text-sm h-10"
                  />
                </div>

                <div className="w-28 sm:w-36">
                  <AppInput
                    id={`course-credits-${course.id}`}
                    type="number"
                    min="1"
                    max="30"
                    step="1"
                    value={course.credits === 0 ? "" : String(course.credits)}
                    onChange={(e) => updateCourse(course.id, "credits", e.target.value)}
                    placeholder={t("credits")}
                    aria-label={t("credits")}
                    className="font-mono text-xs sm:text-sm h-10"
                  />
                </div>

                {courses.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeCourse(course.id)}
                    aria-label={t("removeCourse")}
                    title={t("removeCourse")}
                    className="p-2 text-label hover:text-red-500 rounded-[2px] transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="w-8 shrink-0" />
                )}
              </div>
            ))}
          </div>

          {courses.length < 20 && (
            <div className="pt-1">
              <AppButton
                type="button"
                color="primary"
                small
                onClick={addCourse}
                className="w-full sm:w-auto font-mono text-xs font-semibold"
                icon={<Plus className="w-3.5 h-3.5" />}
                iconPosition="left"
              >
                {t("addCourse")}
              </AppButton>
            </div>
          )}

          {semesterResult.totalCredits > 0 && courses.some((c) => c.grade > 0) && (
            <AppGpaSemesterResult
              gpa={semesterResult.gpa}
              totalCredits={semesterResult.totalCredits}
              category={semesterCategory}
              scale={scale}
              maxGrade={maxGrade}
              locale={locale}
            />
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <AppInput
              id="current-gpa"
              label={t("currentGpa")}
              type="number"
              min="0"
              max={String(maxGrade)}
              step="0.01"
              value={currentGpa}
              onChange={(e) => setCurrentGpa(e.target.value)}
              placeholder={`0–${maxGrade}`}
              className="font-mono text-xs sm:text-sm h-11"
            />

            <AppInput
              id="completed-credits"
              label={t("completedCredits")}
              type="number"
              min="0"
              step="1"
              value={currentCredits}
              onChange={(e) => setCurrentCredits(e.target.value)}
              placeholder="0"
              className="font-mono text-xs sm:text-sm h-11"
            />

            <AppInput
              id="new-semester-gpa"
              label={t("newSemesterGpa")}
              type="number"
              min="0"
              max={String(maxGrade)}
              step="0.01"
              value={newGpa}
              onChange={(e) => setNewGpa(e.target.value)}
              placeholder={`0–${maxGrade}`}
              className="font-mono text-xs sm:text-sm h-11"
            />

            <AppInput
              id="new-semester-credits"
              label={t("newSemesterCredits")}
              type="number"
              min="0"
              step="1"
              value={newCredits}
              onChange={(e) => setNewCredits(e.target.value)}
              placeholder="0"
              className="font-mono text-xs sm:text-sm h-11"
            />
          </div>

          {cumulativeGpa !== null && (
            <AppGpaCumulativeResult
              cGpa={cGpa}
              cCred={cCred}
              nGpa={nGpa}
              nCred={nCred}
              cumulativeGpa={cumulativeGpa}
              cumulativeCategory={cumulativeCategory}
              delta={delta}
              maxGrade={maxGrade}
              locale={locale}
            />
          )}
        </div>
      )}
    </div>
  );
}
