"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Flag, Loader2 } from "lucide-react";
import { Explanation } from "@/components/player/explanation";
import { OptionRow } from "@/components/player/option-row";
import { Stem } from "@/components/player/stem";
import type { Highlight, PlayerItem } from "@/components/player/types";
import { Button } from "@/components/ui/button";
import { rememberPractice } from "@/lib/practice/guest";
import type { PracticeAnswerResult, PracticeResults, PracticeSessionPayload } from "@/lib/practice/types";
import { PRACTICE_PATH, type PracticeExam, type PracticeMode } from "@/lib/public/practice";
import { cn } from "@/lib/utils";
import { PracticeResultsView } from "./practice-results";

// The free practice test player: no account, no saved data on the server beyond the anonymous
// session. Reuses the signed-in player's stem, answer rows and explanation. Progress survives a
// page refresh (sessionStorage); a finished block is remembered so it can be saved to an account
// after sign-up.

const STORE = "argonaut.practice.active";

type Saved = { req: string; data: PracticeSessionPayload; items: PlayerItem[]; pos: number; elapsed: number; results: PracticeResults | null };

// Rendered client-only (guest-practice-loader.tsx), so the saved block can seed the first render.
function readSaved(req: string): Saved | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as Saved | null;
    return saved && saved.req === req ? saved : null;
  } catch {
    return null;
  }
}

