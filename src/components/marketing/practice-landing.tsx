import Link from "next/link";
import { BarChart3, Check, Clock, Flag, ListChecks, Timer } from "lucide-react";
import { Container, ContentPage, CtaBand, FactSheet, LinkRows, PageHero, Section, SourceNote } from "@/components/marketing/content";
import { Faq, type FaqItem } from "@/components/marketing/faq";
import { PracticeSetup, type SetupSubject } from "@/components/practice/practice-setup";
import { ReviewedBy } from "@/components/marketing/reviewed-by";
import { JsonLd } from "@/components/seo/json-ld";
import { LAUNCH_REVIEW } from "@/lib/public/authors";
import { EXAMS, OFFICIAL_CHECKED, type ExamKey } from "@/lib/exams";
import { getBankStats, getHubData, getPublicQuestions } from "@/lib/public/content";
import { indexableHubs } from "@/lib/public/hub-status";
import { HUBS } from "@/lib/public/hubs";
import { PRACTICE_PATH } from "@/lib/public/practice";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, drJanPerson, faqPage, webPage } from "@/lib/seo/schema";

// The three practice test pages were reviewed by Dr Jan on 2 December 2026.
const REVIEW = LAUNCH_REVIEW;

// The free practice test landing pages: /free-usmle-practice-test and one per exam. These are
// for people who want to sit a short test (a block, a timer, a score at the end), as opposed to
// /free-usmle-practice-questions, which is a library of individual questions to browse.

type Variant = "all" | ExamKey;

const PATHS: Record<Variant, string> = {
  all: PRACTICE_PATH,
  step1: "/free-usmle-step-1-practice-test",
  step2ck: "/free-usmle-step-2-ck-practice-test",
};

const COPY: Record<Variant, { title: string; h1: string; description: string; eyebrow: string; angle: string }> = {
  all: {
    title: "Free USMLE Practice Test: Step 1 and Step 2 CK",
    h1: "Free USMLE practice test",
    description:
      "Take a free USMLE practice test online: Step 1 or Step 2 CK, mixed or by subject, 5 to 20 questions, tutor or timed. No account needed. Results by subject.",
    eyebrow: "Step 1 and Step 2 CK · no account needed",
    angle: "Pick the exam, a subject or a mixed block, and how many questions. Your results show accuracy by subject, the topics to review and a full explanation for every question.",
  },
  step1: {
    title: "Free USMLE Step 1 Practice Test, Tutor or Timed",
    h1: "Free USMLE Step 1 practice test",
    description:
      "Take a free Step 1 practice test: 5, 10 or 20 exam-style questions, mixed or by subject, timed at 90 seconds a question or in tutor mode. No signup needed.",
    eyebrow: "USMLE Step 1 · no account needed",
    angle: "Step 1 questions ask why: the mechanism behind a finding, the cause of a disease, how a drug works. Sit a short block, then see where you lost marks.",
  },
  step2ck: {
    title: "Free USMLE Step 2 CK Practice Test, Tutor or Timed",
    h1: "Free USMLE Step 2 CK practice test",
    description:
      "Take a free Step 2 CK practice test: 5, 10 or 20 clinical questions on diagnosis and management, mixed or by subject, tutor or timed. No signup needed.",
    eyebrow: "USMLE Step 2 CK · no account needed",
    angle: "Step 2 CK questions ask what you'd do: the likeliest diagnosis, the next best step, the right treatment. Sit a short block, then see which decisions cost you marks.",
  },
};

export function practiceMetadata(variant: Variant) {
  const c = COPY[variant];
  return pageMetadata({ title: { absolute: `${c.title} | Argonaut` }, description: c.description, path: PATHS[variant] });
}

const MIN_SUBJECT_QUESTIONS = 5;

