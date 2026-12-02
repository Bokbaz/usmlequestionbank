import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FREE_FEATURES, OFFERS, formatUsd, planAllows, type PlanTier } from "@/lib/plans";

export function PricingTable({ currentPlan }: { currentPlan?: PlanTier }) {
  const unlocked = planAllows(currentPlan, "argo");
  const access = OFFERS.access;

  return (
    <>
      <div className="grid overflow-hidden rounded-[8px] border border-border lg:grid-cols-[0.85fr_1.15fr]">
        <section className="flex flex-col bg-surface p-6 sm:p-9">
          <h3 className="text-xl font-bold">Free trial</h3>
          <p className="mt-4"><span className="display text-[56px] font-bold">$0</span></p>
          <p className="mt-2 text-sm text-muted">No credit card required</p>
          <ul className="my-7 grid gap-3 text-[15px]">
            {FREE_FEATURES.map((feature) => (
              <li key={feature} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-brand-strong" aria-hidden />{feature}</li>
            ))}
          </ul>
          <Button asChild size="lg" variant="secondary" className="mt-auto self-start">
            <Link href={currentPlan ? "/dashboard" : "/signup"}>{currentPlan ? "Open dashboard" : "Start free"} <ArrowRight className="size-4" aria-hidden /></Link>
          </Button>
        </section>
        <section className="flex flex-col bg-ink p-6 text-on-ink sm:p-9">
          <h3 className="text-xl font-bold">Lifetime access</h3>
          <p className="mt-4"><span className="display text-[56px] font-bold text-signal">{formatUsd(access.amountUsd)}</span></p>
          <p className="mt-2 text-sm text-on-ink-muted">One payment for Step 1 and Step 2 CK</p>
          <ul className="my-7 grid gap-x-6 gap-y-3 text-[15px] sm:grid-cols-2">
            {access.features.map((feature) => (
              <li key={feature} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />{feature}</li>
            ))}
          </ul>
          <Button asChild size="lg" variant="ink" className="mt-auto self-start">
            <Link href={unlocked ? "/settings/billing" : "/checkout?offer=access"} prefetch={false}>
              {unlocked ? "Manage access" : "Get lifetime access"} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </section>
      </div>
      <p className="mt-5 text-sm opacity-85">Prices in USD. <Link href="/refunds" className="font-semibold underline underline-offset-3">Refund policy</Link></p>
    </>
  );
}