const clock = (s: number) => {
  const v = Math.max(0, Math.round(s));
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const sec = v % 60;
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(sec).padStart(2, "0")}`;
};

export function GuestPractice({ exam, count, mode, subject }: { exam: PracticeExam; count: number; mode: PracticeMode; subject: string | null }) {
  const req = JSON.stringify({ exam, count, mode, subject });
  const [restored] = useState(() => readSaved(req));
  const [phase, setPhase] = useState<"loading" | "error" | "playing" | "results">(restored ? (restored.results ? "results" : "playing") : "loading");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PracticeSessionPayload | null>(restored?.data ?? null);
  const [items, setItems] = useState<PlayerItem[]>(restored?.items ?? []);
  const [pos, setPos] = useState(restored?.pos ?? 0);
  const [elapsed, setElapsed] = useState(restored?.elapsed ?? 0);
  const [results, setResults] = useState<PracticeResults | null>(restored?.results ?? null);
  const [busy, setBusy] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState<number | null>(null);
  const enteredAt = useRef<number>(0);
  const started = useRef(false);

  // Start (or resume) the block.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (restored) {
      enteredAt.current = Date.now();
      return;
    }
    (async () => {
      const res = await fetch("/api/practice/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exam, count, mode, subject }),
      }).catch(() => null);
      const body = (await res?.json().catch(() => null)) as (PracticeSessionPayload & { error?: string }) | null;
      if (!res?.ok || !body || body.error) {
        setError(body?.error ?? "Could not start the block. Check your connection and try again.");
        setPhase("error");
        return;
      }
      setData(body);
      setItems(body.items);
      setPhase("playing");
      enteredAt.current = Date.now();
    })();
  }, [exam, count, mode, subject, restored]);

  // Keep progress across a refresh.
  useEffect(() => {
    if (!data) return;
    try {
      const saved: Saved = { req, data, items, pos, elapsed, results };
      sessionStorage.setItem(STORE, JSON.stringify(saved));
    } catch {}
  }, [req, data, items, pos, elapsed, results]);

  // Block clock.
  useEffect(() => {
    if (phase !== "playing") return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const timed = data?.mode === "timed";
  const limit = data ? data.items.length * data.secondsPerQuestion : 0;
  const remaining = limit - elapsed;
  const item = items[pos];
  const locked = Boolean(item?.state.submitted);

  // Time on the current question, added when leaving it.
  const banked = useCallback(
    (list: PlayerItem[], at: number) => {
      const now = Date.now();
      const spent = enteredAt.current ? now - enteredAt.current : 0;
      enteredAt.current = now;
      return list.map((it, i) => (i === at && !it.state.submitted ? { ...it, state: { ...it.state, time_ms: it.state.time_ms + spent } } : it));
    },
    [],
  );

  const patch = (at: number, fn: (it: PlayerItem) => PlayerItem) => setItems((list) => list.map((it, i) => (i === at ? fn(it) : it)));

  function go(i: number) {
    if (i < 0 || i >= items.length || i === pos) return;
    setItems((list) => banked(list, pos));
    setPos(i);
    setJustSubmitted(null);
    document.getElementById("practice-scroll")?.scrollTo({ top: 0 });
  }

  function select(optionId: string) {
    if (!item || locked) return;
    patch(pos, (it) => ({
      ...it,
      state: {
        ...it.state,
        selected_option_id: optionId,
        first_option_id: it.state.first_option_id ?? optionId,
        changes: it.state.selected_option_id && it.state.selected_option_id !== optionId ? it.state.changes + 1 : it.state.changes,
      },
    }));
  }

  function strike(label: string) {
    patch(pos, (it) => ({
      ...it,
      state: { ...it.state, struck: it.state.struck.includes(label) ? it.state.struck.filter((l) => l !== label) : [...it.state.struck, label] },
    }));
  }

  const setHighlights = (h: Highlight[]) => patch(pos, (it) => ({ ...it, state: { ...it.state, highlights: h } }));
  const toggleFlag = () => patch(pos, (it) => ({ ...it, state: { ...it.state, marked: !it.state.marked } }));

  async function submit() {
    if (!data || !item || locked || !item.state.selected_option_id || busy) return;
    setBusy(true);
    const list = banked(items, pos);
    const cur = list[pos];
    const res = await fetch("/api/practice/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: data.id,
        token: data.token,
        position: pos,
        option: cur.state.selected_option_id,
        first: cur.state.first_option_id,
        changes: cur.state.changes,
        timeMs: cur.state.time_ms,
        flagged: cur.state.marked,
      }),
    }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as (PracticeAnswerResult & { error?: string }) | null;
    setBusy(false);
    if (!res?.ok || !body || body.error) {
      setError(body?.error ?? "Could not check that answer. Try again.");
      return;
    }
    setError(null);
    setItems(list.map((it, i) => (i === pos ? { ...it, review: body.review, state: { ...it.state, submitted: true, is_correct: body.isCorrect } } : it)));
    setJustSubmitted(pos);
  }

  const finish = useCallback(
    async (confirmFirst: boolean) => {
      if (!data || busy) return;
      const list = banked(items, pos);
      const unanswered = list.filter((it) => (timed ? !it.state.selected_option_id : !it.state.submitted)).length;
      if (confirmFirst && unanswered > 0) {
        const ok = window.confirm(
          `${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered and will count as incorrect. End the block and see your results?`,
        );
        if (!ok) return;
      }
      setBusy(true);
      const res = await fetch("/api/practice/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: data.id,
          token: data.token,
          elapsedSeconds: Math.round(elapsed),
          answers: list.map((it, i) => ({
            position: i,
            option: it.state.selected_option_id,
            first: it.state.first_option_id,
            changes: it.state.changes,
            timeMs: Math.round(it.state.time_ms),
            flagged: it.state.marked,
          })),
        }),
      }).catch(() => null);
      const body = (await res?.json().catch(() => null)) as (PracticeResults & { error?: string }) | null;
      setBusy(false);
      if (!res?.ok || !body || body.error) {
        setError(body?.error ?? "Could not finish the block. Check your connection and try again.");
        return;
      }
      rememberPractice(data.id, data.token);
      setItems(
        list.map((it, i) => {
          const r = body.items.find((x) => x.position === i);
          return r ? { ...it, review: r.review, state: { ...it.state, submitted: true, is_correct: r.isCorrect } } : it;
        }),
      );
      setResults(body);
      setPhase("results");
      window.scrollTo({ top: 0 });
    },
    [data, busy, banked, items, pos, timed, elapsed],
  );

  // Timed blocks end themselves when the clock runs out.
  useEffect(() => {
    if (phase !== "playing" || !timed) return;
    const t = setTimeout(() => void finish(false), Math.max(0, remaining) * 1000);
    return () => clearTimeout(t);
  }, [phase, timed, remaining, finish]);

  // Keyboard: A–J pick an answer, Enter checks it (tutor), arrow keys move between questions.
  useEffect(() => {
    if (phase !== "playing") return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const cur = items[pos];
      if (!cur) return;
      if (e.key === "ArrowRight") go(pos + 1);
      else if (e.key === "ArrowLeft") go(pos - 1);
      else if (e.key === "Enter" && !timed && cur.state.selected_option_id && !cur.state.submitted) void submit();
      else if (/^[a-j]$/i.test(e.key)) {
        const o = cur.options.find((x) => x.label.toLowerCase() === e.key.toLowerCase());
        if (o) select(o.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (phase === "loading") {
    return (
      <div className="grid min-h-svh place-items-center bg-bg">
        <p className="flex items-center gap-2 text-[15px] text-muted">
          <Loader2 className="size-5 animate-spin" aria-hidden /> Picking your questions…
        </p>
      </div>
    );
  }

  if (phase === "error" || !data) {
    return (
      <div className="grid min-h-svh place-items-center bg-bg px-5">
        <div className="max-w-[440px] text-center">
          <h1 className="heading text-[24px] font-bold">Couldn&apos;t start the block</h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-muted" role="alert">
            {error}
          </p>
          <Button asChild className="mt-6">
            <Link href={PRACTICE_PATH}>Back to the free practice test</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "results" && results) {
    return <PracticeResultsView results={results} items={items} />;
  }

  const answeredCount = items.filter((it) => (timed ? it.state.selected_option_id : it.state.submitted)).length;
  const last = pos === items.length - 1;

  return (
    <div className="flex h-svh flex-col bg-bg">
      <header className="flex h-14 shrink-0 items-center gap-3 bg-ink px-3 text-on-ink md:px-4">
        <Link
          href={PRACTICE_PATH}
          className="grid size-9 place-items-center rounded-[6px] text-on-ink-muted hover:bg-on-ink/10 hover:text-on-ink"
          aria-label="Leave the practice test"
          title="Leave the practice test"
        >
          <ArrowLeft className="size-[18px]" />
        </Link>
        <div className="min-w-0">
          <p className="tabular text-[14px] font-semibold">
            Question {pos + 1} of {items.length}
          </p>
          <p className="truncate text-[11.5px] text-on-ink-muted">
            Free {data.exam === "step1" ? "Step 1" : "Step 2 CK"} practice{data.subject ? ` · ${data.subject.label}` : " · Mixed"} · {timed ? "Timed" : "Tutor"}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleFlag}
          aria-pressed={item.state.marked}
          className={cn(
            "ml-1 flex h-8 items-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] font-semibold transition-colors",
            item.state.marked ? "bg-gold/20 text-on-ink" : "text-on-ink-muted hover:bg-on-ink/10 hover:text-on-ink",
          )}
        >
          <Flag className={cn("size-4", item.state.marked && "fill-gold text-gold")} aria-hidden />
          <span className="hidden sm:inline">{item.state.marked ? "Flagged" : "Flag"}</span>
        </button>
        <div className="ml-auto flex items-center gap-2">
          <span
            className={cn("tabular rounded-[6px] px-2.5 py-1.5 text-[13.5px] font-semibold", timed && remaining < 120 ? "bg-incorrect text-surface" : "bg-on-ink/10")}
            title={timed ? "Time remaining" : "Time in block"}
            aria-label={timed ? `Time remaining ${clock(remaining)}` : `Time in block ${clock(elapsed)}`}
          >
            {clock(timed ? remaining : elapsed)}
          </span>
          <Button variant="ink" size="sm" onClick={() => void finish(true)} loading={busy && last}>
            End block
          </Button>
        </div>
      </header>

      <nav className="scrollbar-thin flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-panel px-2 py-1.5" aria-label="Questions">
        {items.map((it, i) => {
          const done = timed ? Boolean(it.state.selected_option_id) : it.state.submitted;
          return (
            <button
              key={it.position}
              type="button"
              onClick={() => go(i)}
              aria-current={i === pos ? "step" : undefined}
              aria-label={`Question ${i + 1}${it.state.marked ? ", flagged" : ""}${done ? ", answered" : ""}`}
              className={cn(
                "tabular relative grid h-8 min-w-8 place-items-center rounded-[6px] px-2 text-[13px] font-semibold",
                i === pos ? "bg-ink text-on-ink" : done ? (!timed && it.state.is_correct === false ? "bg-incorrect-soft text-incorrect" : !timed && it.state.is_correct ? "bg-correct-soft text-correct" : "bg-brand-soft text-brand-strong") : "text-muted hover:bg-surface",
              )}
            >
              {i + 1}
              {it.state.marked && <span className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-gold" aria-hidden />}
            </button>
          );
        })}
      </nav>

      <main id="practice-scroll" className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[880px] px-5 pb-28 pt-8 md:px-10">
          {item.media?.map((m) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={m.url} src={m.url} alt={m.alt ?? "Question image"} className="mb-5 max-h-[420px] rounded-[8px] border border-border" />
          ))}
          <Stem text={item.stem} highlights={item.state.highlights} onChange={setHighlights} readOnly={false} />
          <p className="mt-5 max-w-[72ch] text-[17px] font-semibold leading-[1.6]">{item.lead_in}</p>

          <div role="radiogroup" aria-label="Answer choices" className="mt-6 grid gap-2">
            {item.options.map((o) => {
              const r = item.review;
              return (
                <OptionRow
                  key={o.id}
                  label={o.label}
                  body={o.body}
                  selected={item.state.selected_option_id === o.id}
                  struck={item.state.struck.includes(o.label)}
                  locked={locked}
                  correct={r ? o.id === r.correct_option_id : undefined}
                  wrongPick={r ? o.id === item.state.selected_option_id && o.id !== r.correct_option_id : undefined}
                  celebrate={justSubmitted === pos}
                  onSelect={() => select(o.id)}
                  onStrike={() => strike(o.label)}
                />
              );
            })}
          </div>
          <p className="mt-3 text-[12.5px] text-faint">Right-click (or long-press) an answer to cross it out. Keys A–E pick an answer{timed ? "" : ", Enter checks it"}.</p>

          {error && (
            <p className="mt-4 rounded-[8px] bg-incorrect-soft px-3.5 py-2.5 text-[14px] text-incorrect" role="alert">
              {error}
            </p>
          )}

          {!timed && item.review && <Explanation item={item} review={item.review} celebrate={justSubmitted === pos} guest />}
        </div>
      </main>

      <footer className="flex shrink-0 items-center gap-2 border-t border-border bg-surface px-4 py-3">
        <Button variant="secondary" onClick={() => go(pos - 1)} disabled={pos === 0} aria-label="Previous question">
          <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Previous</span>
        </Button>
        <p className="tabular mx-auto text-[13px] text-muted">
          {answeredCount} of {items.length} answered
        </p>
        {!timed && !locked ? (
          <Button onClick={() => void submit()} disabled={!item.state.selected_option_id} loading={busy}>
            Check answer
          </Button>
        ) : last ? (
          <Button onClick={() => void finish(true)} loading={busy}>
            See results
          </Button>
        ) : (
          <Button onClick={() => go(pos + 1)}>
            Next <ArrowRight className="size-4" />
          </Button>
        )}
      </footer>
    </div>
  );
}

/** Forget the block in progress, so the next visit to the play page starts a fresh one. */
export function clearActivePractice() {
  try {
    sessionStorage.removeItem(STORE);
  } catch {}
}
