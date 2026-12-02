import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { startRelatedPractice } from "@/app/actions/tests";
import { PageHeader, Panel } from "@/components/app/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { getTaxonomy } from "@/lib/argo/data";
import { requireUser } from "@/lib/auth";
import { dailyPracticePath } from "@/lib/daily/practice";
import { EXAMS } from "@/lib/exams";
import { getStudyTrial } from "@/lib/study-trial";
import { ClaimResult } from "./claim-result";

export const metadata: Metadata = { title: "Practice today’s topic" };

export default async function DailyPracticePage({ searchParams }: PageProps<"/study/daily-practice">) {
  const params = await searchParams;
  const exam = params.exam === "step2ck" ? "step2ck" : "step1";
  const system = typeof params.system === "string" ? params.system : "";
  const reference = typeof params.reference === "string" ? params.reference : "";
  const harder = params.harder === "1";
  const next = dailyPracticePath({ exam, system, reference, harder });
  const { profile } = await requireUser(next);
  if (!profile.onboarded) redirect(`/welcome?next=${encodeURIComponent(next)}`);
  const [taxonomy, trial] = await Promise.all([getTaxonomy(), getStudyTrial()]);
  const topic = taxonomy.systems.find((s) => s.slug === system);
  if (!topic) redirect("/qbank");
  if (trial?.questions === 0) redirect("/study/upgrade");

  const count = Math.min(5, trial?.questions ?? 5);
  return (
    <>
      {/^\d{4}-\d{2}-\d{2}$/.test(reference) && <ClaimResult />}
      <PageHeader eyebrow={EXAMS[exam].name} title={`Practice ${topic.short_name}`} description="Follow today’s question with a short tutor block and instant explanations." />
      <Panel className="max-w-[620px] p-5 sm:p-7">
        <p className="font-bold">Up to {count} related {count === 1 ? "question" : "questions"}</p>
        <p className="mt-2 text-sm text-muted">{trial ? `${trial.questions} trial questions remaining. No credit card needed.` : "Tutor mode · See the explanation after each answer."}</p>
        <form action={startRelatedPractice} className="mt-5">
          <input type="hidden" name="exam" value={exam} />
          <input type="hidden" name="system" value={system} />
          <input type="hidden" name="reference" value={reference} />
          <input type="hidden" name="harder" value={harder ? "1" : "0"} />
          <SubmitButton size="lg">Start related practice <ArrowRight className="size-4" aria-hidden /></SubmitButton>
        </form>
      </Panel>
    </>
  );
}
