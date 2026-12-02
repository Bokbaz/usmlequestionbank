import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { unaccent } from "@electric-sql/pglite/contrib/unaccent";

const USER = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

const migration = (file: string) => readFile(new URL(`../supabase/migrations/${file}.sql`, import.meta.url), "utf8");

test("trial RPCs share an allowance across study paths and preserve paid access", async () => {
  const db = new PGlite({ extensions: { citext, pg_trgm, unaccent } });
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role; create role supabase_auth_admin;
      create schema auth;
      create schema extensions;
      grant usage on schema auth to anon, authenticated;
      create function auth.uid() returns uuid language sql as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      create function auth.role() returns text language sql as $$
        select current_setting('role')
      $$;
      create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
    `);
    // Vector search is independent of test allocation and unavailable in this database fixture.
    await db.exec((await migration("20261004120000_taxonomy")).replace(/^create extension .* vector .*;$/m, ""));
    await db.exec((await migration("20261004120100_core"))
      .replace(/^  embedding extensions\.vector\(384\),\n/gm, "")
      .replace(/^create index nugget_index_embedding_idx[^;]+;$/m, ""));
    await db.exec((await migration("20261004120200_engine"))
      .replace(/^create or replace function public\.match_nugget_index\([\s\S]+?^\$\$;$/m, "")
      .replace(/^revoke execute on function public\.match_nugget_index[^;]+;$/m, ""));
    await db.exec(await migration("20261004120400_function_grants"));
    await db.exec(await migration("20261004120600_app_rpcs"));
    await db.exec(await migration("20261004120700_fix_submit_item_cast"));
    await db.exec(await migration("20261004120800_security_fixes"));
    await db.exec(await migration("20261005090000_admin_ai"));
    await db.exec(await migration("20261005110000_one_time_billing"));
    await db.exec(await migration("20261010120000_per_row_plan_checks"));
    await db.exec(await migration("20261202180213_study_trial"));

    await db.exec(`
      insert into auth.users(id, email) values ('${USER}', 'trial@example.com'), ('${OTHER}', 'other@example.com');
      insert into public.questions (code, exam, status, system_id, stem, lead_in, is_free)
      select 'TRIAL-' || n, 'step2ck', 'published', (select min(id) from public.systems), 'Vignette ' || n, 'Prompt ' || n, false
      from generate_series(1, 60) n;
      insert into public.questions (code, exam, status, system_id, stem, lead_in, owner_id)
      values ('PRIVATE', 'step2ck', 'published', (select min(id) from public.systems), 'Private vignette', 'Private prompt', '${OTHER}');
      grant select on public.questions, public.tests, public.test_items, public.argo_sessions to authenticated;
      grant delete on public.tests to authenticated;
    `);
    const questions = (await db.query<{ id: string; system_id: number }>("select id, system_id from public.questions where code like 'TRIAL-%' order by code")).rows;
    const privateId = (await db.query<{ id: string }>("select id from public.questions where code = 'PRIVATE'")).rows[0].id;

    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${USER}', false);`);
    const status = async () => (await db.query<{ value: Record<string, number> }>("select public.study_trial_status() as value")).rows[0].value;
    const count = async (testId: string) => (await db.query<{ size: number }>("select count(*)::int as size from public.test_items where test_id = $1", [testId])).rows[0].size;
    const start = async (ids: string[], kind = "custom", meta = {}) => (
      await db.query<{ id: string }>("select public.create_test_from_ids($1, $2, p_meta => $3) as id", [ids, kind, JSON.stringify(meta)])
    ).rows[0].id;

    assert.deepEqual(await status(), { questions_remaining: 50, argo_sessions_remaining: 3 });
    assert.equal((await db.query("select id from public.questions where code like 'TRIAL-%'")).rows.length, 0);
    await assert.rejects(start([privateId]), { code: "P0001" });
    assert.equal((await status()).questions_remaining, 50);

    const diagnostic = (await db.query<{ id: string }>("select public.create_test('tutor', 10, p_exam => 'step2ck') as id")).rows[0].id;
    assert.equal(await count(diagnostic), 10);
    const related = (await db.query<{ id: string }>("select public.create_related_test('step2ck', $1::smallint, $2, true) as id", [questions[0].system_id, questions[0].id])).rows[0].id;
    assert.equal(await count(related), 5);
    assert.equal((await db.query("select 1 from public.test_items where test_id = $1 and question_id = $2", [related, questions[0].id])).rows.length, 0);

    const ids = questions.slice(0, 10).map((question) => question.id);
    for (let n = 0; n < 3; n++) {
      const session = await start(ids, "argo", { session_plan: { targets: ["Test topic"] }, baseline: {} });
      assert.equal(await count(session), 10);
      assert.equal((await db.query("select 1 from public.argo_sessions where test_id = $1", [session])).rows.length, 1);
      await db.query("delete from public.tests where id = $1", [session]);
    }
    await assert.rejects(start(ids, "argo"), { code: "P0053" });
    assert.deepEqual(await status(), { questions_remaining: 5, argo_sessions_remaining: 0 });

    const last = await start(ids);
    assert.equal(await count(last), 5);
    await assert.rejects(start(ids), { code: "P0050" });
    await db.query("delete from public.tests where id = $1", [last]);
    await assert.rejects(db.query("select public.create_test('tutor', 10)"), { code: "P0050" });

    await db.exec(`reset role; update public.profiles set plan = 'argo' where id = '${USER}'; set role authenticated;`);
    assert.equal(await count(await start(ids, "argo")), 10);
    assert.deepEqual(await status(), { questions_remaining: 0, argo_sessions_remaining: 0 });

    await assert.rejects(db.query("select public.admin_study_activation()"), { code: "42501" });
    await db.exec("set role anon");
    await assert.rejects(db.query("select public.study_trial_status()"), { code: "42501" });
  } finally {
    await db.close();
  }
});
