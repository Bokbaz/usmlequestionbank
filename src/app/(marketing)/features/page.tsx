import { ContentPage, CtaBand, LinkRows, PageHero, Section } from "@/components/marketing/content";
import { ReviewedBy } from "@/components/marketing/reviewed-by";
import { JsonLd } from "@/components/seo/json-ld";
import { LAUNCH_REVIEW } from "@/lib/public/authors";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, drJanPerson, itemList, webPage } from "@/lib/seo/schema";

// Reviewed by Dr Jan on 2 December 2026.
const REVIEW = LAUNCH_REVIEW;

const PATH = "/features";
const TITLE = "Argonaut USMLE Features";
const DESCRIPTION = "What Argonaut does for USMLE Step 1 and Step 2 CK: ARGO adaptive practice, performance analytics, spaced repetition, an exam-style simulator, flashcards and a high-yield library.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const FEATURES = [
  { href: "/features/argo", title: "ARGO adaptive learning", body: "Plans each session from 16 data points on every answer: weak topics, mix-ups and what's due for review." },
  { href: "/features/argo/demo", title: "ARGO interactive demo", body: "Answer as a sample student and watch the plan change. No account needed." },
  { href: "/features/performance-analytics", title: "Performance analytics", body: "Accuracy by system, discipline and physician task against other students, plus pace and why you missed." },
  { href: "/features/spaced-repetition", title: "Spaced repetition", body: "A memory estimate for every topic, with missed questions brought back after a gap." },
  { href: "/features/exam-simulator", title: "Exam simulator", body: "Timed blocks at exam pace with marking, strike-out, highlighting, lab values, a calculator and notes." },
  { href: "/features/flashcards", title: "Flashcards", body: "One click turns an answered question into a card on an Anki-style schedule." },
  { href: "/features/medical-library", title: "Medical library", body: "Short, medically reviewed chapters on every topic the bank tests, linked from explanations." },
];

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Features", path: PATH },
];

export default function FeaturesPage() {
  return (
    <ContentPage>
      <PageHero
        crumbs={crumbs}
        eyebrow="Features"
        title="Everything in Argonaut, one page at a time"
        lead={<p>Each page shows the feature working, how it works, and what it doesn&apos;t do. Everything below is included in full access for a single $48 payment.</p>}
        note={<ReviewedBy review={REVIEW} />}
      />
      <Section eyebrow="Features" title="Study tools">
        <LinkRows items={FEATURES} />
      </Section>
      <Section tone="surface" eyebrow="Try before you sign up" title="Free ways in">
        <LinkRows
          items={[
            { href: "/free-usmle-practice-test", title: "Free USMLE practice test", body: "5, 10 or 20 questions, tutor or timed, results by subject. No account." },
            { href: "/usmle-questions-by-subject", title: "Free questions by subject", body: "Practice questions grouped by system and discipline" },
            { href: "/library", title: "Free Library chapters", body: "High-yield chapters you can read without an account" },
          ]}
        />
      </Section>
      <CtaBand
        title="Try it on your own answers."
        body="Create a free account to save your progress and continue with personalized practice."
        primary={{ href: "/signup", label: "Create a free account" }}
        secondary={{ href: "/free-usmle-practice-test", label: "Free practice test" }}
      />
      <JsonLd graph={[breadcrumbs(crumbs), webPage({ path: PATH, name: `${TITLE} | Argonaut USMLE`, description: DESCRIPTION, crumbs, review: REVIEW }), drJanPerson(), itemList(PATH, "Argonaut USMLE features", FEATURES.map((f) => ({ name: f.title, path: f.href })))]} />
    </ContentPage>
  );
}
