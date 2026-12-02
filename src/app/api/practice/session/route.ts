import * as z from "zod";
import { json, ipHash, poolFor, sample, SESSIONS_PER_HOUR, subjectHub, toItem } from "@/lib/practice/server";
import type { PracticeSessionPayload } from "@/lib/practice/types";
import { PRACTICE_COUNTS, PRACTICE_SECONDS_PER_QUESTION } from "@/lib/public/practice";
import { createAdminClient } from "@/lib/supabase/admin";

// Start a free practice block: no account needed. Returns the questions without their answers;
// answers are checked by /api/practice/answer (tutor) or /api/practice/finish (timed).

const Body = z.object({
  exam: z.enum(["step1", "step2ck"]),
  subject: z.string().max(80).nullish(),
  count: z.number().int().refine((n) => (PRACTICE_COUNTS as readonly number[]).includes(n)),
  mode: z.enum(["tutor", "timed"]),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Choose an exam, a block size of 5, 10 or 20, and tutor or timed mode." }, 400);
  const { exam, count, mode } = parsed.data;
  const hub = subjectHub(exam, parsed.data.subject);
  if (parsed.data.subject && !hub) return json({ error: "That subject isn't available for this exam." }, 400);

  const sb = createAdminClient();
  const ip = ipHash(request);
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count: recent, error: countError } = await sb
    .from("practice_sessions")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ip)
    .gte("created_at", since);
  if (countError) return json({ error: "Could not start a block. Try again in a moment." }, 500);
  if ((recent ?? 0) >= SESSIONS_PER_HOUR) {
    return json({ error: "That's a lot of blocks in one hour. Take a short break, or create a free account to keep practising." }, 429);
  }

  const pool = await poolFor(exam, hub?.key);
  if (!pool.length) return json({ error: "No free questions on that subject yet. Try a mixed block." }, 404);
  const picked = sample(pool, count);

  const { data, error } = await sb
    .from("practice_sessions")
    .insert({ exam, subject: hub?.key ?? null, mode, question_ids: picked.map((q) => q.id), ip_hash: ip })
    .select("id, token")
    .single();
  if (error || !data) return json({ error: "Could not start a block. Try again in a moment." }, 500);

  const payload: PracticeSessionPayload = {
    id: data.id,
    token: data.token,
    exam,
    mode,
    subject: hub ? { key: hub.key, label: hub.label } : null,
    secondsPerQuestion: PRACTICE_SECONDS_PER_QUESTION,
    available: pool.length,
    items: picked.map(toItem),
  };
  return json(payload);
}
