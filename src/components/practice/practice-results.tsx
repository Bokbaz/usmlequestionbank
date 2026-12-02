"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Check, ChevronDown, Clock, Flag, Info, Target, X } from "lucide-react";
import { ArgoMark, Logo } from "@/components/brand/logo";
import { Explanation } from "@/components/player/explanation";
import type { PlayerItem } from "@/components/player/types";
import { Button } from "@/components/ui/button";
import type { PracticeResults } from "@/lib/practice/types";
import { PRACTICE_PATH, practiceHref, type PracticeMode } from "@/lib/public/practice";
import { cn, formatSeconds } from "@/lib/utils";

const STORE = "argonaut.practice.active";

/** Start a fresh block: forget the finished one, then load the play page again. */
function useNewBlock() {
  const router = useRouter();
  return (href: string) => {
    try {
      sessionStorage.removeItem(STORE);
    } catch {}
    router.push(`${href}&r=${Date.now().toString(36)}`);
  };
}

export function PracticeResultsView({ results: r, items }: { results: PracticeResults; items: PlayerItem[] }) {
  const newBlock = useNewBlock();
  const [open, setOpen] = useState<number | null>(null);
  const examName = r.exam === "step1" ? "Step 1" : "Step 2 CK";
  const wrong = r.total - r.correct;
  const omitted = r.total - r.answered;
  const avg = r.answered ? Math.round(r.items.reduce((s, i) => s + i.timeMs, 0) / Math.max(1, r.total) / 1000) : 0;
  const other: PracticeMode = r.mode === "tutor" ? "timed" : "tutor";
  const count = Math.min(20, Math.max(5, r.total)) as 5 | 10 | 20;

  return (
    <div className="min-h-svh bg-bg">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between px-5">
          <Link href="/" aria-label="Argonaut USMLE home">
            <Logo />
          </Link>
          <Link href={PRACTICE_PATH} className="text-[14px] font-semibold text-muted hover:text-text">
            Free practice test
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-5 pb-24 pt-10">
        <p className="eyebrow text-brand-strong">
          Free {examName} practice{r.subject ? ` · ${r.subject.label}` : " · Mixed"} · {r.mode === "timed" ? "Timed" : "Tutor"}
        </p>
        <h1 className="heading mt-2 text-[34px] font-bold leading-tight md:text-[40px]">Your results</h1>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Accuracy" value={`${r.accuracy}%`} note={`${r.correct} of ${r.total} correct`} tone={r.accuracy >= 60 ? "correct" : "incorrect"} />
          <Stat label="Correct" value={String(r.correct)} icon={<Check className="size-4" strokeWidth={3} aria-hidden />} tone="correct" />
          <Stat label="Incorrect" value={String(wrong)} note={omitted ? `including ${omitted} unanswered` : undefined} icon={<X className="size-4" strokeWidth={3} aria-hidden />} tone="incorrect" />
          <Stat label="Time" value={formatSeconds(r.elapsedSeconds * 1000)} note={`about ${avg}s a question; the exam allows about 90s`} icon={<Clock className="size-4" aria-hidden />} />
        </div>

        <p className="mt-5 flex gap-2.5 rounded-[10px] border border-border bg-panel px-4 py-3 text-[14.5px] leading-relaxed text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-brand-strong" aria-hidden />
          <span>
            <strong className="text-text">Preliminary results.</strong> {r.total} questions is a snapshot, not a measure of readiness, and this is not a predicted
            USMLE score. Accuracy settles down over hundreds of questions across every subject.
          </span>
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <section aria-labelledby="by-subject">
            <h2 id="by-subject" className="text-[19px] font-bold">
              Performance by subject
            </h2>
            <ul className="mt-4 grid gap-3">
              {r.bySystem.map((s) => {
                const pct = Math.round((100 * s.correct) / s.total);
                return (
                  <li key={s.systemSlug}>
                    <div className="flex items-baseline justify-between gap-3 text-[15px]">
                      <span className="font-semibold">{s.system}</span>
                      <span className="tabular text-muted">
                        {s.correct}/{s.total} · {pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-sunken" aria-hidden>
                      <div className={cn("h-2 rounded-full", pct >= 60 ? "bg-correct" : "bg-incorrect")} style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="weak">
            <h2 id="weak" className="text-[19px] font-bold">
              Topics to review
            </h2>
            {r.weakTopics.length ? (
              <ul className="mt-4 grid gap-2">
                {r.weakTopics.map((t) => (
                  <li key={t.topic} className="flex items-start gap-3 rounded-[10px] border border-border bg-surface px-3.5 py-3">
                    <Target className="mt-0.5 size-4 shrink-0 text-incorrect" aria-hidden />
                    <div className="min-w-0 text-[15px]">
                      <p className="font-semibold">{t.topic}</p>
                      <p className="text-[13px] text-muted">{t.system}</p>
                      {t.chapter && (
                        <Link href={`/library/${t.chapter.slug}`} className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-strong hover:underline">
                          <BookOpen className="size-3.5" aria-hidden /> Read: {t.chapter.title}
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-[15px] text-muted">Nothing missed in this block. Try a harder mix: a 20-question timed block.</p>
            )}
            {r.chapters.length > 0 && (
              <>
                <h3 className="mt-6 text-[15px] font-bold">Recommended Library chapters</h3>
                <ul className="mt-2 grid gap-1.5">
                  {r.chapters.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/library/${c.slug}`} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-strong hover:underline">
                        <BookOpen className="size-4" aria-hidden /> {c.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        <section aria-labelledby="next" className="mt-12">
          <h2 id="next" className="text-[19px] font-bold">
            Your next session
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {r.next && (
              <Button onClick={() => newBlock(practiceHref({ exam: r.exam, subject: r.next!.key, count: 10, mode: r.mode }))}>
                10 questions on {r.next.label}
              </Button>
            )}
            <Button variant={r.next ? "secondary" : "primary"} onClick={() => newBlock(practiceHref({ exam: r.exam, subject: r.subject?.key, count, mode: r.mode }))}>
              Another {count}-question block
            </Button>
            <Button variant="secondary" onClick={() => newBlock(practiceHref({ exam: r.exam, subject: r.subject?.key, count, mode: other }))}>
              Try {other} mode
            </Button>
            {r.next && (
              <Button asChild variant="ghost">
                <Link href={r.next.path}>{r.next.label} questions and concepts</Link>
              </Button>
            )}
          </div>
        </section>

        <section className="mt-12 grid gap-6 rounded-[14px] bg-ink p-6 text-on-ink md:grid-cols-[1.3fr_1fr] md:p-8" aria-labelledby="argo">
          <div>
            <p className="eyebrow flex items-center gap-2 text-signal">
              <ArgoMark className="size-4" apex="signal" /> ARGO
            </p>
            <h2 id="argo" className="heading mt-2 text-[24px] font-bold leading-tight">
              With an account, ARGO plans what you practise next
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-on-ink-muted">
              ARGO records how you answer (accuracy, time, confidence and answer changes, topic by topic) and builds each session around your weak spots: confusion drills
              for answers you mix up, spaced retests for what you&apos;re starting to forget, and new ground you haven&apos;t covered. These {r.total} answers would be its
              starting point.
            </p>
            <Link href="/features/argo/demo" className="mt-4 inline-block text-[15px] font-semibold text-signal underline-offset-4 hover:underline">
              See ARGO in action with sample data →
            </Link>
          </div>
          <div className="flex flex-col justify-center gap-3 rounded-[10px] bg-on-ink/5 p-5">
            <p className="text-[16px] font-semibold leading-snug">Create a free account to save your progress and continue with personalized practice.</p>
            <p className="text-[13.5px] leading-relaxed text-on-ink-muted">This block is saved to your account when you sign up in this browser. No card needed.</p>
            <Button asChild variant="ink" size="lg">
              <Link href="/signup?next=%2Fdashboard">Create a free account</Link>
            </Button>
            <Link href="/login?next=%2Fdashboard" className="text-center text-[13.5px] text-on-ink-muted hover:text-on-ink">
              Already have an account? Log in
            </Link>
          </div>
        </section>

        <section aria-labelledby="review" className="mt-12">
          <h2 id="review" className="text-[19px] font-bold">
            Review every question
          </h2>
          <ol className="mt-4 grid gap-2">
            {items.map((it, i) => {
              const res = r.items.find((x) => x.position === i);
              if (!res) return null;
              const isOpen = open === i;
              return (
                <li key={it.position} className="rounded-[10px] border border-border bg-surface">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-[6px] text-[13px] font-bold",
                        res.isCorrect ? "bg-correct text-surface" : "bg-incorrect text-surface",
                      )}
                      aria-label={res.isCorrect ? "Correct" : res.selectedOptionId ? "Incorrect" : "Unanswered"}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{it.topic ?? it.system}</span>
                      <span className="block text-[12.5px] text-muted">
                        {it.system} · {formatSeconds(res.timeMs)}
                        {res.flagged ? " · flagged" : ""}
                      </span>
                    </span>
                    {res.flagged && <Flag className="size-4 fill-gold text-gold" aria-hidden />}
                    <ChevronDown className={cn("size-4 text-muted transition-transform", isOpen && "rotate-180")} aria-hidden />
                  </button>
                  {isOpen && it.review && (
                    <div className="border-t border-border px-4 pb-5 pt-4">
                      <p className="whitespace-pre-line text-[15.5px] leading-[1.7]">{it.stem}</p>
                      <p className="mt-3 text-[15.5px] font-semibold">{it.lead_in}</p>
                      <ul className="mt-3 grid gap-1.5 text-[15px]">
                        {it.options.map((o) => (
                          <li
                            key={o.id}
                            className={cn(
                              "rounded-[8px] px-3 py-2",
                              o.id === it.review!.correct_option_id ? "bg-correct-soft font-semibold" : o.id === res.selectedOptionId ? "bg-incorrect-soft" : "bg-panel",
                            )}
                          >
                            {o.label}. {o.body}
                          </li>
                        ))}
                      </ul>
                      <Explanation item={{ ...it, state: { ...it.state, selected_option_id: res.selectedOptionId, time_ms: res.timeMs } }} review={it.review} guest />
                      <p className="mt-4 text-[13.5px]">
                        <Link href={res.path} className="font-semibold text-brand-strong hover:underline">
                          Open this question on its own page
                        </Link>
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value, note, icon, tone }: { label: string; value: string; note?: string; icon?: React.ReactNode; tone?: "correct" | "incorrect" }) {
  return (
    <div className="rounded-[12px] border border-border bg-surface p-4">
      <p className={cn("flex items-center gap-1.5 text-[13px] font-semibold", tone === "correct" ? "text-correct" : tone === "incorrect" ? "text-incorrect" : "text-muted")}>
        {icon}
        {label}
      </p>
      <p className="readout mt-1 text-[30px] font-bold leading-none">{value}</p>
      {note && <p className="mt-1.5 text-[13px] leading-snug text-muted">{note}</p>}
    </div>
  );
}
