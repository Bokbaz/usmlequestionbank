import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/metadata";

// Sign-in, sign-up and account recovery: useful to visitors, not to search results. The visual
// shells live in the route groups: (classic) for login and password recovery, (signup) for signup.
export const metadata: Metadata = { robots: NOINDEX };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
