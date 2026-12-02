// The free practice test: shared constants and links. Safe to import from client components.

export type PracticeExam = "step1" | "step2ck";
export type PracticeMode = "tutor" | "timed";

export const PRACTICE_COUNTS = [5, 10, 20] as const;
export const PRACTICE_SECONDS_PER_QUESTION = 90;
export const PRACTICE_PATH = "/free-usmle-practice-test";
export const PRACTICE_PLAY_PATH = "/free-usmle-practice-test/play";

export type PracticeSubject = { key: string; label: string; exam: PracticeExam };

/** A link that starts a free practice block straight away. `subject` is a hub key, or omitted for mixed. */
export function practiceHref({ exam, subject, count = 10, mode = "tutor" }: { exam: PracticeExam; subject?: string; count?: number; mode?: PracticeMode }) {
  const q = new URLSearchParams({ exam, n: String(count), mode });
  if (subject) q.set("subject", subject);
  return `${PRACTICE_PLAY_PATH}?${q.toString()}`;
}
