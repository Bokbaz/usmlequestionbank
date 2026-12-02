import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { ArgoDemo } from "@/components/marketing/argo-demo";
import { Container, ContentPage, CtaBand, PageHero, Section } from "@/components/marketing/content";
import { Faq, type FaqItem } from "@/components/marketing/faq";
import { ReviewedBy } from "@/components/marketing/reviewed-by";
import { JsonLd } from "@/components/seo/json-ld";
import { LAUNCH_REVIEW } from "@/lib/public/authors";
import { TRIAL } from "@/lib/plans";
import { PRACTICE_PATH } from "@/lib/public/practice";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, drJanPerson, faqPage, webPage } from "@/lib/seo/schema";

// Reviewed by Dr Jan on 2 December 2026.
const REVIEW = LAUNCH_REVIEW;

// The interactive ARGO demo: a made-up student run through ARGO's real model and planner.
// /features/argo explains what ARGO is; this page lets visitors watch it work.

const PATH = "/features/argo/demo";
const TITLE = "ARGO Demo: Watch Adaptive USMLE Practice Work";
const DESCRIPTION =
  "Answer as a sample student and watch ARGO update weak topics, spaced retests, confusion drills and the next session. Simulated data, real ARGO model.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const FAQ: FaqItem[] = [
  {
    q: "Is this real student data?",
    a: "No. The sample student is made up: about forty simulated answers over three weeks. Nobody's real answers are shown on this page, and nothing you do here is saved.",
  },
  {
    q: "Is it the real ARGO?",
    a: "It runs the same update rules, concept ranking and session planner as ARGO in the app, in your browser. Two things are simplified: there are no peer statistics, so the distractor-trap label never appears, and the sample bank has 12 questions per topic.",
  },
  {
    q: "What is the readiness index?",
    a: "Mastery across organ systems, weighted by how much each counts on the exam, from 0 to 100. It shows whether practice is paying off. It is not a predicted USMLE score.",
  },
  {
    q: "How do I get this for my own answers?",
    a: `Create a free account: ARGO starts on your first answer. The free trial includes ${TRIAL.questions} questions and up to ${TRIAL.sessions} ARGO sessions; Full access is $48 once.`,
  },
];

export default function ArgoDemoPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "ARGO", path: "/features/argo" },
    { name: "Demo", path: PATH },
  ];
  return (
    <ContentPage>
      <PageHero
        crumbs={crumbs}
        eyebrow="Interactive demo · simulated data"
        title="Watch ARGO plan a student's next session"
        lead={
          <p>
            Answer questions as a sample student and watch ARGO react: accuracy, response time and confidence, the errors that repeat, weak topics, spaced retests,
            confusion drills and the next 20-question session it would build.
          </p>
        }
        note={<ReviewedBy review={REVIEW} />}
      >
        <p className="mt-8 flex gap-2.5 rounded-[10px] border border-gold/40 bg-gold-soft px-4 py-3 text-[14.5px] leading-relaxed">
          <Info className="mt-0.5 size-4 shrink-0 text-gold-ink" aria-hidden />
          <span>
            <strong>Simulated data.</strong> The student, the questions and the answers are made up for this demo. The model and planner are the code ARGO runs on real
            answers. Try it: pick how the student answers the question ARGO chose, then press <em>Record the answer</em>, or jump ahead in time to see memory fade.
          </span>
        </p>
        <div className="mt-8">
          <ArgoDemo />
        </div>
      </PageHero>

      <Section tone="surface" eyebrow="What you're seeing" title="Each panel, in the app">
        <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {[
            ["Next question", "ARGO's pick for the student's next question and why: a weak spot near 70% predicted success, a confusion drill, a retest that's due or a scout of an untried system."],
            ["Confidence vs accuracy", "In tutor mode and ARGO sessions you say how sure you were. Sure and wrong is labelled a misconception and counts for more than a plain gap."],
            ["Repeated errors", "Every miss gets a label (knowledge gap, second-guessing, rushed, forgetting and others), each with its own fix, so you can see patterns, not just a score."],
            ["Weak topics", "Mastery per topic from accuracy, question difficulty and time since you last saw it, with the reasons it's on the list."],
            ["Spaced retesting", "A memory estimate per topic. Correct answers spaced over days make it fade more slowly; misses bring the retest forward."],
            ["Next session", "The real planner's 20-question mix. In the app it becomes a block you can start in one click."],
          ].map(([t, d]) => (
            <div key={t} className="border-t border-border pt-4">
              <dt className="text-[17px] font-bold">{t}</dt>
              <dd className="mt-1.5 text-[15.5px] leading-relaxed text-muted">{d}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-[15px] text-muted">
          Read the full explanation on <Link href="/features/argo" className="font-semibold text-brand-strong underline-offset-4 hover:underline">how ARGO works</Link>, or try it on
          real questions with the <Link href={PRACTICE_PATH} className="font-semibold text-brand-strong underline-offset-4 hover:underline">free practice test</Link>.
        </p>
      </Section>

      <section className="border-t border-border bg-bg">
        <Container className="grid gap-12 py-20 lg:grid-cols-12">
          <h2 className="display text-[clamp(32px,3.6vw,52px)] font-bold lg:col-span-4">About the demo</h2>
          <div className="lg:col-span-8">
            <Faq items={FAQ} />
          </div>
        </Container>
      </section>

      <CtaBand
        title="Run ARGO on your own answers."
        body="Create a free account to save your progress and continue with personalized practice."
        primary={{ href: "/signup", label: "Create a free account" }}
        secondary={{ href: PRACTICE_PATH, label: "Free practice test" }}
      />

      <JsonLd graph={[breadcrumbs(crumbs), webPage({ path: PATH, name: `${TITLE} | Argonaut USMLE`, description: DESCRIPTION, crumbs, review: REVIEW }), faqPage(PATH, FAQ), drJanPerson()]} />
    </ContentPage>
  );
}
