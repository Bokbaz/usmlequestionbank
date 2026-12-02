// Flashcard scheduling, SM-2 style: grade 0 (again), 1 (hard), 2 (good) or 3 (easy). Used by the
// flashcard review screen and by the public flashcards feature page, so both show the same rules.

export type Schedulable = { ease: number; interval_days: number; reps: number; lapses: number };

export function schedule(c: Schedulable, grade: 0 | 1 | 2 | 3, now = Date.now()) {
  let ease = c.ease;
  let interval = c.interval_days;
  let reps = c.reps;
  let lapses = c.lapses;
  if (grade === 0) {
    lapses += 1;
    reps = 0;
    interval = 10 / 1440; // 10 minutes
    ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (reps === 1) interval = grade === 3 ? 4 : 1;
    else if (reps === 2) interval = grade === 3 ? 7 : 3;
    else interval = interval * (grade === 1 ? 1.2 : grade === 3 ? ease * 1.3 : ease);
    ease = Math.max(1.3, ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0));
  }
  return { ease, interval_days: interval, reps, lapses, due_at: new Date(now + interval * 86_400_000).toISOString() };
}
