// Subject page coverage: applies each hub's filter (src/lib/public/hubs.ts) to the live bank and
// prints questions, free questions and whether the page passes the publication rule.
//
//   npx tsx scripts/hub-coverage.ts            # report only
//   npx tsx scripts/hub-coverage.ts --top-up   # mark extra free questions where a ready hub is short
//
// --top-up makes up to HUB_MIN_FREE questions free on each ready hub that has enough questions but
// too few free ones: easier items first (author difficulty 1–3), one per topic, never Daily
// Challenge candidates. Free questions get their own public page and join the free practice test.
// Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) in .env.local.

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { HUBS, HUB_MIN_FREE, HUB_MIN_QUESTIONS, type Hub } from "../src/lib/public/hubs";

const root = path.resolve(__dirname, "..");
for (const line of fs.readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) throw new Error("Set SUPABASE_SERVICE_ROLE_KEY in .env.local");
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
const topUp = process.argv.includes("--top-up");

type Row = {
  id: string;
  code: string;
  exam: string;
  system_id: number;
  discipline_id: number | null;
  category_id: number | null;
  topic_id: number | null;
  is_free: boolean;
  is_daily_eligible: boolean;
  author_difficulty: number;
  lead_in: string;
};

async function all<T>(q: (a: number, b: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const out: T[] = [];
  for (let a = 0; ; a += 1000) {
    const { data, error } = await q(a, a + 999);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as T[]));
    if (((data ?? []) as T[]).length < 1000) return out;
  }
}

async function main() {
  const [rows, systems, disciplines, categories, dailies] = await Promise.all([
    all<Row>((a, b) =>
      sb
        .from("questions")
        .select("id, code, exam, system_id, discipline_id, category_id, topic_id, is_free, is_daily_eligible, author_difficulty, lead_in")
        .eq("status", "published")
        .is("owner_id", null)
        .order("code")
        .range(a, b),
    ),
    all<{ id: number; slug: string }>((a, b) => sb.from("systems").select("id, slug").range(a, b)),
    all<{ id: number; slug: string }>((a, b) => sb.from("disciplines").select("id, slug").range(a, b)),
    all<{ id: number; name: string }>((a, b) => sb.from("categories").select("id, name").range(a, b)),
    all<{ day: string; question_id: string }>((a, b) => sb.from("daily_challenges").select("day, question_id").range(a, b)),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const pastDaily = new Set(dailies.filter((d) => d.day < today).map((d) => d.question_id));
  const isPublic = (r: Row) => r.is_free || pastDaily.has(r.id);

  const matcher = (h: Hub) => {
    const f = h.filter;
    const sys = new Set(systems.filter((s) => f.systems?.includes(s.slug)).map((s) => s.id));
    const disc = new Set(disciplines.filter((d) => f.disciplines?.includes(d.slug)).map((d) => d.id));
    const catRe = f.categories ? new RegExp(f.categories, "i") : null;
    const cats = new Set(catRe ? categories.filter((c) => catRe.test(c.name)).map((c) => c.id) : []);
    const lead = f.leadIn ? new RegExp(f.leadIn, "i") : null;
    const not = f.notLeadIn ? new RegExp(f.notLeadIn, "i") : null;
    return (r: Row) =>
      r.exam === f.exam &&
      (sys.has(r.system_id) || (r.discipline_id != null && disc.has(r.discipline_id)) || (r.category_id != null && cats.has(r.category_id)) || (lead?.test(r.lead_in) ?? false)) &&
      !(not?.test(r.lead_in) ?? false);
  };

  const madeFree: string[] = [];
  console.log(`${"hub".padEnd(32)} ${"total".padStart(5)} ${"free".padStart(5)}  status`);
  for (const h of HUBS) {
    const mine = rows.filter(matcher(h));
    let free = mine.filter(isPublic).length;
    const enough = mine.length >= HUB_MIN_QUESTIONS;
    if (topUp && h.ready !== false && enough && free < HUB_MIN_FREE) {
      const freeTopics = new Set(mine.filter(isPublic).map((r) => r.topic_id));
      const picks: Row[] = [];
      const candidates = mine
        .filter((r) => !isPublic(r) && !r.is_daily_eligible && !madeFree.includes(r.id))
        .sort((a, b) => a.author_difficulty - b.author_difficulty || a.code.localeCompare(b.code, "en", { numeric: true }));
      for (const r of candidates) {
        if (picks.length >= HUB_MIN_FREE - free) break;
        if (r.topic_id != null && freeTopics.has(r.topic_id)) continue;
        picks.push(r);
        freeTopics.add(r.topic_id);
      }
      if (picks.length) {
        const { error } = await sb.from("questions").update({ is_free: true }).in("id", picks.map((p) => p.id));
        if (error) throw new Error(error.message);
        for (const p of picks) {
          p.is_free = true;
          madeFree.push(p.id);
        }
        free += picks.length;
      }
    }
    const status = h.ready === false ? "withheld (not ready)" : !enough ? `withheld (< ${HUB_MIN_QUESTIONS} questions)` : free < HUB_MIN_FREE ? `withheld (< ${HUB_MIN_FREE} free)` : "indexable";
    console.log(`${h.key.padEnd(32)} ${String(mine.length).padStart(5)} ${String(free).padStart(5)}  ${status}`);
  }
  if (topUp) console.log(`\nMarked ${madeFree.length} more questions free: ${rows.filter((r) => madeFree.includes(r.id)).map((r) => r.code).join(", ")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
