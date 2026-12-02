import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArgoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/marketing/site-header";
import { TimingTower } from "@/components/marketing/timing-tower";
import { Telemetry } from "@/components/marketing/telemetry";
import { Reveal } from "@/components/marketing/reveal";
import { AnswerTrace } from "@/components/marketing/answer-trace";
import { ExamDemo } from "@/components/marketing/exam-demo";
import { NuggetDemo } from "@/components/marketing/nugget-demo";
import { LibraryDemo } from "@/components/marketing/library-demo";
import { DailyTeaser } from "@/components/marketing/daily-teaser";
import { PricingTable } from "@/components/marketing/pricing-table";
import { Testimonials } from "@/components/marketing/testimonials";
import { Faq, PRODUCT_FAQ } from "@/components/marketing/faq";
import { Ruler } from "@/components/marketing/ruler";
import { JsonLd } from "@/components/seo/json-ld";
import { OFFERS, TRIAL, formatUsd } from "@/lib/plans";
import { EXAMS, EXAM_KEYS } from "@/lib/exams";
import { getBankStats, type BankStats } from "@/lib/public/content";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, pageMetadata } from "@/lib/seo/metadata";
import { PRODUCT_ID, faqPage, fullAccessProduct, organization, webPage, website } from "@/lib/seo/schema";
import { createPublicClient } from "@/lib/supabase/public";
import type { DailyState, LeaderRow } from "@/lib/daily/types";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({ title: { absolute: DEFAULT_TITLE }, description: DEFAULT_DESCRIPTION, path: "/" });

async function getData() {
  const stats = getBankStats().catch(() => null);
  try {
    const sb = createPublicClient();
    const [daily, leaders] = await Promise.all([sb.rpc("daily_today", { p_guest: null }), sb.rpc("daily_leaderboard", { p_limit: 5 })]);
    return {
      daily: (daily.data as DailyState) ?? null,
      leaders: (leaders.data as LeaderRow[]) ?? [],
      stats: await stats,
    };
  } catch {
    return { daily: null, leaders: [], stats: await stats };
  }
}

// A faint accuracy trace behind the hero copy, drawn once on load.
const TRACE =
  "M0,250 C80,246 120,232 180,236 S300,214 360,206 S470,212 520,188 S640,170 700,160 S820,150 880,122 S1000,112 1060,96 S1180,70 1240,64 S1360,40 1440,30";

function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.09] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px)] [background-size:calc(100%/12)_100%]" />
      <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:100%_64px]" />
      <svg viewBox="0 0 1440 280" preserveAspectRatio="none" className="absolute inset-x-0 top-[10%] h-[34%] w-full">
        <path
          d={TRACE}
          pathLength={1}
          fill="none"
          stroke="var(--signal)"
          strokeOpacity="0.3"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="1"
          className="motion-safe:animate-[draw_2.8s_var(--ease-out-expo)_0.5s_both]"
        />
      </svg>
      <span className="absolute inset-y-0 left-0 w-px bg-linear-to-b from-transparent via-signal/60 to-transparent motion-safe:animate-[scan_7s_linear_1.2s_infinite] motion-reduce:hidden" />
    </div>
  );
}

const STEPS = [
  { n: "01", t: "Measure", d: "16 data points on every answer. Every second, every changed mind." },
  { n: "02", t: "Find", d: "The exact topics costing you points, ranked by how much." },
  { n: "03", t: "Fix", d: "A session built to close the biggest gap. Then we measure again." },
];

const BANK_FACTS = [
  { t: "Tutor or timed", d: "Learn as you go, or sit a full block under the clock." },
  { t: "Real exam tools", d: "Highlight, strike out, lab values, calculator, notes." },
  { t: "Peer stats", d: "See how everyone else answered, and how long they took." },
  { t: "Keyboard first", d: "A to E to answer, N and P to move, M to mark." },
];

