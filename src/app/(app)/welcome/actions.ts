"use server";

import { redirect } from "next/navigation";
import { updateProfile } from "@/app/actions/profile";
import { welcomeDestination } from "@/lib/daily/practice";

export async function completeWelcome(formData: FormData) {
  const next = welcomeDestination(formData.get("next"));
  const exam = formData.get("exam");
  const welcome = `/welcome?${new URLSearchParams({ next })}`;

  if (exam !== "step1" && exam !== "step2ck") {
    redirect(`${welcome}&error=${encodeURIComponent("Choose Step 1 or Step 2 CK to continue.")}`);
  }
  const result = await updateProfile({ target_exam: exam, onboarded: true });
  if (result.error) redirect(`${welcome}&error=${encodeURIComponent(result.error)}`);
  redirect(next);
}
