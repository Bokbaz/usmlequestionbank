-- Study allowances are spent when a block makes its questions visible. Usage has no
-- dependency on tests or attempts, so deleting a block cannot restore the allowance.
create table private.study_trial_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  questions_used smallint not null default 0 check (questions_used between 0 and 50),
  argo_sessions_used smallint not null default 0 check (argo_sessions_used between 0 and 3)
);
alter table private.study_trial_usage enable row level security;

create function public.study_trial_status()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'questions_remaining', 50 - coalesce(u.questions_used, 0),
    'argo_sessions_remaining', 3 - coalesce(u.argo_sessions_used, 0)
  )
  from (select auth.uid() as id) a
  left join private.study_trial_usage u on u.user_id = a.id
  where a.id is not null;
$$;
revoke all on function public.study_trial_status() from public, anon;
grant execute on function public.study_trial_status() to authenticated;

create or replace function private.insert_test(
  p_user uuid, p_ids uuid[], p_kind public.test_kind, p_mode public.test_mode,
  p_name text, p_filters jsonb, p_meta jsonb, p_seconds integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_test uuid;
  v_usage private.study_trial_usage;
  v_is_argo boolean := p_kind = 'argo';
begin
  if p_user is null or p_user is distinct from (select auth.uid()) then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if cardinality(p_ids) > 40 then
    raise exception 'A block holds at most 40 questions';
  end if;
  if v_is_argo and public.has_plan('core') and not public.has_plan('argo') then
    raise exception 'This plan does not include ARGO sessions' using errcode = 'P0053';
  end if;
  if not public.has_plan('core') then
    -- Lock the account's usage row until the questions and test are committed.
    insert into private.study_trial_usage (user_id) values (p_user) on conflict do nothing;
    select * into strict v_usage from private.study_trial_usage where user_id = p_user for update;
    if v_usage.questions_used >= 50 then
      raise exception 'You have used all 50 trial questions' using errcode = 'P0050';
    end if;
    if v_is_argo and v_usage.argo_sessions_used >= 3 then
      raise exception 'You have used all 3 trial ARGO sessions' using errcode = 'P0053';
    end if;
    if v_is_argo and p_meta ? 'session_plan' and cardinality(p_ids) > 50 - v_usage.questions_used then
      raise exception 'Your trial balance changed. Refresh ARGO to start a new session' using errcode = 'P0051';
    end if;
    p_ids := p_ids[1:(50 - v_usage.questions_used)];
  end if;
  if p_ids is null or cardinality(p_ids) = 0 then
    raise exception 'No questions match these filters' using errcode = 'P0001';
  end if;
  insert into public.tests (user_id, name, kind, mode, filters, question_count, seconds_per_question, meta)
  values (p_user, p_name, p_kind, p_mode, coalesce(p_filters, '{}'::jsonb), cardinality(p_ids),
          greatest(30, least(coalesce(p_seconds, 90), 600)), (coalesce(p_meta, '{}'::jsonb) - 'session_plan' - 'baseline'))
  returning id into v_test;

  insert into public.test_items (test_id, position, question_id)
  select v_test, (ord - 1)::smallint, qid from unnest(p_ids) with ordinality as u(qid, ord);

  if v_usage.user_id is not null then
    update private.study_trial_usage
    set questions_used = questions_used + cardinality(p_ids),
        argo_sessions_used = argo_sessions_used + case when v_is_argo then 1 else 0 end
    where user_id = p_user;
  end if;

  if v_is_argo and p_meta ? 'session_plan' then
    insert into public.argo_sessions (user_id, test_id, plan, baseline)
    values (p_user, v_test, p_meta->'session_plan', coalesce(p_meta->'baseline', '{}'::jsonb));
  end if;

  return v_test;
end;
$$;

create or replace function public.create_test_from_ids(
  p_ids uuid[],
  p_kind public.test_kind default 'custom',
  p_mode public.test_mode default 'tutor',
  p_name text default null,
  p_meta jsonb default '{}'::jsonb,
  p_seconds_per_question integer default 90
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_ids uuid[];
begin
  if v_user is null then raise exception 'Not authenticated'; end if;
  if cardinality(p_ids) > 40 then raise exception 'A block holds at most 40 questions'; end if;

  -- Keep caller order, drop anything the user may not see.
  select array_agg(u.qid order by u.ord) into v_ids
  from (
    select qid, min(ord) as ord
    from unnest(p_ids) with ordinality as requested(qid, ord)
    group by qid
  ) u
  join public.questions q on q.id = u.qid
  where (select public.is_admin()) or (
    q.status = 'published' and (q.owner_id is null or q.owner_id = v_user)
  );

  return private.insert_test(v_user, v_ids, p_kind, p_mode, p_name, '{}'::jsonb, p_meta, p_seconds_per_question);
end;
$$;

-- The test allocator can draw from the published bank. Direct table reads keep their existing RLS rules.
create or replace function private.pool_rows(
  p_user uuid, p_exam public.exam_type, p_competencies smallint[], p_topics integer[], p_nuggets_only boolean
)
returns table (question_id uuid, system_id smallint, discipline_id smallint, seen boolean, is_correct boolean, omitted boolean, marked boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with last_att as (
    select distinct on (a.question_id) a.question_id, a.is_correct, a.omitted
    from public.attempts a
    where a.user_id = p_user
    order by a.question_id, a.created_at desc
  ),
  marked as (
    select distinct ti.question_id
    from public.test_items ti join public.tests t on t.id = ti.test_id
    where t.user_id = p_user and ti.marked
  )
  select q.id, q.system_id, q.discipline_id,
         la.question_id is not null, la.is_correct, la.omitted, m.question_id is not null
  from public.questions q
  left join last_att la on la.question_id = q.id
  left join marked m on m.question_id = q.id
  where q.status = 'published'
    and (q.owner_id is null or q.owner_id = p_user)
    and (p_exam is null or q.exam = p_exam)
    and (p_competencies is null or cardinality(p_competencies) = 0 or q.competency_id = any(p_competencies))
    and (p_topics is null or cardinality(p_topics) = 0 or q.topic_id = any(p_topics))
    and (not coalesce(p_nuggets_only, false) or q.is_nugget);
$$;

create or replace function public.argo_candidates()
returns table (question_id uuid, system_id smallint, discipline_id smallint, competency_id smallint, topic_id integer, is_nugget boolean, exam public.exam_type, difficulty_b real, source text, seen integer, last_correct boolean, last_seen_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with mine as (
    select a.question_id, count(*)::integer seen,
           (array_agg(a.is_correct order by a.created_at desc))[1] last_correct,
           max(a.created_at) last_seen_at
    from public.attempts a where a.user_id = (select auth.uid())
    group by a.question_id
  )
  select q.id, q.system_id, q.discipline_id, q.competency_id, q.topic_id, q.is_nugget, q.exam,
         coalesce(st.difficulty_b, 0), q.source,
         coalesce(m.seen, 0), m.last_correct, m.last_seen_at
  from public.questions q
  left join public.question_stats st on st.question_id = q.id
  left join mine m on m.question_id = q.id
  where q.status = 'published'
    and (q.owner_id is null or q.owner_id = (select auth.uid()));
$$;

create or replace function public.argo_confusion_candidates(p_limit integer default 40)
returns table (question_id uuid, concept text, n integer)
language sql
stable
security definer
set search_path = ''
as $$
  with top_pairs as (
    select uc.correct_concept, uc.chosen_concept, uc.n
    from public.user_confusions uc
    where uc.user_id = (select auth.uid())
    order by uc.n desc, uc.last_at desc
    limit 10
  ), concepts as (
    select correct_concept as concept, n from top_pairs
    union
    select chosen_concept, n from top_pairs
  )
  select distinct on (q.id) q.id, c.concept, c.n
  from concepts c
  join public.question_options o on lower(coalesce(o.concept, o.body)) = lower(c.concept)
  join public.questions q on q.id = o.question_id
  where q.status = 'published'
    and (q.owner_id is null or q.owner_id = (select auth.uid()))
  order by q.id, c.n desc
  limit least(greatest(p_limit, 1), 200);
$$;

-- Activation is a 20th answered bank question followed by another answer on a later
-- UTC date. The cohort is all non-admin accounts created in the last 30 days.
create function public.admin_study_activation()
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Admin required' using errcode = '42501'; end if;

  return (
    with cohort as (
      select id from public.profiles where role = 'user' and created_at >= now() - interval '30 days'
    ), answered as (
      select a.user_id, a.question_id, a.created_at
      from public.attempts a
      join cohort c on c.id = a.user_id
      where not a.omitted and a.kind <> 'daily'
    ), ranked as (
      select user_id, min(created_at) as first_answer,
        row_number() over (partition by user_id order by min(created_at), question_id) as answer_number
      from answered
      group by user_id, question_id
    ), milestones as (
      select r.user_id, r.first_answer as twentieth,
        exists (
          select 1 from answered a where a.user_id = r.user_id
           and (a.created_at at time zone 'UTC')::date > (r.first_answer at time zone 'UTC')::date
        ) as returned
      from ranked r
      where r.answer_number = 20
    )
    select jsonb_build_object(
      'new_users', (select count(*) from cohort),
      'answered_20', count(twentieth),
      'returned_after_20', count(*) filter (where returned)
    )
    from milestones
  );
end;
$$;
revoke all on function public.admin_study_activation() from public, anon;
grant execute on function public.admin_study_activation() to authenticated;

-- Follow a Daily question with up to five other questions in the same exam and system.
create function public.create_related_test(
  p_exam public.exam_type, p_system smallint, p_anchor uuid default null,
  p_prefer_harder boolean default false
)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_name text;
  v_ids uuid[];
  v_difficulty real;
begin
  if v_user is null then raise exception 'Not authenticated' using errcode = '42501'; end if;
  select short_name into v_name from public.systems where id = p_system;
  if p_prefer_harder and p_anchor is not null then
    select s.difficulty_b into v_difficulty
    from public.question_stats s
    join public.questions q on q.id = s.question_id
    where q.id = p_anchor and q.status = 'published' and q.owner_id is null
      and q.exam = p_exam and q.system_id = p_system;
  end if;

  select array_agg(c.question_id order by c.seen, c.harder desc, c.shuffle) into v_ids
  from (
    select r.question_id, r.seen,
      coalesce(st.difficulty_b > v_difficulty, false) as harder, random() as shuffle
    from private.pool_rows(v_user, p_exam, null, null, false) r
    left join public.question_stats st on st.question_id = r.question_id
    where r.system_id = p_system and r.question_id is distinct from p_anchor
    order by r.seen, harder desc, shuffle
    limit 5
  ) c;

  return private.insert_test(v_user, v_ids, 'custom', 'tutor', 'Daily practice · ' || v_name,
    jsonb_build_object('exam', p_exam, 'systems', array[p_system]), '{}'::jsonb, 90);
end;
$$;
revoke all on function public.create_related_test(public.exam_type, smallint, uuid, boolean) from public, anon;
grant execute on function public.create_related_test(public.exam_type, smallint, uuid, boolean) to authenticated;

-- New ranked challenges use Step 1. Keep already-scheduled challenges and their results.
create or replace function private.ensure_daily(p_day date)
returns public.daily_challenges
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.daily_challenges;
  v_q uuid;
begin
  select * into v from public.daily_challenges where day = p_day;
  if found then return v; end if;

  -- Prefer never-used eligible questions, then the least recently used.
  select q.id into v_q
  from public.questions q
  left join lateral (select max(dc.day) last_day from public.daily_challenges dc where dc.question_id = q.id) u on true
  where q.exam = 'step1' and q.is_daily_eligible and q.status = 'published' and q.owner_id is null
  order by u.last_day nulls first, hashtext(p_day::text || q.id::text)
  limit 1;

  if v_q is null then return null; end if;

  insert into public.daily_challenges (day, question_id) values (p_day, v_q)
  on conflict (day) do nothing;
  select * into v from public.daily_challenges where day = p_day;
  return v;
end;
$$;

create or replace function public.daily_today(p_guest uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := private.daily_day();
  v_dc public.daily_challenges;
  q public.questions;
  v_att public.daily_attempts;
  v_state text := 'none';
  v_payload jsonb := null;
begin
  v_dc := private.ensure_daily(v_day);
  if v_dc is null then
    return jsonb_build_object('day', v_day, 'available', false);
  end if;
  select * into q from public.questions where id = v_dc.question_id;
  v_att := private.daily_attempt_for(v_day, p_guest);

  if v_att.id is not null then
    v_state := case when v_att.submitted_at is null then 'started' else 'done' end;
  end if;

  if v_state = 'started' then
    v_payload := jsonb_build_object(
      'stem', q.stem, 'lead_in', q.lead_in, 'media', q.media,
      'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label, 'body', o.body) order by o.label)
                  from public.question_options o where o.question_id = q.id),
      'started_at', v_att.started_at,
      'elapsed_ms', (extract(epoch from (now() - v_att.started_at)) * 1000)::integer);
  elsif v_state = 'done' then
    v_payload := jsonb_build_object(
      'stem', q.stem, 'lead_in', q.lead_in, 'media', q.media,
      'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label, 'body', o.body) order by o.label)
                  from public.question_options o where o.question_id = q.id),
      'result', private.daily_result(v_att, v_dc.time_limit_s),
      'review', private.review_payload(q.id));
  end if;

  return jsonb_build_object(
    'day', v_day,
    'number', private.daily_number(v_day),
    'available', true,
    'exam', q.exam,
    'time_limit_s', v_dc.time_limit_s,
    'system', (select s.short_name from public.systems s where s.id = q.system_id),
    'discipline', (select d.name from public.disciplines d where d.id = q.discipline_id),
    'difficulty', q.author_difficulty,
    'state', v_state,
    'payload', v_payload,
    'players', private.daily_players(v_day),
    'pct_correct', private.daily_pct_correct(v_day),
    'next_reset', ((v_day + 1)::timestamp at time zone 'utc')
  );
end;
$$;

create or replace function public.admin_schedule_daily(p_day date, p_question uuid, p_time_limit smallint default 120)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  if p_day < private.daily_day() then raise exception 'Cannot reschedule past challenges'; end if;
  if p_day = private.daily_day() and exists (select 1 from public.daily_attempts where day = p_day) then
    raise exception 'Today''s challenge already has players';
  end if;
  if not exists (
    select 1 from public.questions q
    where q.id = p_question and q.exam = 'step1' and q.status = 'published' and q.owner_id is null
  ) then raise exception 'Choose a published Step 1 question'; end if;

  insert into public.daily_challenges (day, question_id, time_limit_s) values (p_day, p_question, p_time_limit)
  on conflict (day) do update set question_id = excluded.question_id, time_limit_s = excluded.time_limit_s;
end;
$$;
