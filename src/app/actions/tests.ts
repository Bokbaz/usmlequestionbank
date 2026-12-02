"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getTaxonomy } from "@/lib/argo/data";
import { planSession, type Candidate } from "@/lib/argo/planner";
import type { ConceptRow } from "@/lib/argo/insights";
import { effectivePlan, getProfile } from "@/lib/auth";
import { planAllows, TRIAL } from "@/lib/plans";
import { argoBlockSize, getStudyTrial, trialArgoReady } from "@/lib/study-trial";

export type CreateTestInput = {
  mode: "tutor" | "timed" | "untimed";
  count: number;
  exam?: "step1" | "step2ck" | "step3" | null;
  systems?: number[];
  disciplines?: number[];
  competencies?: number[];
  pool?: string[];
  nuggetsOnly?: boolean;
  secondsPerQuestion?: number;
  name?: string | null;
};

type TestCreation = { error?: string; id?: string; trialEnded?: boolean };

export async function createTest(input: CreateTestInput): Promise<TestCreation> {
  if (!Number.isFinite(input.count)) return { error: "Choose a block size between 1 and 40 questions." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_test", {
    p_mode: input.mode,
    p_count: Math.max(1, Math.min(40, Math.round(input.count))),
    p_name: input.name ?? null,
    p_exam: input.exam ?? null,
    p_systems: input.systems?.length ? input.systems : null,
    p_disciplines: input.disciplines?.length ? input.disciplines : null,
    p_competencies: input.competencies?.length ? input.competencies : null,
    p_topics: null,
    p_pool: input.pool?.length ? input.pool : ["unused"],
    p_nuggets_only: Boolean(input.nuggetsOnly),
    p_seconds_per_question: input.secondsPerQuestion ?? 90,
  });
  if (error) return {
    error: error.message.includes("No questions") ? "No questions match these filters. Widen the selection." : error.message,
    trialEnded: error.code === "P0050",
  };
  return { id: data as string };
}

export async function quickStart(formData: FormData) {
  const mode = (formData.get("mode") as CreateTestInput["mode"]) ?? "tutor";
  const count = Number(formData.get("count") ?? 10);
  const profile = await getProfile();
  const exam = profile?.target_exam ?? null;
  const name = formData.get("diagnostic") === "true" ? "Diagnostic block" : null;
  let res = await createTest({ mode, count, exam, name, pool: ["unused"] });
  if (res.trialEnded) redirect("/study/upgrade");
  if (!res.id) res = await createTest({ mode, count, exam, name, pool: ["all"] });
  if (res.trialEnded) redirect("/study/upgrade");
  if (!res.id) redirect(`/qbank?error=${encodeURIComponent(res.error ?? "Unable to start a block.")}`);
  redirect(`/test/${res.id}`);
}

export async function startRelatedPractice(formData: FormData) {
  const exam = formData.get("exam") === "step2ck" ? "step2ck" : "step1";
  const slug = String(formData.get("system") ?? "");
  const taxonomy = await getTaxonomy();
  const system = taxonomy.systems.find((s) => s.slug === slug);
  if (!system) redirect("/qbank");
  const reference = String(formData.get("reference") ?? "");
  let anchor: string | null = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(reference)) {
    const { data } = await createAdminClient().from("daily_challenges").select("question_id").eq("day", reference).maybeSingle();
    anchor = data?.question_id ?? null;
  } else if (exam === "step2ck" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(reference)) {
    anchor = reference;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_related_test", {
    p_exam: exam,
    p_system: system.id,
    p_anchor: anchor,
    p_prefer_harder: formData.get("harder") === "1",
  });
  if (error?.code === "P0050") redirect("/study/upgrade");
  if (error) redirect(`/qbank?error=${encodeURIComponent(error.message)}`);
  redirect(`/test/${data}`);
}

export async function createTestFromIds(ids: string[], name: string, mode: "tutor" | "timed" = "tutor"): Promise<TestCreation> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_test_from_ids", {
    p_ids: ids.slice(0, 40),
    p_kind: "custom",
    p_mode: mode,
    p_name: name,
    p_meta: {},
    p_seconds_per_question: 90,
  });
  if (error) return { error: error.message, trialEnded: error.code === "P0050" };
  return { id: data as string };
}

