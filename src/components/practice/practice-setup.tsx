"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { PRACTICE_COUNTS, practiceHref, type PracticeExam, type PracticeMode } from "@/lib/public/practice";

export type SetupSubject = { key: string; label: string; free: number };

// Choose a block and start it. Everything is in the URL, so a block can also be linked to directly.
export function PracticeSetup({
  exams,
  subjects,
  pool,
  defaultExam = "step1",
}: {
  /** One exam fixes the choice (exam-specific pages); two shows a toggle. */
  exams: PracticeExam[];
  subjects: Record<PracticeExam, SetupSubject[]>;
  /** Free questions available per exam. */
  pool: Record<PracticeExam, number>;
  defaultExam?: PracticeExam;
}) {
  const router = useRouter();
  const id = useId();
  const [exam, setExam] = useState<PracticeExam>(exams.includes(defaultExam) ? defaultExam : exams[0]);
  const [subject, setSubject] = useState("");
  const [count, setCount] = useState<(typeof PRACTICE_COUNTS)[number]>(10);
  const [mode, setMode] = useState<PracticeMode>("tutor");
  const [starting, setStarting] = useState(false);
  const list = subjects[exam];
  const chosen = list.find((s) => s.key === subject);
  const available = chosen ? chosen.free : pool[exam];

  function start(e: React.FormEvent) {
    e.preventDefault();
    setStarting(true);
    try {
      sessionStorage.removeItem("argonaut.practice.active");
    } catch {}
    router.push(practiceHref({ exam, subject: subject || undefined, count, mode }));
  }

  return (
    <form onSubmit={start} className="mt-10 grid gap-6 rounded-[14px] border border-border bg-surface p-5 shadow-[0_1px_0_var(--color-border)] md:p-7" aria-label="Set up your free practice test">
      <div className="grid gap-6 md:grid-cols-2">
        {exams.length > 1 && (
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">Exam</p>
            <Segmented
              className="mt-2"
              value={exam}
              onChange={(v) => {
                setExam(v);
                setSubject("");
              }}
              options={[
                { value: "step1", label: "Step 1" },
                { value: "step2ck", label: "Step 2 CK" },
              ]}
            />
          </div>
        )}
        <div>
          <label htmlFor={`${id}-subject`} className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">
            Subject
          </label>
          <select
            id={`${id}-subject`}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-2 block h-9 w-full max-w-[340px] rounded-[6px] border border-border bg-surface px-2.5 text-[14.5px] focus-visible:outline-2 focus-visible:outline-brand"
          >
            <option value="">Mixed: every subject ({pool[exam]} questions)</option>
            {list.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label} ({s.free})
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">Questions</p>
          <Segmented
            className="mt-2"
            value={String(count)}
            onChange={(v) => setCount(Number(v) as (typeof PRACTICE_COUNTS)[number])}
            options={PRACTICE_COUNTS.map((n) => ({ value: String(n), label: String(n) }))}
          />
          {available < count && (
            <p className="mt-1.5 text-[12.5px] text-muted">
              {available} free questions on this subject, so the block will have {available}.
            </p>
          )}
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">Mode</p>
          <Segmented
            className="mt-2"
            value={mode}
            onChange={setMode}
            options={[
              { value: "tutor", label: "Tutor", hint: "See the answer and explanation after each question" },
              { value: "timed", label: "Timed", hint: "90 seconds a question, answers at the end" },
            ]}
          />
          <p className="mt-1.5 text-[12.5px] text-muted">
            {mode === "tutor" ? "Check each answer and read the explanation as you go." : `${Math.round((count * 90) / 60)} minutes for ${count} questions (90 seconds each, as on the exam). Answers at the end.`}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
        <Button type="submit" size="xl" loading={starting} className="group">
          Start the practice test <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Button>
        <p className="text-[13.5px] text-muted">No account, no card. Results at the end.</p>
      </div>
    </form>
  );
}
