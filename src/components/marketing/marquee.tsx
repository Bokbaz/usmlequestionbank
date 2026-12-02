"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

// Wraps one or more <Marquee> strips with a shared pause control (WCAG 2.2.2: moving content
// must be pausable).
export function MarqueeGroup({ header, children, className, tone = "default" }: { header: React.ReactNode; children: React.ReactNode; className?: string; tone?: "default" | "brand" }) {
  const [paused, setPaused] = useState(false);
  return (
    <div data-paused={paused || undefined} className={cn("group/marquee", className)}>
      <div className="mx-auto flex max-w-[1320px] items-end justify-between gap-6 px-5 md:px-8">
        <div className="min-w-0 flex-1">{header}</div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:hidden",
            tone === "brand"
              ? "border-on-brand/40 text-on-brand hover:bg-on-brand/10 focus-visible:outline-signal"
              : "border-border-strong text-muted hover:border-text hover:text-text focus-visible:outline-brand-strong",
          )}
        >
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          <span className="sr-only">{paused ? "Play" : "Pause"} scrolling</span>
        </button>
      </div>
      {children}
    </div>
  );
}

// An endless horizontal strip: the items render twice and each copy slides one full width.
// Hover pauses it; with reduced motion it stops and becomes a plain scrollable row.
export function Marquee({
  children,
  seconds,
  reverse,
  label,
  className,
}: {
  children: React.ReactNode;
  seconds: number;
  reverse?: boolean;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "group/strip flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] focus-visible:overflow-x-auto focus-visible:[mask-image:none] focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]",
        className,
      )}
    >
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1 || undefined}
          className={cn(
            "flex shrink-0 gap-4 pr-4 group-focus-visible/strip:animate-none group-hover/strip:[animation-play-state:paused] group-data-[paused]/marquee:[animation-play-state:paused]",
            reverse
              ? "motion-safe:animate-[marquee_var(--marquee-d)_linear_infinite_reverse]"
              : "motion-safe:animate-[marquee_var(--marquee-d)_linear_infinite]",
            copy === 1 && "group-focus-visible/strip:hidden motion-reduce:hidden",
          )}
          style={{ "--marquee-d": `${seconds}s` } as React.CSSProperties}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
