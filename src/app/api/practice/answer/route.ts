import * as z from "zod";
import { getPracticePool } from "@/lib/public/content";
import { json, loadSession, score, toReview } from "@/lib/practice/server";
import type { PracticeAnswerResult } from "@/lib/practice/types";
import { createAdminClient } from "@/lib/supabase/admin";

// Tutor mode: check one answer and return the explanation. Each question is scored once; asking
// again returns the stored result.

const Body = z.object({
  id: z.uuid(),
  token: z.uuid(),
  position: z.number().int().min(0).max(19),
  option: z.uuid(),
  first: z.uuid().nullish(),
  changes: z.number().int().min(0).max(50).optional(),
  timeMs: z.number().min(0).max(86_400_000),
  flagged: z.boolean().optional(),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid answer" }, 400);
  const a = parsed.data;
  const session = await loadSession(a.id, a.token);
  if (!session) return json({ error: "This practice block has expired. Start a new one." }, 404);
  if (session.mode !== "tutor") return json({ error: "Timed blocks are scored at the end." }, 409);
  if (session.completed_at) return json({ error: "This block is finished." }, 409);
  const qid = session.question_ids[a.position];
  if (!qid) return json({ error: "Invalid question" }, 400);
  const q = (await getPracticePool()).find((x) => x.id === qid);
  if (!q) return json({ error: "This question is no longer available." }, 410);

  const existing = session.answers[String(a.position)];
  if (existing?.option) {
    const result: PracticeAnswerResult = { isCorrect: existing.correct, review: toReview(q) };
    return json(result);
  }
  const stored = score(q, a);
  if (!stored.option) return json({ error: "Invalid answer" }, 400);
  const { error } = await createAdminClient()
    .from("practice_sessions")
    .update({ answers: { ...session.answers, [String(a.position)]: stored } })
    .eq("id", session.id)
    .is("completed_at", null);
  if (error) return json({ error: "Could not save your answer. Try again." }, 500);
  const result: PracticeAnswerResult = { isCorrect: stored.correct, review: toReview(q) };
  return json(result);
}
