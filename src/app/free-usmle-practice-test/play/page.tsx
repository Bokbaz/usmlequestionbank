import type { Metadata } from "next";
import { GuestPracticeLoader } from "@/components/practice/guest-practice-loader";
import { PRACTICE_COUNTS, type PracticeExam, type PracticeMode } from "@/lib/public/practice";
import { NOINDEX } from "@/lib/seo/metadata";

// The free practice test player. Not a landing page: every visit starts a new random block, so it
// stays out of search (the landing pages are /free-usmle-practice-test and the per-exam pages).
export const metadata: Metadata = {
  title: "Free practice test",
  robots: NOINDEX,
  alternates: { canonical: "/free-usmle-practice-test" },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PlayPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const exam: PracticeExam = one(sp.exam) === "step2ck" ? "step2ck" : "step1";
  const n = Number(one(sp.n));
  const count = (PRACTICE_COUNTS as readonly number[]).includes(n) ? n : 10;
  const mode: PracticeMode = one(sp.mode) === "timed" ? "timed" : "tutor";
  const subject = one(sp.subject)?.slice(0, 80) || null;
  // A new key (any change in the query, including the "r" a fresh block adds) remounts the player.
  const key = JSON.stringify(sp);
  return <GuestPracticeLoader key={key} exam={exam} count={count} mode={mode} subject={subject} />;
}
