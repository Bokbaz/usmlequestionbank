import "server-only";
import { createHash, randomInt } from "node:crypto";
import type { PlayerItem } from "@/components/player/types";
import type { ReviewPayload } from "@/lib/daily/types";
import { getPracticePool, hubQuestionIds, type PracticeQuestion } from "@/lib/public/content";
import { HUBS } from "@/lib/public/hubs";
import type { PracticeExam, PracticeMode } from "@/lib/public/practice";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PracticeAnswerInput, PracticeResultItem, PracticeResults } from "./types";

// The free practice test on the server. Sessions live in public.practice_sessions (service role
// only; see supabase/migrations/20261202190000_free_practice.sql). Answers are checked here, never
// in the browser, and only questions that already have a public page are ever served.

/** New sessions one visitor (by hashed IP) may start per hour. */
export const SESSIONS_PER_HOUR = 30;

export type SessionRow = {
  id: string;
  token: string;
  exam: PracticeExam;
  subject: string | null;
  mode: PracticeMode;
  question_ids: string[];
  answers: Record<string, StoredAnswer>;
  elapsed_seconds: number;
  completed_at: string | null;
};

export type StoredAnswer = { option: string | null; first: string | null; changes: number; time_ms: number; flagged: boolean; correct: boolean };

/** A salted hash of the caller's IP: enough to rate-limit without storing the address. */
export function ipHash(request: Request) {
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const salt = process.env.PRACTICE_IP_SALT ?? process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "argonaut";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export function subjectHub(exam: PracticeExam, key: string | null | undefined) {
  if (!key) return null;
  return HUBS.find((h) => h.key === key && h.exam === exam) ?? null;
}

/** Public questions for an exam, optionally narrowed to one subject page's questions. */
export async function poolFor(exam: PracticeExam, subjectKey?: string | null) {
  const pool = (await getPracticePool()).filter((q) => q.exam === exam);
  const hub = subjectHub(exam, subjectKey);
  if (!hub) return pool;
  const ids = await hubQuestionIds(hub.filter);
  return pool.filter((q) => ids.has(q.id));
}

/** Up to `n` questions, uniformly at random, spread across systems where the pool allows. */
export function sample(pool: PracticeQuestion[], n: number) {
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  // Round-robin by system so a mixed block doesn't come out as eight cardiology questions.
  const bySystem = new Map<string, PracticeQuestion[]>();
  for (const q of shuffled) bySystem.set(q.systemSlug, [...(bySystem.get(q.systemSlug) ?? []), q]);
  const queues = [...bySystem.values()];
  const out: PracticeQuestion[] = [];
  while (out.length < n && queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next) out.push(next);
      if (out.length >= n) break;
    }
  }
  // Shuffle the final order so systems don't repeat in a fixed cycle.
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function toItem(q: PracticeQuestion, position: number): PlayerItem {
  return {
    position,
    question_id: q.id,
    code: q.code,
    exam: q.exam,
    stem: q.stem,
    lead_in: q.leadIn,
    media: q.media.map((m) => ({ type: "image" as const, url: m.url, alt: m.alt })),
    is_nugget: false,
    source: "",
    system: q.system,
    system_slug: q.systemSlug,
    discipline: q.discipline,
    competency: null,
    topic: q.topic,
    options: q.options,
    state: {
      selected_option_id: null,
      first_option_id: null,
      changes: 0,
      confidence: null,
      marked: false,
      struck: [],
      highlights: [],
      time_ms: 0,
      labs_opened: false,
      submitted: false,
      is_correct: null,
    },
    review: null,
  };
}

export function toReview(q: PracticeQuestion): ReviewPayload {
  return {
    correct_option_id: q.correctOptionId,
    correct_label: q.correctLabel,
    explanation: q.explanation,
    option_explanations: q.optionExplanations,
    educational_objective: q.objective,
    key_concept: q.keyConcept,
    references: q.references,
    nuggets: [],
    peer: null,
    article: q.chapter,
  };
}

