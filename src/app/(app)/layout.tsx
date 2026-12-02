import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClaimPractice } from "@/components/app/claim-practice";
import { MobileTopbar, Sidebar } from "@/components/app/sidebar";
import { effectivePlan, getProfile, getUser } from "@/lib/auth";
import { NOINDEX } from "@/lib/seo/metadata";

// Private study area: never in search results (and anonymous requests redirect to /login).
export const metadata: Metadata = { robots: NOINDEX };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const profile = await getProfile();
  const shellUser = {
    name: profile?.display_name || user.email?.split("@")[0] || "Argonaut",
    email: user.email ?? "",
    plan: effectivePlan(profile),
    isAdmin: profile?.role === "admin",
    streak: profile?.daily_streak ?? 0,
  };
  return (
    <div className="flex min-h-svh bg-bg">
      <ClaimPractice />
      <Sidebar user={shellUser} />
      <div className="min-w-0 flex-1">
        <MobileTopbar user={shellUser} />
        <main className="mx-auto w-full max-w-[1240px] px-5 pb-20 pt-8 md:px-8 lg:pt-10">{children}</main>
      </div>
    </div>
  );
}
