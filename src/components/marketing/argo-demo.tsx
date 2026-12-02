"use client";

import { useMemo, useState } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { ERROR_META } from "@/lib/argo/model";
import type { PlannedItem } from "@/lib/argo/planner";
import { advance, answer, calibration, DEMO_TOPICS, errorTally, memory, plan, predictFor, readiness, sampleStudent, weakTopics, type DemoState } from "@/lib/argo/simulate";
import { cn } from "@/lib/utils";

// The interactive ARGO demo. A made-up student, the real model and planner (lib/argo/simulate.ts).

const REASON: Record<PlannedItem["reason"], { label: string; why: string; tone: string }> = {
  weakness: { label: "Weak spot", why: "a new question on one of the student's weakest topics, at about a 70% predicted chance", tone: "bg-signal" },
  confusion: { label: "Confusion drill", why: "a question that pits two concepts this student keeps mixing up", tone: "bg-[oklch(0.82_0.12_90)]" },
  retest: { label: "Spaced retest", why: "a question the student missed at least a day ago, now due again", tone: "bg-brand" },
  scout: { label: "Coverage scout", why: "a system the student hasn't tried yet, highest exam weight first", tone: "bg-on-ink/40" },
  fill: { label: "Best remaining", why: "the unseen question with the most learning value left", tone: "bg-on-ink/20" },
};

const TIMES = { fast: 20_000, normal: 75_000, slow: 160_000 } as const;
const pct = (x: number) => `${Math.round(x * 100)}%`;

