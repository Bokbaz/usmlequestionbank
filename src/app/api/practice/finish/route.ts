import * as z from "zod";
import { getPracticePool } from "@/lib/public/content";
import { buildResults, json, loadSession, score, type StoredAnswer } from "@/lib/practice/server";
import { createAdminClient } from "@/lib/supabase/admin";

// End a block and return the results. Timed blocks are scored here; tutor blocks keep the answers
// already checked one by one and only add flags and time for the rest.

const Answer = z.object({
  position: z.number().int().min(0).max(19),
  option: z.uuid().nullable(),
  first: z.uuid().nullish(),
  changes: z.number().int().min(0).max(50).optional(),
  timeMs: z.number().min(0).max(86_400_000),
  flagged: z.boolean().optional(),
});
const Body = z.object({
  id: z.uuid(),
  token: z.uuid(),
  elapsedSeconds: z.number().int().min(0).max(86_400),
  answers: z.array(Answer).max(20),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const { id, token, elapsedSeconds, answers } = parsed.data;
  const session = await loadSession(id, token);
  if (!session) return json({ error: "This practice block has expired. Start a new one." }, 404);
  const pool = await getPracticePool();
  const byId = new Map(pool.filter((q) => session.question_ids.includes(q.id)).map((q) => [q.id, q]));

  if (!session.completed_at) {
    const merged: Record<string, StoredAnswer> = { ...session.answers };
    for (const a of answers) {
      const q = byId.get(session.question_ids[a.position] ?? "");
      if (!q) continue;
      const key = String(a.position);
      const prior = merged[key];
      if (session.mode === "tutor" && prior?.option) {
        // Already scored: keep the answer, update only the flag and the time spent.
        merged[key] = { ...prior, flagged: Boolean(a.flagged), time_ms: Math.max(prior.time_ms, Math.min(3_600_000, Math.round(a.timeMs))) };
      } else if (session.mode === "tutor") {
        merged[key] = { ...score(q, { ...a, option: null }), flagged: Boolean(a.flagged) };
      } else {
        merged[key] = score(q, a);
      }
    }
    const completedAt = new Date().toISOString();
    const elapsed = Math.min(elapsedSeconds, session.question_ids.length * 600);
    const { error } = await createAdminClient()
      .from("practice_sessions")
      .update({ answers: merged, elapsed_seconds: elapsed, completed_at: completedAt })
      .eq("id", session.id)
      .is("completed_at", null);
    if (error) return json({ error: "Could not finish the block. Try again." }, 500);
    session.answers = merged;
    session.elapsed_seconds = elapsed;
    session.completed_at = completedAt;
  }
  return json(buildResults(session, byId));
}
