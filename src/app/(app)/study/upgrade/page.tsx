import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PageHeader, Panel } from "@/components/app/page-header";
import { BarList } from "@/components/charts/bar-list";
import { Button } from "@/components/ui/button";
import { getInsights } from "@/lib/argo/data";
import { effectivePlan, requireUser } from "@/lib/auth";
import { REFUND_DAYS, REFUND_MAX_ANSWERED } from "@/lib/legal";
import { formatUsd, OFFERS } from "@/lib/plans";
import { getStudyTrial } from "@/lib/study-trial";
import { pct } from "@/lib/utils";

export const metadata: Metadata = { title: "Continue your study plan" };

export default async function UpgradePage() {
  const { profile } = await requireUser("/study/upgrade");
  if (effectivePlan(profile) === "argo") redirect("/argo");
  const [insights, trial] = await Promise.all([getInsights(), getStudyTrial()]);
  const systems = insights.systems
    .filter((system) => system.accuracy != null)
    .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0) || b.n - a.n)
    .slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow="Your personalized study plan"
        title="Keep working on your weak spots"
        description={trial?.questions === 0
          ? "You’ve used your 50 trial questions. Pick up where you left off with lifetime access."
          : trial?.sessions === 0
            ? "You’ve used your three trial ARGO sessions. Lifetime access unlocks unlimited adaptive sessions."
            : "Lifetime access gives ARGO more questions to target the topics you need to practice."}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel className="p-5 sm:p-7">
          <h2 className="text-xl font-bold">What your answers show so far</h2>
          <dl className="my-5 flex flex-wrap gap-x-10 gap-y-3">
            <div><dt className="text-sm text-muted">Questions answered</dt><dd className="tabular text-2xl font-bold">{insights.totals.answered}</dd></div>
            <div><dt className="text-sm text-muted">First-attempt accuracy</dt><dd className="tabular text-2xl font-bold">{pct(insights.totals.accuracy)}</dd></div>
          </dl>
          {systems.length > 0 && (
            <BarList title="Suggested areas to practice" rows={systems.map((s) => ({ label: s.name, value: s.accuracy, n: s.n }))} />
          )}
          <p className="mt-5 text-sm text-muted">These estimates are provisional and reflect only the topics you’ve practiced.</p>
          <Link href="/argo" className="mt-4 inline-block text-sm font-semibold text-brand-strong underline underline-offset-3">View your analytics</Link>
        </Panel>
        <Panel className="bg-ink p-5 text-on-ink sm:p-7">
          <h2 className="text-xl font-bold">Lifetime access</h2>
          <p className="mt-3 text-5xl font-bold tracking-tight">{formatUsd(OFFERS.access.amountUsd)}</p>
          <p className="mt-2 text-sm text-on-ink-muted">One payment for Step 1 and Step 2 CK.</p>
          <ul className="my-5 grid gap-2 text-sm">
            <li>Every question in both banks</li>
            <li>Unlimited adaptive ARGO sessions</li>
            <li>The complete medical library</li>
          </ul>
          <Button asChild size="lg" variant="ink" className="w-full whitespace-normal text-center">
            <Link href="/checkout?offer=access">Get lifetime access <ArrowRight className="size-4 shrink-0" aria-hidden /></Link>
          </Button>
          <p className="mt-4 text-xs leading-relaxed text-on-ink-muted">
            <Link href="/refunds" className="underline underline-offset-3">{REFUND_DAYS}-day refund policy</Link> when you’ve answered fewer than {REFUND_MAX_ANSWERED} questions since purchase.
          </p>
        </Panel>
      </div>
      <Button asChild variant="secondary" className="mt-6">
        <Link href={trial?.questions ? "/qbank" : "/dashboard"}>{trial?.questions ? `Use ${trial.questions} remaining trial questions` : "Back to dashboard"}</Link>
      </Button>
    </>
  );
}
