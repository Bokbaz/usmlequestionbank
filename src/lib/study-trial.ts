import "server-only";
import { cache } from "react";
import { effectivePlan, getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TRIAL } from "@/lib/plans";

type Allowance = { questions_remaining: number; argo_sessions_remaining: number };

export const getStudyTrial = cache(async () => {
  const profile = await getProfile();
  if (!profile || effectivePlan(profile) !== "free") return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("study_trial_status");
  if (error || !data) throw new Error("Unable to load the study trial allowance.", { cause: error });
  const allowance = data as Allowance;
  return { questions: allowance.questions_remaining, sessions: allowance.argo_sessions_remaining };
});

export function trialArgoReady(trial: Awaited<ReturnType<typeof getStudyTrial>>) {
  return trial !== null && trial.questions > 0 && trial.sessions > 0;
}

export function argoBlockSize(trial: Awaited<ReturnType<typeof getStudyTrial>>, paidSize = 20) {
  return trial ? Math.min(TRIAL.blockSize, trial.questions) : paidSize;
}