export async function PracticeLanding({ variant }: { variant: Variant }) {
  const c = COPY[variant];
  const path = PATHS[variant];
  const exams: ExamKey[] = variant === "all" ? ["step1", "step2ck"] : [variant];
  const [pool, stats, statuses] = await Promise.all([getPublicQuestions(), getBankStats(), indexableHubs()]);
  const counts = { step1: pool.filter((q) => q.exam === "step1").length, step2ck: pool.filter((q) => q.exam === "step2ck").length };

  // Subjects with enough free questions for at least a five-question block.
  const subjects: Record<ExamKey, SetupSubject[]> = { step1: [], step2ck: [] };
  await Promise.all(
    HUBS.filter((h) => h.ready !== false && exams.includes(h.exam)).map(async (h) => {
      const d = await getHubData(h.filter);
      if (d.free >= MIN_SUBJECT_QUESTIONS) subjects[h.exam].push({ key: h.key, label: h.label, free: d.free });
    }),
  );
  for (const k of exams) subjects[k].sort((a, b) => a.label.localeCompare(b.label));
  const poolTotal = exams.reduce((n, k) => n + counts[k], 0);

  const crumbs =
    variant === "all"
      ? [
          { name: "Home", path: "/" },
          { name: "Free USMLE practice test", path },
        ]
      : [
          { name: "Home", path: "/" },
          { name: "Free USMLE practice test", path: PRACTICE_PATH },
          { name: `Free ${EXAMS[variant].name} practice test`, path },
        ];

  const faq: FaqItem[] = [
    {
      q: "Is the practice test really free?",
      a: `Yes. Every block is free and needs no account or card. Questions come from the ${poolTotal.toLocaleString("en-US")} free questions on Argonaut${variant === "all" ? "" : ` for ${EXAMS[variant].name}`}, each with a full explanation.`,
    },
    {
      q: "How is this different from your free practice questions?",
      a: "The [free practice questions](/free-usmle-practice-questions) are a library: open any question and answer it on its own page. The practice test puts several into a block, with a timer if you want one, and scores the block at the end by subject.",
    },
    {
      q: "Are these real USMLE questions?",
      a: "No. They're original exam-style questions written to the NBME Item-Writing Guide and approved by a clinician before going live. For real retired items, use the free official sample questions on usmle.org.",
    },
    {
      q: "Does my score predict my USMLE result?",
      a: "No. A block of 5 to 20 questions is a snapshot. Use it to find topics to review, not to judge readiness. The NBME's own self-assessments are the closest thing to a score estimate.",
    },
    {
      q: "Can I save my results?",
      a: "Yes. Create a free account in the same browser after a block and it's saved to your history, where ARGO starts using it to plan what you practice next.",
    },
    {
      q: "How long do I get per question in timed mode?",
      a: `90 seconds, the pace of the real exam: ${EXAMS.step1.official.minutesPerBlock}-minute blocks of about 20 questions since May 2026. A 10-question block gives you 15 minutes.`,
    },
  ];

  return (
    <ContentPage>
      <PageHero
        crumbs={crumbs}
        eyebrow={c.eyebrow}
        title={c.h1}
        lead={
          <>
            <p>
              Take a free {variant === "all" ? "USMLE" : EXAMS[variant].long} practice test online, with no account: choose {variant === "all" ? "Step 1 or Step 2 CK, " : ""}a subject or a mixed
              block, 5, 10 or 20 questions, and tutor or timed mode.
            </p>
            <p className="mt-3">{c.angle}</p>
          </>
        }
        note={
          <>
            {poolTotal.toLocaleString("en-US")} free questions in the pool. New free questions join as Daily Challenges finish. <ReviewedBy review={REVIEW} />
          </>
        }
      >
        <PracticeSetup exams={exams} subjects={subjects} pool={counts} />
      </PageHero>

      <Section eyebrow="What you get" title="A short block, scored like a real one">
        <ul className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: ListChecks, t: "Exam-style vignettes", b: "One best answer from five or more, with the same question format as the exam." },
            { icon: Timer, t: "Tutor or timed", b: "Read each explanation as you go, or sit the block at 90 seconds a question and review at the end." },
            { icon: Flag, t: "Flag and move around", b: "Flag questions to come back to, jump between them, cross out answers you've ruled out." },
            { icon: BarChart3, t: "Results by subject", b: "Accuracy, time, performance by organ system, the topics you missed and the Library chapters to read." },
          ].map(({ icon: Icon, t, b }) => (
            <li key={t} className="rounded-[12px] border border-border bg-surface p-5">
              <Icon className="size-5 text-brand-strong" aria-hidden />
              <p className="mt-3 text-[16.5px] font-bold">{t}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{b}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" eyebrow="The real exam" title="How a block compares to test day">
        <div className="grid gap-8 md:grid-cols-2">
          {exams.map((k) => {
            const o = EXAMS[k].official;
            return (
              <div key={k}>
                <h3 className="text-[17px] font-bold">{EXAMS[k].long}</h3>
                <FactSheet
                  className="mt-4"
                  rows={[
                    ["Questions", `about ${o.items}`],
                    ["Blocks", `${o.blocks} × ${o.minutesPerBlock} minutes`],
                    ["Per block", `${o.itemsPerBlock} questions`],
                    ["Testing day", `up to ${o.dayHours} hours`],
                    ["Format since", o.since],
                  ]}
                />
              </div>
            );
          })}
        </div>
        <SourceNote className="mt-6">
          From usmle.org, checked {OFFICIAL_CHECKED}. A timed block here uses the same pace (90 seconds a question) but is shorter, and its score is not scaled like a
          USMLE score.
        </SourceNote>
      </Section>

      <Section eyebrow="Keep going" title="More free practice">
        <LinkRows
          items={[
            ...exams.map((k) => ({ href: EXAMS[k].freePath, title: `Free ${EXAMS[k].name} questions`, body: `${stats.exams[k].free} questions to browse by organ system` })),
            ...(variant === "all"
              ? exams.map((k) => ({ href: PATHS[k], title: `Free ${EXAMS[k].name} practice test`, body: `${counts[k]} questions in the ${EXAMS[k].name} pool` }))
              : [{ href: PRACTICE_PATH, title: "Free USMLE practice test", body: "Step 1 and Step 2 CK on one page" }]),
            ...statuses
              .filter((s) => exams.includes(s.hub.exam))
              .slice(0, 6)
              .map(({ hub: h, total }) => ({ href: h.path, title: h.h1.replace(/^USMLE /, ""), body: `${total} questions in the bank` })),
            { href: "/daily", title: "Daily USMLE Challenge", body: "One hard question a day, with a leaderboard" },
            { href: "/features/argo/demo", title: "See ARGO in action", body: "How adaptive practice plans your next session, with sample data" },
          ]}
        />
      </Section>

      <section className="border-t border-border bg-bg">
        <Container className="grid gap-12 py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-[clamp(32px,3.6vw,52px)] font-bold">Questions about the practice test</h2>
            <ul className="mt-6 grid gap-2 text-[14.5px] text-muted">
              <li className="flex items-center gap-2">
                <Check className="size-4 text-brand-strong" strokeWidth={3} aria-hidden /> Written by the Argonaut editorial team
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 text-brand-strong" aria-hidden /> Exam format checked {OFFICIAL_CHECKED}
              </li>
            </ul>
            <SourceNote className="mt-4">
              How questions are written and reviewed: <Link href="/editorial-policy">editorial policy</Link>.
            </SourceNote>
          </div>
          <div className="lg:col-span-8">
            <Faq items={faq} />
          </div>
        </Container>
      </section>

      <CtaBand
        title="Save every block. Practice what you miss."
        body="Create a free account to save your progress and continue with personalized practice. Full access to both banks is $48 once."
        primary={{ href: "/signup", label: "Create a free account" }}
        secondary={{ href: "/features/argo/demo", label: "See ARGO in action" }}
      />

      <JsonLd graph={[breadcrumbs(crumbs), webPage({ path, name: `${c.title} | Argonaut`, description: c.description, crumbs, review: REVIEW }), faqPage(path, faq), drJanPerson()]} />
    </ContentPage>
  );
}
