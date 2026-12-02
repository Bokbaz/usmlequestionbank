-- Free practice test: anonymous sessions on public questions, scored on the server, that a
-- student can attach to their account after signing up.
--
-- Rows are written only by the server (service role) from /api/practice/*. Anonymous and signed-in
-- clients have no direct access; the session id and its secret token are what the browser keeps.
-- Questions are limited to ones that already have a public page (free bank questions and past
-- Daily Challenges), so nothing here reveals protected content.

create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  token uuid not null default gen_random_uuid(),
  exam public.exam_type not null,
  subject text,
  mode public.test_mode not null check (mode in ('tutor', 'timed')),
  question_ids uuid[] not null check (cardinality(question_ids) between 1 and 20),
  -- {"<position>": {"option": uuid, "first": uuid, "changes": int, "time_ms": int, "flagged": bool, "correct": bool}}
  answers jsonb not null default '{}'::jsonb,
  ip_hash text,
  elapsed_seconds integer not null default 0 check (elapsed_seconds between 0 and 86400),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  claimed_by uuid references auth.users (id) on delete set null,
  claimed_at timestamptz,
  claimed_test uuid references public.tests (id) on delete set null
);
create index practice_sessions_ip_idx on public.practice_sessions (ip_hash, created_at desc);
create index practice_sessions_created_idx on public.practice_sessions (created_at);

alter table public.practice_sessions enable row level security;
revoke all on public.practice_sessions from anon, authenticated;

-- Attach a finished anonymous session to the signed-in student's history: a completed test with
-- one item per question, each scored through the same engine as any other answer so ARGO and the
-- analytics learn from it. Existing history is never changed; a session can be claimed once.
create or replace function public.practice_claim(p_session uuid, p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  s public.practice_sessions;
  v_ids uuid[];
  v_n integer;
  v_test uuid;
  v_item public.test_items;
  v_a jsonb;
  v_res jsonb;
  v_correct integer;
  v_answered integer;
begin
  if v_user is null then raise exception 'Not authenticated'; end if;

  select * into s from public.practice_sessions where id = p_session and token = p_token for update;
  if not found then return jsonb_build_object('claimed', false, 'reason', 'not_found'); end if;
  if s.claimed_by is not null then
    return jsonb_build_object('claimed', false, 'reason', 'already_claimed', 'test_id', case when s.claimed_by = v_user then s.claimed_test end);
  end if;
  if s.completed_at is null then return jsonb_build_object('claimed', false, 'reason', 'not_completed'); end if;
  if s.created_at < now() - interval '30 days' then return jsonb_build_object('claimed', false, 'reason', 'expired'); end if;

  -- Keep session order; drop anything no longer published in the shared bank.
  select array_agg(u.qid order by u.ord) into v_ids
  from unnest(s.question_ids) with ordinality as u(qid, ord)
  join public.questions q on q.id = u.qid
  where q.status = 'published' and q.owner_id is null;
  v_n := coalesce(cardinality(v_ids), 0);
  if v_n = 0 then return jsonb_build_object('claimed', false, 'reason', 'no_questions'); end if;

  insert into public.tests (user_id, name, kind, mode, status, filters, question_count, seconds_per_question, elapsed_seconds, meta, created_at)
  values (
    v_user, 'Free practice test', 'custom', s.mode, 'active',
    jsonb_build_object('exam', s.exam, 'subject', s.subject),
    v_n, 90, s.elapsed_seconds,
    jsonb_build_object('source', 'free_practice', 'practice_session', s.id),
    s.created_at)
  returning id into v_test;

  insert into public.test_items (test_id, position, question_id, selected_option_id, first_option_id, changes, marked, time_ms, answered_at)
  select v_test, (u.ord - 1)::smallint, u.qid,
         o.id,
         coalesce(f.id, o.id),
         least(greatest(coalesce((x.a ->> 'changes')::integer, 0), 0), 20)::smallint,
         coalesce((x.a ->> 'flagged')::boolean, false),
         least(greatest(coalesce((x.a ->> 'time_ms')::integer, 0), 0), 3600000),
         case when o.id is not null then coalesce(s.completed_at, now()) end
  from unnest(v_ids) with ordinality as u(qid, ord)
  cross join lateral (
    select s.answers -> (array_position(s.question_ids, u.qid) - 1)::text as a
  ) x
  left join public.question_options o on o.question_id = u.qid and o.id::text = x.a ->> 'option'
  left join public.question_options f on f.question_id = u.qid and f.id::text = x.a ->> 'first';

  for v_item in select * from public.test_items where test_id = v_test order by position loop
    v_res := private.record_attempt(
      v_user, v_item.question_id, v_test, 'custom'::public.test_kind, s.mode, v_item.selected_option_id,
      v_item.time_ms, v_item.position, v_n::smallint, v_item.first_option_id,
      v_item.changes, null::smallint, '{}'::text[], false);
    update public.test_items set submitted = true, is_correct = (v_res ->> 'is_correct')::boolean
    where test_id = v_test and position = v_item.position;
  end loop;

  select count(*) filter (where is_correct), count(*) filter (where selected_option_id is not null)
    into v_correct, v_answered
  from public.test_items where test_id = v_test;

  update public.tests set
    status = 'completed',
    completed_at = coalesce(s.completed_at, now()),
    correct_count = v_correct,
    answered_count = v_answered
  where id = v_test;

  update public.practice_sessions set claimed_by = v_user, claimed_at = now(), claimed_test = v_test where id = s.id;

  perform private.snapshot_user(v_user);

  return jsonb_build_object('claimed', true, 'test_id', v_test, 'answered', v_answered, 'correct', v_correct, 'total', v_n);
end;
$$;

revoke all on function public.practice_claim(uuid, uuid) from public, anon;
grant execute on function public.practice_claim(uuid, uuid) to authenticated;