const PILLARS = [
  {
    t: "Question banks",
    d: "Exam-style questions for both exams, with every answer choice explained.",
    links: [
      { href: EXAMS.step1.bankPath, label: "Step 1 question bank" },
      { href: EXAMS.step2ck.bankPath, label: "Step 2 CK question bank" },
      { href: "/usmle-questions-by-subject", label: "Questions by subject" },
    ],
  },
  {
    t: "Free practice",
    d: "Timed or tutor blocks with results by subject. No account needed.",
    links: [
      { href: "/free-usmle-practice-test", label: "Free practice test" },
      { href: "/free-usmle-practice-questions", label: "Free practice questions" },
      { href: "/daily", label: "Daily Challenge" },
    ],
  },
  {
    t: "Library",
    d: "Short, high-yield chapters on every topic the bank tests.",
    links: [
      { href: "/library", label: "Browse the Library" },
      { href: "/features/medical-library", label: "How the Library works" },
    ],
  },
  {
    t: "Guides",
    d: "Registration, fees, eligibility, IMG routes and study plans.",
    links: [
      { href: "/guides/usmle-step-1-registration", label: "Step 1 registration" },
      { href: "/guides/usmle-for-international-medical-graduates", label: "USMLE for IMGs" },
      { href: "/guides", label: "All guides" },
    ],
  },
  {
    t: "Study tools",
    d: "ARGO adaptive practice, analytics, spaced repetition and flashcards.",
    links: [
      { href: "/features/argo/demo", label: "ARGO interactive demo" },
      { href: "/features", label: "All features" },
    ],
  },
  {
    t: "Comparisons",
    d: "Argonaut against UWorld, AMBOSS, Kaplan and USMLE-Rx, with dated sources.",
    links: [
      { href: "/guides/usmle-question-bank-comparison", label: "Question bank comparison" },
      { href: "/compare/uworld-alternatives", label: "UWorld alternatives" },
    ],
  },
];

