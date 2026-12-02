import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { QuestionView } from "@/components/practice/question-view";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { dailyPracticePath } from "@/lib/daily/practice";
import { EXAMS } from "@/lib/exams";
import { getPublicQuestion, getPublicQuestions } from "@/lib/public/content";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, webPage } from "@/lib/seo/schema";

const PATH = "/daily/step-2-ck";
const TITLE = "USMLE Step 2 CK Question of the Day – Free Daily Practice";
const DESCRIPTION = "Try a free USMLE Step 2 CK clinical question each day. Check your answer, read the explanation and practice five related questions.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });
export const revalidate = 60;

export default async function Step2DailyPage() {
  const available = (await getPublicQuestions()).filter((q) => q.exam === "step2ck" && q.free);
  const today = new Date();
  const day = Math.floor(today.getTime() / 86_400_000);
  const pick = available.length ? available[day % available.length] : null;
  const question = pick ? await getPublicQuestion(EXAMS.step2ck.slug, pick.code) : null;
  const practice = question ? dailyPracticePath({ exam: "step2ck", system: question.system.slug, reference: question.id }) : null;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Step 2 CK Question of the Day", path: PATH }];

  return (
    <>
      <header className="mb-8">
        <p className="eyebrow text-brand-strong">{today.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}</p>
        <h1 className="display mt-4 text-[clamp(34px,4.4vw,56px)] font-bold">USMLE Step 2 CK Question of the Day</h1>
        <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-muted">Practice one clinical vignette and see the reasoning behind every answer choice. A different question appears daily at midnight UTC.</p>
        <Link href="/daily" className="mt-4 inline-block text-sm font-semibold text-brand-strong underline underline-offset-3">Studying for Step 1?</Link>
      </header>
      {question && practice ? (
        <article className="rounded-[8px] border border-border bg-surface p-5 sm:p-8">
          <h2 className="mb-4 text-sm font-semibold text-brand-strong">{question.system.short}</h2>
          <QuestionView key={question.id} q={question} headingLevel={3} afterAnswer={
            <div className="rounded-[8px] bg-brand-soft p-5">
              <h3 className="font-bold">How well do you know this topic?</h3>
              <p className="mt-1 text-sm text-muted">Keep practicing {question.system.short}. Free to start, no credit card needed.</p>
              <Button asChild className="mt-4">
                <Link href={`/signup?next=${encodeURIComponent(practice)}`}>Practice 5 related questions <ArrowRight className="size-4" aria-hidden /></Link>
              </Button>
            </div>
          } />
        </article>
      ) : <p className="text-muted">Today’s question is unavailable. Try <Link href={EXAMS.step2ck.freePath} className="font-semibold text-brand-strong underline underline-offset-3">free Step 2 CK practice questions</Link>.</p>}
      <JsonLd graph={[breadcrumbs(crumbs), webPage({ path: PATH, name: TITLE, description: DESCRIPTION, crumbs })]} />
    </>
  );
}