export async function startArgoSession(formData: FormData) {
  const [profile, trial] = await Promise.all([getProfile(), getStudyTrial()]);
  if (!profile) redirect("/login?next=/argo");
  if (!trialArgoReady(trial) && !planAllows(effectivePlan(profile), "argo")) redirect("/study/upgrade");
  const requested = Number(formData.get("size") ?? 20);
  const size = trial
    ? argoBlockSize(trial, TRIAL.blockSize)
    : Math.max(5, Math.min(40, Number.isFinite(requested) ? Math.round(requested) : 20));
  const mode = formData.get("mode") === "timed" ? "timed" : "tutor";

  const supabase = await createClient();
  const [candidates, concepts, ability, confusion, taxonomy] = await Promise.all([
    supabase.rpc("argo_candidates"),
    supabase.from("user_concepts").select("dim, ref_id, delta, n, n_correct, streak, half_life, misconceptions, last_seen_at, last_correct_at"),
    supabase.from("user_ability").select("theta").maybeSingle(),
    supabase.rpc("argo_confusion_candidates", { p_limit: 60 }),
    getTaxonomy(),
  ]);
  const plan = planSession({
    candidates: (candidates.data ?? []) as Candidate[],
    concepts: (concepts.data ?? []) as ConceptRow[],
    theta: ability.data?.theta ?? 0,
    taxonomy,
    confusionIds: ((confusion.data ?? []) as { question_id: string }[]).map((r) => r.question_id),
    size,
    exam: profile.target_exam,
  });
  if (!plan.items.length) redirect("/argo?error=bank");

  const { data: testId, error } = await supabase.rpc("create_test_from_ids", {
    p_ids: plan.items.map((i) => i.questionId),
    p_kind: "argo",
    p_mode: mode,
    p_name: `ARGO session · ${plan.targets[0]?.name ?? "calibration"}`,
    p_meta: {
      mix: plan.mix,
      targets: plan.targets.slice(0, 4).map((t) => t.name),
      session_plan: { items: plan.items, targets: plan.targets, mix: plan.mix, shortfall: plan.shortfall },
      baseline: { theta: ability.data?.theta ?? 0, targets: plan.targets.map((t) => ({ name: t.name, mastery: t.mastery })) },
    },
    p_seconds_per_question: 90,
  });
  if (error?.code === "P0050" || error?.code === "P0053") redirect("/study/upgrade");
  if (error) redirect(`/argo?error=${encodeURIComponent(error.message)}`);
  redirect(`/test/${testId}`);
}

export async function deleteTest(id: string) {
  const supabase = await createClient();
  await supabase.from("tests").delete().eq("id", id);
}

// One-click practice on a single concept (from ARGO weakness lists).
export async function drillConcept(formData: FormData) {
  const dim = String(formData.get("dim"));
  const ref = Number(formData.get("ref"));
  const name = String(formData.get("name") ?? "concept");
  const supabase = await createClient();
  const base = {
    p_mode: "tutor",
    p_count: 10,
    p_name: `Drill · ${name}`,
    p_exam: null,
    p_systems: dim === "system" ? [ref] : null,
    p_disciplines: dim === "discipline" ? [ref] : null,
    p_competencies: dim === "competency" ? [ref] : null,
    p_topics: dim === "topic" ? [ref] : null,
    p_nuggets_only: false,
    p_seconds_per_question: 90,
  };
  let res = await supabase.rpc("create_test", { ...base, p_pool: ["unused", "incorrect"] });
  if (res.error?.code !== "P0050" && res.error) res = await supabase.rpc("create_test", { ...base, p_pool: ["all"] });
  if (res.error?.code === "P0050") redirect("/study/upgrade");
  if (res.error) redirect(`/argo?error=${encodeURIComponent("No questions available for that concept yet.")}`);
  redirect(`/test/${res.data}`);
}

// Retest topics whose memory is fading (spaced retrieval practice).
export async function retestTopics(formData: FormData) {
  const topics = String(formData.get("topics") ?? "")
    .split(",")
    .map(Number)
    .filter(Boolean);
  if (!topics.length) redirect("/argo");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_test", {
    p_mode: "tutor",
    p_count: 10,
    p_name: "Spaced retest",
    p_exam: null,
    p_systems: null,
    p_disciplines: null,
    p_competencies: null,
    p_topics: topics,
    p_pool: ["all"],
    p_nuggets_only: false,
    p_seconds_per_question: 90,
  });
  if (error?.code === "P0050") redirect("/study/upgrade");
  if (error) redirect(`/argo?error=${encodeURIComponent(error.message)}`);
  redirect(`/test/${data}`);
}
