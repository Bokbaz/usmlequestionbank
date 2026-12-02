import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { WelcomeForm } from "./welcome-form";

export const metadata: Metadata = { title: "Welcome" };

export default async function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  const { profile } = await requireUser("/welcome");
  const { next: requested } = await searchParams;
  const next = typeof requested === "string" && requested.startsWith("/study/daily-practice?")
    ? requested
    : "/dashboard";
  if (profile.onboarded) redirect(next);
  return (
    <div className="max-w-[620px]">
      <h1 className="heading text-4xl font-bold">Which exam are you studying for?</h1>
      <p className="mt-3 text-[16px] text-muted">We’ll use your choice to select practice questions. You can change it in Settings.</p>
      <div className="mt-8">
        <WelcomeForm next={next} />
      </div>
    </div>
  );
}
