"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recall } from "@/lib/argo/model";
import { schedule, type Schedulable } from "@/lib/flashcard-schedule";
import { cn } from "@/lib/utils";

// Small interactive examples for the feature pages. Both use the app's own formulas: ARGO's topic
// memory model (lib/argo/model.ts and the engine's bump_concept) and the flashcard scheduler
// (lib/flashcard-schedule.ts). Sample data only.

const DAY = 86_400_000;
const fmtDays = (d: number) => (d < 1 / 24 ? `${Math.round(d * 1440)} min` : d < 1 ? `${Math.round(d * 24)} h` : `${d < 10 ? d.toFixed(1).replace(/\.0$/, "") : Math.round(d)} days`);

// Half-life update from private.bump_concept: a correct answer grows it (more if well spaced),
// a miss shrinks it to 40%.
function nextHalfLife(h: number, daysSince: number | null, correct: boolean) {
  if (!correct) return Math.max(0.5, h * 0.4);
  if (daysSince == null) return 2;
  return Math.min(180, h * (1.4 + 0.6 * Math.min(daysSince / Math.max(h, 0.25), 2)));
}

export function MemoryCurveDemo() {
  const [h, setH] = useState(1);
  const [seenAt, setSeenAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const days = seenAt == null ? null : (now - seenAt) / DAY;
  const r = seenAt == null ? null : recall(h, new Date(seenAt).toISOString(), now);

  function answer(correct: boolean) {
    const nh = nextHalfLife(h, days, correct);
    setLog((l) => [`Day ${Math.round(now / DAY)}: ${correct ? "correct" : "missed"}, memory half-life ${fmtDays(h)} → ${fmtDays(nh)}`, ...l].slice(0, 5));
    setH(nh);
    setSeenAt(now);
  }

  const points = Array.from({ length: 61 }, (_, i) => {
    const d = i * 0.5;
    const y = seenAt == null ? 1 : Math.pow(2, -d / Math.max(0.25, h));
    return `${(i / 60) * 600},${(1 - y) * 110 + 5}`;
  }).join(" ");

  return (
    <div className="grid gap-6 rounded-[14px] border border-border bg-surface p-5 md:grid-cols-[1.2fr_1fr] md:p-7">
      <div>
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">One topic&apos;s estimated memory · sample</p>
        <svg viewBox="0 0 600 120" className="mt-3 h-32 w-full" role="img" aria-label={`Forgetting curve with a half-life of ${fmtDays(h)}`}>
          <line x1="0" y1={(1 - 0.55) * 110 + 5} x2="600" y2={(1 - 0.55) * 110 + 5} stroke="var(--incorrect)" strokeDasharray="4 4" strokeWidth="1" />
          <polyline points={points} fill="none" stroke="var(--brand)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <p className="mt-1 flex justify-between text-[12px] text-faint">
          <span>Now</span>
          <span>Dashed line: due for a retest</span>
          <span>30 days</span>
        </p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div>
            <p className="text-[12.5px] font-semibold text-muted">Half-life</p>
            <p className="readout text-[22px] font-bold">{fmtDays(h)}</p>
          </div>
          <div>
            <p className="text-[12.5px] font-semibold text-muted">Since last seen</p>
            <p className="readout text-[22px] font-bold">{days == null ? "–" : fmtDays(days)}</p>
          </div>
          <div>
            <p className="text-[12.5px] font-semibold text-muted">Memory now</p>
            <p className={cn("readout text-[22px] font-bold", r != null && r < 0.55 && "text-incorrect")}>{r == null ? "–" : `${Math.round(r * 100)}%`}</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => answer(true)}>Answer correctly</Button>
          <Button variant="secondary" onClick={() => answer(false)}>
            Miss it
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 3, 7].map((d) => (
            <Button key={d} variant="ghost" size="sm" onClick={() => setNow((n) => n + d * DAY)}>
              +{d} {d === 1 ? "day" : "days"}
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setH(1);
              setSeenAt(null);
              setNow(0);
              setLog([]);
            }}
          >
            <RotateCcw className="size-3.5" aria-hidden /> Reset
          </Button>
        </div>
        <ul className="grid gap-1 text-[13.5px] text-muted" aria-live="polite">
          {log.length ? log.map((l) => <li key={l}>{l}</li>) : <li>Answer once, skip ahead a few days, then answer again. Spaced correct answers grow the half-life most.</li>}
        </ul>
      </div>
    </div>
  );
}

const SAMPLE_CARD = {
  front: "Which diuretic class causes hypercalcemia rather than hypocalcemia?",
  back: "Thiazides: they increase calcium reabsorption in the distal convoluted tubule. Loop diuretics do the opposite.",
};

export function FlashcardDemo() {
  const [card, setCard] = useState<Schedulable>({ ease: 2.5, interval_days: 0, reps: 0, lapses: 0 });
  const [flipped, setFlipped] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const grades: { g: 0 | 1 | 2 | 3; label: string }[] = [
    { g: 0, label: "Again" },
    { g: 1, label: "Hard" },
    { g: 2, label: "Good" },
    { g: 3, label: "Easy" },
  ];
  return (
    <div className="grid gap-6 rounded-[14px] border border-border bg-surface p-5 md:grid-cols-[1.2fr_1fr] md:p-7">
      <div>
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">Sample card</p>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-pressed={flipped}
          className="mt-3 block min-h-[150px] w-full rounded-[12px] border border-border bg-panel p-5 text-left text-[16.5px] leading-relaxed hover:border-border-strong"
        >
          <span className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-faint">{flipped ? "Back" : "Front · click to flip"}</span>
          <span className="mt-2 block">{flipped ? SAMPLE_CARD.back : SAMPLE_CARD.front}</span>
        </button>
        <div className="mt-4 flex flex-wrap gap-2">
          {grades.map(({ g, label }) => {
            const next = schedule(card, g, 0);
            return (
              <Button
                key={g}
                variant={g === 2 ? "primary" : "secondary"}
                size="sm"
                disabled={!flipped}
                onClick={() => {
                  setHistory((h) => [`${label}: next review in ${fmtDays(next.interval_days)}`, ...h].slice(0, 5));
                  setCard(next);
                  setFlipped(false);
                }}
              >
                {label} · {fmtDays(next.interval_days)}
              </Button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">Schedule</p>
        <ul className="mt-3 grid gap-1.5 text-[14px]" aria-live="polite">
          {history.length ? history.map((h, i) => <li key={`${h}-${i}`}>{h}</li>) : <li className="text-muted">Flip the card, then grade yourself. Each button shows when you&apos;d see the card next.</li>}
        </ul>
        <p className="mt-4 text-[13px] text-faint">
          Reviews so far: {card.reps} · lapses: {card.lapses} · ease {card.ease.toFixed(2)}
        </p>
      </div>
    </div>
  );
}
