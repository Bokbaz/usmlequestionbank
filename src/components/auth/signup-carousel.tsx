"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Product previews on the signup page, in place of student pass stories until those are verified
// (lib/public/testimonials.ts). Each slide is a small live rendering of a real Argonaut screen with
// sample data. Rotates every 6 seconds; stops on hover, keyboard focus or any click, and never
// rotates for people who prefer reduced motion.

const INTERVAL_MS = 6000;

type Slide = { title: string; caption: string; visual: React.ReactNode };

const MIX = [
  { label: "Weak spots", n: 9, tone: "bg-signal" },
  { label: "Confusion drills", n: 4, tone: "bg-[oklch(0.82_0.12_90)]" },
  { label: "Spaced retests", n: 4, tone: "bg-brand" },
  { label: "Scouts", n: 3, tone: "bg-text/30" },
];

const SLIDES: Slide[] = [
  {
    title: "ARGO plans your next block",
    caption: "Weak topics, the concepts you mix up and what's due for review, mixed into one 20-question session.",
    visual: (
      <div>
        <div className="flex h-3 overflow-hidden rounded-full" aria-hidden>
          {MIX.map((m) => (
            <span key={m.label} className={m.tone} style={{ width: `${m.n * 5}%` }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-muted">
          {MIX.map((m) => (
            <li key={m.label} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", m.tone)} aria-hidden /> {m.label} <span className="readout">{m.n}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-4 grid gap-2.5">
          {[
            ["Acid–base disorders", 0.38],
            ["Adrenal disorders", 0.41],
            ["Viral hepatitis", 0.55],
          ].map(([t, m]) => (
            <li key={t as string}>
              <div className="flex justify-between text-[13px]">
                <span className="font-semibold">{t}</span>
                <span className="readout text-muted">{Math.round((m as number) * 100)}% mastery</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-sunken">
                <div className="h-1.5 rounded-full bg-incorrect" style={{ width: `${(m as number) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    title: "Every answer choice explained",
    caption: "Why the right answer is right and why each distractor is wrong, with the educational objective and a Library link.",
    visual: (
      <ul className="grid gap-1.5" aria-hidden>
        {["A", "B", "C", "D", "E"].map((l, i) => (
          <li
            key={l}
            className={cn(
              "flex items-center gap-2.5 rounded-[8px] border px-2.5 py-2",
              i === 2 ? "border-correct/45 bg-correct-soft" : i === 3 ? "border-incorrect/45 bg-incorrect-soft" : "border-border bg-surface",
            )}
          >
            <span className={cn("grid size-5 place-items-center rounded-[5px] text-[11px] font-bold", i === 2 ? "bg-correct text-surface" : i === 3 ? "bg-incorrect text-surface" : "bg-panel text-muted")}>{l}</span>
            <span className="h-2 flex-1 rounded-full bg-text/10" style={{ maxWidth: `${55 + ((i * 17) % 35)}%` }} />
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Results by subject after every block",
    caption: "Accuracy, time per question and the topics to review, including on the free practice test.",
    visual: (
      <ul className="grid gap-2.5">
        {[
          ["Cardiovascular", 4, 5],
          ["Renal", 2, 5],
          ["Endocrine", 1, 3],
          ["Respiratory", 3, 4],
        ].map(([s, c, t]) => (
          <li key={s as string}>
            <div className="flex justify-between text-[13px]">
              <span className="font-semibold">{s}</span>
              <span className="readout text-muted">
                {c}/{t}
              </span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-sunken">
              <div className={cn("h-1.5 rounded-full", (c as number) / (t as number) >= 0.6 ? "bg-correct" : "bg-incorrect")} style={{ width: `${(100 * (c as number)) / (t as number)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "A high-yield Library, linked to your misses",
    caption: "Short chapters on the topics the bank tests, with Nuggets marking the facts that come up again and again.",
    visual: (
      <ul className="grid gap-2">
        {["Acid–base disorders", "Anxiety disorders", "Eating disorders"].map((t, i) => (
          <li key={t} className="flex items-center justify-between gap-3 rounded-[8px] border border-border bg-surface px-3 py-2.5">
            <span className="text-[13.5px] font-semibold">{t}</span>
            {i === 0 && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold-ink">3 Nuggets</span>}
          </li>
        ))}
      </ul>
    ),
  },
];

export function SignupCarousel() {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const rotating = !reduced && !stopped && !hovered && !focused;
  useEffect(() => {
    if (!rotating) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [rotating, index]);

  const go = useCallback((i: number) => {
    setStopped(true);
    setIndex((i + SLIDES.length) % SLIDES.length);
  }, []);

  return (
    <div
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="What you get with Argonaut"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!regionRef.current?.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onPointerDown={() => setStopped(true)}
    >
      <div className="relative overflow-hidden rounded-[14px]">
        <div
          className={cn("flex", !reduced && "transition-transform duration-500 ease-[var(--ease-out-quart)]")}
          style={{ transform: `translateX(-${index * 100}%)` }}
          aria-live={rotating ? "off" : "polite"}
        >
          {SLIDES.map((s, i) => (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}: ${s.title}`}
              aria-hidden={i !== index}
              className="w-full shrink-0"
            >
              <div className="rounded-[14px] bg-surface p-5 text-text shadow-[0_18px_50px_-24px_oklch(0.2_0.05_200/0.55)] md:p-6">
                <p className="flex items-center justify-between gap-3">
                  <span className="text-[17px] font-bold leading-snug">{s.title}</span>
                  <span className="shrink-0 rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold-ink">Preview · sample data</span>
                </p>
                <div className="mt-4">{s.visual}</div>
              </div>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-on-brand-muted">{s.caption}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="grid size-8 place-items-center rounded-full border border-on-brand/40 hover:bg-on-brand/10">
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="grid size-8 place-items-center rounded-full border border-on-brand/40 hover:bg-on-brand/10">
          <ChevronRight className="size-4" aria-hidden />
        </button>
        <div className="ml-2 flex gap-1.5">
          {SLIDES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show slide ${i + 1}: ${s.title}`}
              aria-current={i === index ? "true" : undefined}
              className={cn("h-2 rounded-full transition-[width,background-color]", i === index ? "w-6 bg-on-brand" : "w-2 bg-on-brand/40 hover:bg-on-brand/70")}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
