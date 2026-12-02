import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { welcomeDestination } from "@/lib/daily/practice";
import { WelcomeForm } from "./welcome-form";

export const metadata: Metadata = { title: "Welcome" };

export default async function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  const { profile } = await requireUser("/welcome");
  const { next: requested, error } = await searchParams;
  const next = welcomeDestination(requested);
  if (profile.onboarded) redirect(next);
  return (
    <div className="max-w-[620px]">
      <h1 className="heading text-4xl font-bold">Which exam are you studying for?</h1>
      <p className="mt-3 text-[16px] text-muted">We’ll use your choice to select practice questions. You can change it in Settings.</p>
      <div className="mt-8">
        <WelcomeForm next={next} error={typeof error === "string" ? error : undefined} />
      </div>
    </div>
  );
}
