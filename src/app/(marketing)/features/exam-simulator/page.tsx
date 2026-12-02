import Link from "next/link";
import { FactSheet } from "@/components/marketing/content";
import { FeaturePage, featureMetadata, type Feature } from "@/components/marketing/feature-page";
import { LAUNCH_REVIEW } from "@/lib/public/authors";
import { Button } from "@/components/ui/button";
import { DEFAULT_BLOCK, TIMED_SECONDS_PER_QUESTION } from "@/lib/exams";
import { practiceHref } from "@/lib/public/practice";

const F: Feature = {
  path: "/features/exam-simulator",
  title: "USMLE Exam Simulator: Timed Blocks in an Exam-Style Interface",
  description: "Practice USMLE Step 1 and Step 2 CK in timed blocks at exam pace, with marking, strike-through, highlighting, lab values, a calculator and notes.",
  name: "Exam simulator",
  h1: "Timed USMLE blocks in an exam-style interface",
  lead: `Build a block of up to 40 questions, choose tutor or timed mode, and practice at exam pace (${TIMED_SECONDS_PER_QUESTION} seconds a question by default) with the tools you'll have on test day: mark for review, strike out choices, highlight the stem, lab values, a calculator and notes.`,
  demoTitle: "Try a timed block now",
  demoIntro: "The free practice test runs real timed blocks without an account. It has a lighter set of tools than the full simulator, listed below.",
  problem: [
    "Knowing the material isn't enough if you've never answered forty questions against a clock. Pace, stamina and the habit of moving on from a hard question are trained, not assumed.",
    "Practicing in an interface that works like the exam means test day has no surprises: you already know where the lab values are and how marking works.",
  ],
  how: [
    { t: "Tutor or timed", d: "Tutor mode shows the answer and full explanation after each question. Timed mode runs one clock for the block and reveals answers when you end it." },
    { t: "Exam pace by default", d: `Timed blocks allow ${TIMED_SECONDS_PER_QUESTION} seconds a question, the USMLE's average. Choose 60 seconds to train speed or 120 to ease in.` },
    { t: "Build any block", d: "Pick from unused, incorrect, marked, omitted or correct questions, filter by system and discipline, and choose up to 40 questions." },
    { t: "Exam-style tools", d: "Mark for review, right-click to strike out choices, highlight the stem, lab values, a calculator, notes and a report button. Keyboard shortcuts for choices, navigation and marking." },
    { t: "Suspend and resume", d: "Answers save as you go. Suspend a block and pick it up later from your dashboard." },
    { t: "Review afterwards", d: "Every block ends in a results page with accuracy, time per question and a full review of every choice." },
  ],
  uses: [
    "Building stamina with full timed blocks in the weeks before the exam.",
    "Checking your pace before an NBME self-assessment.",
    "Tutor-mode blocks while you're still learning a system.",
  ],
  limits: [
    "It isn't a full-length simulated exam: there are no seven-block days or scheduled breaks.",
    "The interface works like the exam but isn't a copy of the testing software.",
    "Results don't convert to a predicted three-digit score.",
  ],
  tryLinks: [
    { href: practiceHref({ exam: "step1", count: 20, mode: "timed" }), title: "Free timed Step 1 block", body: "20 questions, 30 minutes, no account" },
    { href: practiceHref({ exam: "step2ck", count: 20, mode: "timed" }), title: "Free timed Step 2 CK block", body: "20 questions, 30 minutes, no account" },
    { href: "/features/performance-analytics", title: "Performance analytics", body: "What happens to your answers after the block" },
  ],
  // Reviewed by Dr Jan on 2 December 2026.
  review: LAUNCH_REVIEW,
  faq: [
    { q: "How long is a timed block?", a: `${TIMED_SECONDS_PER_QUESTION} seconds per question by default, so a ${DEFAULT_BLOCK}-question block takes ${(DEFAULT_BLOCK * TIMED_SECONDS_PER_QUESTION) / 60} minutes and a 40-question block takes an hour.` },
    { q: "Can I try it without paying?", a: "Yes. The free practice test runs timed blocks with no account, and a free account gives you the full simulator on the trial questions." },
    { q: "Does it work on a phone?", a: "Yes, though some tools (calculator, notes, report) appear only on larger screens. A laptop is closer to test day." },
  ],
};

export const metadata = featureMetadata(F);

export default function ExamSimulatorPage() {
  return (
    <FeaturePage
      f={F}
      sample={false}
      demo={
        <div className="grid gap-6 rounded-[14px] border border-border bg-surface p-5 md:grid-cols-2 md:p-7">
          <div>
            <h3 className="text-[17px] font-bold">Free timed block</h3>
            <FactSheet
              className="mt-4"
              rows={[
                ["Questions", `${DEFAULT_BLOCK}`],
                ["Time", `${(DEFAULT_BLOCK * TIMED_SECONDS_PER_QUESTION) / 60} minutes`],
                ["Tools", "Mark, navigator, timer"],
                ["Account", "Not needed"],
              ]}
            />
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild>
                <Link href={practiceHref({ exam: "step1", count: DEFAULT_BLOCK, mode: "timed" })}>Start a Step 1 block</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href={practiceHref({ exam: "step2ck", count: DEFAULT_BLOCK, mode: "timed" })}>Start a Step 2 CK block</Link>
              </Button>
            </div>
          </div>
          <div>
            <h3 className="text-[17px] font-bold">Full simulator, with an account</h3>
            <FactSheet
              className="mt-4"
              rows={[
                ["Questions", "Up to 40"],
                ["Pace", "60, 90 or 120 s"],
                ["Tools", "Strike-out, highlight, labs, calculator, notes"],
                ["Suspend", "Resume later"],
              ]}
            />
            <p className="mt-5 text-[14.5px] leading-relaxed text-muted">The free account includes the full simulator on the trial questions.</p>
          </div>
        </div>
      }
    />
  );
}