export default async function HomePage() {
  const { daily, leaders, stats } = await getData();

  return (
    <>
      <SiteHeader compact />
      <main>
        {/* Hero: deep teal */}
        <section className="on-signal relative overflow-hidden bg-brand text-on-brand">
          <HeroBackdrop />
          <div className="relative mx-auto max-w-[1320px] px-5 pb-9 pt-27 md:px-8 md:pb-12 md:pt-34">
            <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
              <div>
                <p className="eyebrow text-on-brand-muted">USMLE Step 1 &amp; Step 2 CK</p>
                <h1 className="display mt-5 max-w-[14ch] text-[clamp(42px,6.2vw,90px)] font-bold leading-[0.99]">
                  Study smarter. Know what to study next.
                </h1>
                <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-on-brand-muted sm:text-[19px]">
                  {stats ? `${stats.total.toLocaleString("en-US")} exam-style questions` : "Exam-style questions"} and an adaptive study engine that builds practice around your weak spots.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Button asChild size="xl" variant="carbon" className="h-auto min-h-13 whitespace-normal py-3 text-left">
                    <Link href="/signup">Start your free practice block <ArrowRight className="size-4 shrink-0" aria-hidden /></Link>
                  </Button>
                  <Link href="/pricing" className="text-sm font-bold text-on-brand underline decoration-on-brand/60 underline-offset-4">
                    {formatUsd(OFFERS.access.amountUsd)} lifetime access
                  </Link>
                </div>
                <p className="mt-3 text-sm text-on-brand-muted">
                  No credit card required. Or{" "}
                  <Link href="/free-usmle-practice-test" className="font-semibold text-on-brand underline decoration-on-brand/60 underline-offset-4">
                    take a free practice test
                  </Link>{" "}
                  without an account.
                </p>
              </div>
              <ExampleStudyProfile />
            </div>
            {stats && (
              <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-3 border-t border-on-brand/25 pt-5 text-sm md:mt-12 md:gap-x-12">
                <div className="flex items-baseline gap-2"><dt className="text-on-brand-muted">Questions</dt><dd className="order-first tabular text-lg font-bold">{stats.total.toLocaleString("en-US")}</dd></div>
                <div className="flex items-baseline gap-2"><dt className="text-on-brand-muted">Library chapters</dt><dd className="order-first tabular text-lg font-bold">{stats.chapters.toLocaleString("en-US")}</dd></div>
                <div className="flex items-baseline gap-2"><dt className="text-on-brand-muted">One-time payment</dt><dd className="order-first tabular text-lg font-bold">{formatUsd(OFFERS.access.amountUsd)}</dd></div>
              </dl>
            )}
          </div>
          <Ruler id="ruler-hero" className="relative block text-on-brand/50" />
        </section>

        {/* The questions */}
        <section className="bg-bg">
          <div className="mx-auto max-w-[1320px] px-5 py-18 md:px-8 md:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
              <Reveal className="lg:col-span-6">
                <p className="eyebrow text-brand-strong">The questions</p>
                <h2 className="display mt-6 text-[clamp(36px,4.4vw,64px)] font-bold">Try an exam-style question</h2>
                <p className="mt-6 max-w-[46ch] text-[18px] leading-relaxed text-muted">
                  Written to the NBME Item-Writing Guide and approved by a clinician before it goes live. Timed blocks run 20 questions
                  in 30 minutes, the same block length as the real exam since May 2026. Every answer choice explained: the right one, and
                  the ones that tempted you.
                </p>
              </Reveal>
              <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8">
                <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                  {BANK_FACTS.map((f) => (
                    <li key={f.t} className="border-t border-text pt-3">
                      <p className="text-[16px] font-bold">{f.t}</p>
                      <p className="mt-1 text-[14.5px] leading-snug text-muted">{f.d}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
            <Reveal delay={0.1} className="mt-16">
              <ExamDemo />
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[15px] font-bold">
                {[
                  { href: "/free-usmle-practice-test", label: "Take a free practice test" },
                  { href: "/free-usmle-practice-questions", label: "Try a free question" },
                  { href: "/editorial-policy", label: "How we write and review questions" },
                  { href: "/guides/usmle-exam-interface", label: "The 2026 exam format" },
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="inline-flex items-center gap-2 text-text underline decoration-brand-strong decoration-2 underline-offset-[6px] hover:decoration-text"
                  >
                    {l.label} <ArrowRight className="size-4" />
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ARGO: the motto, shown as telemetry */}
        <section id="argo" className="relative bg-ink text-on-ink">
          <div className="mx-auto max-w-[1320px] px-5 py-28 md:px-8 md:py-36">
            <Reveal>
              <div className="flex items-center gap-2.5">
                <ArgoMark className="size-5 text-on-ink" apex="signal" />
                <p className="eyebrow text-on-ink-muted">ARGO analytics</p>
              </div>
              <h2 className="display mt-7 max-w-[22ch] text-[clamp(34px,4.6vw,68px)] font-bold">
                The question bank <span className="text-signal">that studies you.</span>
              </h2>
            </Reveal>

            <div className="mt-10"><TimingTower /></div>
            <div className="mt-12 grid gap-12 lg:grid-cols-[340px_1fr] lg:gap-16">
              <ol className="grid content-start gap-0">
                {STEPS.map((s, i) => (
                  <Reveal
                    as="li"
                    key={s.n}
                    delay={i * 0.08}
                    className="grid grid-cols-[48px_1fr] gap-2 border-t border-on-ink/15 py-6 first:border-t-2 first:border-signal"
                  >
                    <span className="readout text-[14px] text-signal">{s.n}</span>
                    <div>
                      <h3 className="display text-[30px] font-bold leading-none">{s.t}</h3>
                      <p className="mt-3 text-[16px] leading-relaxed text-on-ink-muted">{s.d}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
              <Reveal delay={0.1}>
                <Telemetry />
                <p className="mt-4 text-[13px] text-on-ink-muted">
                  Example data. Dashed lines mark ARGO sessions.{" "}
                  <Link href="/features/argo" className="font-semibold text-on-ink underline decoration-signal underline-offset-4 hover:text-signal">
                    How ARGO picks your next questions
                  </Link>{" "}
                  ·{" "}
                  <Link href="/features/argo/demo" className="font-semibold text-on-ink underline decoration-signal underline-offset-4 hover:text-signal">
                    Try the interactive demo
                  </Link>
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        <ExamPaths stats={stats} />

        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid max-w-[1320px] gap-5 px-5 py-14 md:grid-cols-[1fr_1fr] md:gap-12 md:px-8 md:py-20">
            <h2 className="display text-[clamp(32px,4vw,56px)] font-bold">Clinician-approved questions</h2>
            <div>
              <p className="max-w-[52ch] text-[17px] leading-relaxed text-muted">Each question is written to the NBME Item-Writing Guide and approved by a clinician before publication.</p>
              <Link href="/editorial-policy" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-strong underline underline-offset-4">Read our editorial policy <ArrowRight className="size-4" aria-hidden /></Link>
            </div>
          </div>
        </section>

        <section className="bg-panel">
          <div className="mx-auto grid max-w-[1320px] gap-5 px-5 py-14 md:grid-cols-[1fr_1fr] md:gap-12 md:px-8 md:py-20">
            <h2 className="display text-[clamp(32px,4vw,56px)] font-bold">Compare USMLE question banks</h2>
            <div>
              <p className="max-w-[52ch] text-[17px] leading-relaxed text-muted">See how Argonaut, UWorld, AMBOSS, Kaplan and USMLE-Rx compare on price, exam coverage and adaptive practice.</p>
              <Link href="/guides/usmle-question-bank-comparison" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-strong underline underline-offset-4">See the comparison <ArrowRight className="size-4" aria-hidden /></Link>
            </div>
          </div>
        </section>

        {/* Every part of the site, one click from the homepage. */}
        <section className="border-t border-border bg-bg">
          <div className="mx-auto max-w-[1320px] px-5 py-14 md:px-8 md:py-20">
            <h2 className="display text-[clamp(32px,4vw,56px)] font-bold">Start anywhere</h2>
            <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {PILLARS.map((p) => (
                <li key={p.t} className="border-t border-text pt-4">
                  <h3 className="text-[18px] font-bold">{p.t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{p.d}</p>
                  <ul className="mt-3 grid gap-1.5 text-[15px] font-semibold">
                    {p.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="inline-flex items-center gap-1.5 underline decoration-brand-strong underline-offset-4 hover:decoration-text">
                          {l.label} <ArrowRight className="size-3.5" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="bg-bg">
          <div className="mx-auto max-w-[1320px] px-5 py-28 md:px-8 md:py-36">
            <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="eyebrow text-brand-strong">Pricing</p>
                <h2 className="display mt-6 text-[clamp(36px,4.4vw,64px)] font-bold">
                  Start free. Keep studying for {formatUsd(OFFERS.access.amountUsd)}.
                </h2>
              </div>
              <p className="max-w-[36ch] text-[18px] leading-relaxed text-muted lg:col-span-4">
                Try {TRIAL.questions} questions and up to {TRIAL.sessions} adaptive sessions. Lifetime access covers both exams.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-16">
              <PricingTable />
            </Reveal>
          </div>
        </section>

        <Testimonials />

        {/* Nuggets + Library */}
        <section id="library" className="border-y border-border bg-panel">
          <div className="mx-auto grid max-w-[1320px] px-5 md:px-8 lg:grid-cols-2">
            <Reveal className="py-24 lg:border-r lg:border-border lg:py-32 lg:pr-14">
              <p className="eyebrow text-gold-ink">Nuggets</p>
              <h2 className="display mt-6 text-[clamp(34px,3.8vw,56px)] font-bold">Gold means the exam loves it.</h2>
              <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-muted">
                The facts that come up again and again are marked gold. Collect them as you go, and see which classics you&apos;ve nailed
                and which still catch you out.
              </p>
              <div className="mt-10">
                <NuggetDemo />
              </div>
            </Reveal>
            <Reveal delay={0.08} className="border-t border-border py-24 lg:border-t-0 lg:py-32 lg:pl-14">
              <p className="eyebrow text-brand-strong">The Library</p>
              <h2 className="display mt-6 text-[clamp(34px,3.8vw,56px)] font-bold">Read it. Then drill it.</h2>
              <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-muted">
                {stats ? `${stats.chapters.toLocaleString("en-US")} short, high-yield chapters` : "Short, high-yield chapters"} for every
                system, built from the key takeaways of the questions{stats ? `, ${stats.freeChapters} of them free to read` : ""}. One click takes you from a chapter to its
                questions.
              </p>
              <div className="mt-10">
                <LibraryDemo />
              </div>
              <Link
                href="/library"
                className="mt-6 inline-flex items-center gap-2 text-[15px] font-bold text-text underline decoration-brand-strong decoration-2 underline-offset-[6px] hover:decoration-text"
              >
                Browse the Library <ArrowRight className="size-4" />
              </Link>
            </Reveal>
          </div>
        </section>

        <DailyTeaser daily={daily} leaders={leaders} />

        <section className="on-signal bg-brand text-on-brand">
          <div className="mx-auto max-w-[1320px] px-5 py-12 md:px-8">
            <AnswerTrace />
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-surface">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-28 md:px-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <h2 className="display text-[clamp(34px,3.8vw,56px)] font-bold">Straight answers.</h2>
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-8">
              <Faq />
            </Reveal>
          </div>
        </section>

        {/* Closing call */}
        <section className="on-signal relative overflow-hidden bg-brand text-on-brand">
          <Ruler id="ruler-close" className="block text-on-brand/50" />
          <div className="mx-auto flex max-w-[1320px] flex-col gap-10 px-5 py-24 md:px-8 md:py-32 lg:flex-row lg:items-end lg:justify-between">
            <Reveal>
              <h2 className="display max-w-[14ch] text-[clamp(44px,6.6vw,104px)] font-bold">
                Lights out. Let&apos;s get you that score.
              </h2>
            </Reveal>
            <Reveal delay={0.1} className="shrink-0">
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="carbon" size="xl" className="group">
                  <Link href="/signup">
                    Start free <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <Button asChild variant="carbon-outline" size="xl">
                  <Link href="/daily">Try today&apos;s question</Link>
                </Button>
              </div>
              <p className="readout mt-4 text-[13px] text-on-brand-muted">$48 · once · lifetime access</p>
            </Reveal>
          </div>
        </section>
      </main>
      <JsonLd
        graph={[
          organization(),
          website(),
          webPage({ path: "/", name: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, extra: { about: { "@id": PRODUCT_ID } } }),
          fullAccessProduct(stats?.total),
          faqPage("/", PRODUCT_FAQ),
        ]}
      />
    </>
  );
}

// The two exam journeys, with live counts from the bank.
function ExampleStudyProfile() {
  const subjects = [["Cardiovascular", 84], ["Renal", 72], ["Pharmacology", 56], ["Biostatistics", 39]] as const;
  return (
    <figure className="rounded-[8px] border border-on-ink/15 bg-ink px-5 py-5 text-on-ink sm:px-7 sm:py-6">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-on-ink/15 pb-4">
        <h2 className="flex items-center gap-2 text-base font-bold"><ArgoMark className="size-4" apex="signal" /> Your ARGO study profile</h2>
        <span className="text-xs text-on-ink-muted">Example</span>
      </figcaption>
      <ul className="my-4 grid gap-3">
        {subjects.map(([subject, accuracy]) => (
          <li key={subject} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-sm sm:grid-cols-[9rem_1fr_2.5rem]">
            <span>{subject}</span>
            <span aria-hidden className="h-1.5 rounded-full bg-on-ink/15"><span className="block h-full rounded-full bg-signal" style={{ width: `${accuracy}%` }} /></span>
            <span className="tabular text-right text-on-ink-muted">{accuracy}%</span>
          </li>
        ))}
      </ul>
      <div className="border-t border-on-ink/15 pt-4">
        <p className="text-sm font-bold text-signal">Your recommended next session</p>
        <p className="mt-1 text-sm leading-relaxed text-on-ink-muted">10 targeted questions on pharmacology and biostatistics.</p>
      </div>
    </figure>
  );
}

function ExamPaths({ stats }: { stats: BankStats | null }) {
  const copy = {
    step1: "Mechanisms and foundational science through full clinical vignettes, mapped to the Step 1 content outline.",
    step2ck: "Clinical decisions: the next best step in diagnosis and management, across every Step 2 CK system.",
  } as const;
  return (
    <section className="border-y border-border bg-panel">
      <div className="mx-auto max-w-[1320px] px-5 py-20 md:px-8 md:py-24">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow text-brand-strong">Pick your exam</p>
            <h2 className="display mt-6 text-[clamp(34px,4vw,60px)] font-bold">Step 1 or Step 2 CK. One price covers both.</h2>
          </div>
          <p className="max-w-[40ch] text-[17px] leading-relaxed text-muted lg:col-span-5">
            Each exam has its own bank, written for what that exam tests. Start with the free questions, no account needed.
          </p>
        </Reveal>
        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-12">
          {EXAM_KEYS.map((key, i) => {
            const exam = EXAMS[key];
            const s = stats?.exams[key];
            return (
              <Reveal key={key} delay={i * 0.08} className="border-t-2 border-text pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="display text-[clamp(30px,3vw,44px)] font-bold">{exam.long}</h3>
                  {s && <p className="readout text-[14px] text-brand-strong">{s.total.toLocaleString("en-US")} questions · {s.systems.length} systems</p>}
                </div>
                <p className="mt-4 max-w-[52ch] text-[16.5px] leading-relaxed text-muted">{copy[key]}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button asChild size="lg" className="group">
                    <Link href={exam.bankPath}>
                      {exam.name} question bank <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="secondary">
                    <Link href={exam.freePath}>{s ? `${s.free} free ${exam.name} questions` : `Free ${exam.name} questions`}</Link>
                  </Button>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