export function ArgoDemo() {
  const [state, setState] = useState<DemoState>(() => sampleStudent());
  const [outcome, setOutcome] = useState<"correct" | "incorrect">("incorrect");
  const [confidence, setConfidence] = useState<"1" | "2" | "3">("3");
  const [time, setTime] = useState<keyof typeof TIMES>("normal");
  const [changed, setChanged] = useState(false);
  const [added, setAdded] = useState(0);

  const session = useMemo(() => plan(state), [state]);
  const nextItem = session.items[0];
  const nextQ = nextItem ? state.questions.find((q) => q.question_id === nextItem.questionId) : undefined;
  const nextP = nextQ ? predictFor(state, nextQ) : null;
  const last = state.answers.at(-1);
  const lastQ = last ? state.questions.find((q) => q.question_id === last.questionId) : undefined;
  const weak = useMemo(() => weakTopics(state).slice(0, 5), [state]);
  const mem = useMemo(() => memory(state).slice(0, 6), [state]);
  const errors = useMemo(() => errorTally(state), [state]);
  const cal = useMemo(() => calibration(state), [state]);
  const accuracy = state.answers.length ? state.answers.filter((a) => a.correct).length / state.answers.length : 0;
  const avgTime = state.answers.length ? state.answers.reduce((s, a) => s + a.timeMs, 0) / state.answers.length / 1000 : 0;
  const ready = readiness(state);
  const total = Object.values(session.mix).reduce((a, b) => a + b, 0) || 1;
  const dayLabel = new Date(state.now).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  function record() {
    if (!nextItem) return;
    setState((s) =>
      answer(s, nextItem.questionId, { correct: outcome === "correct", confidence: Number(confidence) as 1 | 2 | 3, timeMs: TIMES[time], changedFromRight: outcome === "incorrect" && changed }),
    );
    setAdded((n) => n + 1);
    setChanged(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Controls */}
      <div className="grid content-start gap-4">
        <div className="rounded-[14px] bg-ink p-5 text-on-ink md:p-6">
          <p className="eyebrow text-signal">Next question ARGO picked</p>
          {nextQ && nextItem ? (
            <>
              <p className="mt-2 text-[20px] font-bold leading-snug">{nextQ.topic}</p>
              <p className="text-[14px] text-on-ink-muted">{nextQ.system}</p>
              <p className="mt-3 flex items-center gap-2 text-[14px]">
                <span className={cn("size-2.5 rounded-full", REASON[nextItem.reason].tone)} aria-hidden />
                <span className="font-semibold">{REASON[nextItem.reason].label}</span>
                {nextP != null && <span className="readout text-on-ink-muted">· predicted {pct(nextP)} chance correct</span>}
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-on-ink-muted">Why: {REASON[nextItem.reason].why}.</p>
            </>
          ) : (
            <p className="mt-2 text-[15px] text-on-ink-muted">The sample bank is used up. Reset the student to start again.</p>
          )}

          <div className="mt-5 grid gap-4 border-t border-on-ink/15 pt-5 [&_[role=group]]:bg-on-ink/10 [&_button]:text-on-ink-muted [&_button[data-state=on]]:bg-on-ink [&_button[data-state=on]]:text-ink">
            <Control label="The student answers">
              <Segmented value={outcome} onChange={setOutcome} options={[{ value: "correct", label: "Correctly" }, { value: "incorrect", label: "Incorrectly" }]} />
            </Control>
            <Control label="How sure they were">
              <Segmented value={confidence} onChange={setConfidence} options={[{ value: "1", label: "Guess" }, { value: "2", label: "Fairly sure" }, { value: "3", label: "Certain" }]} />
            </Control>
            <Control label="Time on the question">
              <Segmented value={time} onChange={setTime} options={[{ value: "fast", label: "20 s" }, { value: "normal", label: "75 s" }, { value: "slow", label: "2 min 40 s" }]} />
            </Control>
            <label className={cn("flex items-center gap-2.5 text-[14px]", outcome === "correct" && "opacity-50")}>
              <input type="checkbox" checked={changed && outcome === "incorrect"} disabled={outcome === "correct"} onChange={(e) => setChanged(e.target.checked)} className="size-4 accent-[var(--signal)]" />
              Changed away from the right answer
            </label>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="ink" onClick={record} disabled={!nextItem}>
              Record the answer
            </Button>
            <Button variant="ink-outline" onClick={() => setState((s) => advance(s, 3))}>
              +3 days
            </Button>
            <Button variant="ink-outline" onClick={() => setState((s) => advance(s, 14))}>
              +2 weeks
            </Button>
          </div>
        </div>

        <div className="rounded-[12px] border border-border bg-surface p-5" aria-live="polite">
          <p className="eyebrow text-brand-strong">Last answer</p>
          {last && lastQ ? (
            <>
              <p className="mt-2 text-[15.5px]">
                <span className="font-semibold">{lastQ.topic}</span>: predicted {pct(last.predicted)}, answered{" "}
                <span className={last.correct ? "font-semibold text-correct" : "font-semibold text-incorrect"}>{last.correct ? "correctly" : "incorrectly"}</span>.
              </p>
              {last.error ? (
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
                  <span className="font-semibold text-text">ARGO&apos;s label: {ERROR_META[last.error].label}.</span> {ERROR_META[last.error].advice}
                </p>
              ) : (
                <p className="mt-2 text-[14.5px] text-muted">A confident correct answer: mastery goes up and the topic&apos;s memory lasts longer.</p>
              )}
            </>
          ) : null}
          <p className="mt-3 text-[13px] text-faint">
            Simulated day: {dayLabel} · {state.answers.length} answers{added ? ` (${added} yours)` : ""}
          </p>
          <button
            type="button"
            onClick={() => {
              setState(sampleStudent());
              setAdded(0);
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-strong hover:underline"
          >
            <RotateCcw className="size-3.5" aria-hidden /> Reset the sample student
          </button>
        </div>
      </div>

      {/* Dashboard */}
      <div className="grid content-start gap-4 sm:grid-cols-2">
        <Card title="Accuracy and response time" className="sm:col-span-2">
          <div className="grid grid-cols-3 gap-3">
            <Metric label="Accuracy" value={pct(accuracy)} />
            <Metric label="Average time" value={`${Math.round(avgTime)} s`} />
            <Metric label="Readiness index" value={String(ready)} note="0–100, not a score" />
          </div>
          <Sparkline values={state.progress} />
          <p className="mt-1 text-[12.5px] text-faint">Readiness after each answer: mastery across systems, weighted by exam emphasis.</p>
        </Card>

        <Card title="Confidence vs accuracy">
          <ul className="grid gap-2.5">
            {cal.map((c) => (
              <li key={c.level}>
                <div className="flex justify-between text-[14px]">
                  <span>{["Guess", "Fairly sure", "Certain"][c.level - 1]}</span>
                  <span className="readout text-muted">{c.accuracy == null ? "–" : `${c.accuracy}% of ${c.n}`}</span>
                </div>
                <Bar value={(c.accuracy ?? 0) / 100} tone={c.level === 3 && (c.accuracy ?? 100) < 70 ? "incorrect" : "brand"} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12.5px] leading-snug text-faint">Certain and wrong is a misconception; ARGO weights those topics higher.</p>
        </Card>

        <Card title="Repeated errors">
          {errors.length ? (
            <ul className="grid gap-2">
              {errors.slice(0, 5).map((e) => (
                <li key={e.type} className="flex items-baseline justify-between gap-3 text-[14px]">
                  <span title={e.advice}>
                    <span className="font-semibold">{e.label}</span> <span className="text-muted">· {e.short}</span>
                  </span>
                  <span className="readout">{e.n}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-muted">No errors yet.</p>
          )}
        </Card>

        <Card title="Weak topics" className="sm:col-span-2">
          <ul className="grid gap-3">
            {weak.map((w) => (
              <li key={w.refId}>
                <div className="flex items-baseline justify-between gap-3 text-[14.5px]">
                  <span className="font-semibold">{w.name}</span>
                  <span className="readout text-muted">{pct(w.mastery)} mastery</span>
                </div>
                <Bar value={w.mastery} tone={w.mastery < 0.5 ? "incorrect" : w.mastery < 0.7 ? "gold" : "correct"} />
                <p className="mt-1 text-[12.5px] text-muted">{w.reasons.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Spaced retesting">
          <ul className="grid gap-2.5">
            {mem.map((m) => (
              <li key={m.topic}>
                <div className="flex justify-between gap-3 text-[14px]">
                  <span className="truncate">{m.topic}</span>
                  <span className={cn("readout shrink-0", m.dueInDays <= 0 ? "font-semibold text-incorrect" : "text-muted")}>
                    {m.dueInDays <= 0 ? "due now" : `due in ${Math.ceil(m.dueInDays)} d`}
                  </span>
                </div>
                <Bar value={m.recall} tone={m.recall < 0.55 ? "incorrect" : "brand"} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12.5px] leading-snug text-faint">Estimated memory now. Each correct, spaced answer makes it fade more slowly.</p>
        </Card>

        <Card title="Confusion drills">
          <ul className="grid gap-2">
            {[...state.confusions]
              .sort((a, b) => b.n - a.n)
              .slice(0, 5)
              .map((c) => (
                <li key={c.topicId} className="text-[14px] leading-snug">
                  <span className="font-semibold">{c.right}</span> <span className="text-muted">mistaken for</span> <span className="font-semibold">{c.wrong}</span>{" "}
                  <span className="readout text-muted">×{c.n}</span>
                </li>
              ))}
          </ul>
          <p className="mt-3 text-[12.5px] leading-snug text-faint">Built from the wrong answers picked, then drilled side by side.</p>
        </Card>

        <Card title="Next 20-question session" className="sm:col-span-2">
          <div className="flex h-3 overflow-hidden rounded-full bg-sunken" aria-hidden>
            {(Object.keys(session.mix) as PlannedItem["reason"][]).map((k) =>
              session.mix[k] ? <span key={k} className={REASON[k].tone} style={{ width: `${(100 * session.mix[k]) / total}%` }} /> : null,
            )}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px]">
            {(Object.keys(session.mix) as PlannedItem["reason"][])
              .filter((k) => session.mix[k])
              .map((k) => (
                <li key={k} className="flex items-center gap-1.5">
                  <span className={cn("size-2.5 rounded-full", REASON[k].tone)} aria-hidden />
                  {REASON[k].label} <span className="readout text-muted">{session.mix[k]}</span>
                </li>
              ))}
          </ul>
          {session.targets.length > 0 && (
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              Targets: {session.targets.map((t) => t.name).join(", ")}. Topics never repeat back to back.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

function Control({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-on-ink-muted">{label}</p>
      {children}
    </div>
  );
}

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[12px] border border-border bg-surface p-5", className)}>
      <h3 className="mb-3 flex items-center gap-2 text-[15px] font-bold">
        <FlaskConical className="size-4 text-faint" aria-hidden /> {title}
        <span className="ml-auto rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold-ink">Sample data</span>
      </h3>
      {children}
    </section>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <p className="text-[12.5px] font-semibold text-muted">{label}</p>
      <p className="readout text-[26px] font-bold leading-tight">{value}</p>
      {note && <p className="text-[11.5px] text-faint">{note}</p>}
    </div>
  );
}

function Bar({ value, tone = "brand" }: { value: number; tone?: "brand" | "correct" | "incorrect" | "gold" }) {
  const color = { brand: "bg-brand", correct: "bg-correct", incorrect: "bg-incorrect", gold: "bg-gold" }[tone];
  return (
    <div className="mt-1 h-1.5 rounded-full bg-sunken" aria-hidden>
      <div className={cn("h-1.5 rounded-full transition-[width] duration-300", color)} style={{ width: `${Math.max(2, Math.min(100, value * 100))}%` }} />
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const w = 600;
  const h = 64;
  const max = Math.max(50, ...values);
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * w).toFixed(1)},${(h - (v / max) * (h - 6) - 3).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 h-16 w-full" preserveAspectRatio="none" role="img" aria-label={`Readiness index over ${values.length} answers, now ${values.at(-1)}`}>
      <polyline points={pts} fill="none" stroke="var(--brand)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export const DEMO_TOPIC_COUNT = DEMO_TOPICS.length;