export async function loadSession(id: string, token: string): Promise<SessionRow | null> {
  const { data, error } = await createAdminClient()
    .from("practice_sessions")
    .select("id, token, exam, subject, mode, question_ids, answers, elapsed_seconds, completed_at")
    .eq("id", id)
    .eq("token", token)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as SessionRow | null) ?? null;
}

/** Score one answer against the key. Unknown option ids count as no answer. */
export function score(q: PracticeQuestion, a: PracticeAnswerInput): StoredAnswer {
  const valid = (id: string | null | undefined) => (id && q.options.some((o) => o.id === id) ? id : null);
  const option = valid(a.option);
  return {
    option,
    first: valid(a.first) ?? option,
    changes: Math.max(0, Math.min(20, Math.round(a.changes ?? 0))),
    time_ms: Math.max(0, Math.min(3_600_000, Math.round(a.timeMs))),
    flagged: Boolean(a.flagged),
    correct: option != null && option === q.correctOptionId,
  };
}

export function buildResults(session: SessionRow, byId: Map<string, PracticeQuestion>): PracticeResults {
  const items: PracticeResultItem[] = session.question_ids.flatMap((qid, position) => {
    const q = byId.get(qid);
    if (!q) return [];
    const a = session.answers[String(position)];
    return [
      {
        position,
        questionId: q.id,
        code: q.code,
        path: q.path,
        system: q.system,
        systemSlug: q.systemSlug,
        topic: q.topic,
        selectedOptionId: a?.option ?? null,
        isCorrect: Boolean(a?.correct),
        timeMs: a?.time_ms ?? 0,
        flagged: Boolean(a?.flagged),
        review: toReview(q),
      },
    ];
  });
  const total = items.length;
  const correct = items.filter((i) => i.isCorrect).length;
  const answered = items.filter((i) => i.selectedOptionId).length;

  const systems = new Map<string, { system: string; systemSlug: string; correct: number; total: number }>();
  for (const i of items) {
    const s = systems.get(i.systemSlug) ?? { system: i.system, systemSlug: i.systemSlug, correct: 0, total: 0 };
    s.total += 1;
    if (i.isCorrect) s.correct += 1;
    systems.set(i.systemSlug, s);
  }
  const bySystem = [...systems.values()].sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);

  const missed = items.filter((i) => !i.isCorrect);
  const seen = new Set<string>();
  const weakTopics = missed.flatMap((i) => {
    const topic = i.topic ?? i.system;
    if (seen.has(topic)) return [];
    seen.add(topic);
    return [{ topic, system: i.system, chapter: i.review.article }];
  });
  const chapterSeen = new Set<string>();
  const chapters = [...missed, ...items.filter((i) => i.isCorrect)].flatMap((i) => {
    const c = i.review.article;
    if (!c || chapterSeen.has(c.slug)) return [];
    chapterSeen.add(c.slug);
    return [c];
  });

  // The weakest system that has its own subject page on this exam.
  let next: PracticeResults["next"] = null;
  for (const s of bySystem) {
    if (s.correct === s.total) break;
    const hub = HUBS.find((h) => h.exam === session.exam && h.kind === "system" && h.ready !== false && h.filter.systems?.includes(s.systemSlug));
    if (hub) {
      next = { key: hub.key, label: hub.label, path: hub.path };
      break;
    }
  }

  const subjectHubRow = subjectHub(session.exam, session.subject);
  return {
    id: session.id,
    exam: session.exam,
    mode: session.mode,
    subject: subjectHubRow ? { key: subjectHubRow.key, label: subjectHubRow.label } : null,
    total,
    answered,
    correct,
    accuracy: total ? Math.round((100 * correct) / total) : 0,
    elapsedSeconds: session.elapsed_seconds,
    items,
    bySystem,
    weakTopics: weakTopics.slice(0, 6),
    chapters: chapters.slice(0, 4),
    next,
  };
}

export function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}
