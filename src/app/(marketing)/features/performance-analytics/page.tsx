import { FeaturePage, featureMetadata, type Feature } from "@/components/marketing/feature-page";
import { LAUNCH_REVIEW } from "@/lib/public/authors";
import { ERROR_META } from "@/lib/argo/model";
import { calibration, DEMO_TOPICS, errorTally, readiness, sampleStudent } from "@/lib/argo/simulate";
import { cn } from "@/lib/utils";

const F: Feature = {
  path: "/features/performance-analytics",
  title: "USMLE Performance Analytics: Accuracy by System and Subject",
  description: "See USMLE accuracy by organ system, discipline and physician task against other students, your trend, pace, confidence and the errors you repeat.",
  name: "Performance analytics",
  h1: "USMLE performance analytics that show where points are lost",
  lead: "Argonaut breaks your first-attempt accuracy down by organ system, discipline and physician task, compares it with everyone else's on the same questions, and tracks your trend, pace and the kinds of mistakes you keep making.",
  demoTitle: "A sample student's breakdown",
  demoIntro: "About forty simulated answers, analyzed the way the app analyzes yours. For the interactive version, answer as the student in the ARGO demo.",
  problem: [
    "A single percentage hides where marks go. Seventy percent overall can mean solid cardiology and failing renal, and the fix for each is different.",
    "Raw scores also hide why you missed: not knowing a fact, second-guessing a right answer and rushing a topic you know all need different fixes.",
  ],
  how: [
    { t: "First attempts only", d: "Analytics count each question's first attempt, so retakes and reviews never inflate your numbers." },
    { t: "Every outline dimension", d: "Accuracy by organ system, discipline and physician task, each with the average for all Argonaut users on the same questions." },
    { t: "Trend and pace", d: "Cumulative accuracy over time and seconds per question, so you see whether the work is paying off and whether timing is a problem." },
    { t: "Why you missed", d: "ARGO labels every miss (knowledge gap, misconception, second-guessing, rushed, forgetting and others) and tracks answer changes from right to wrong and wrong to right." },
  ],
  uses: [
    "Deciding which system to study this week, by exam weight and your accuracy.",
    "Checking your pace before switching from tutor to timed blocks.",
    "Seeing whether second-guessing is costing you more marks than it saves.",
    "Confirming that a weak topic actually improved after you studied it.",
  ],
  limits: [
    "It needs volume: a few dozen answers per system before the numbers mean much.",
    "Comparisons are with Argonaut users, not the whole USMLE population.",
    "The readiness index tracks progress; it is not a predicted USMLE score.",
  ],
  tryLinks: [
    { href: "/free-usmle-practice-test", title: "Free practice test", body: "Results by subject after any block, no account needed" },
    { href: "/features/argo/demo", title: "ARGO interactive demo", body: "Answer as a sample student and watch the analytics change" },
    { href: "/features/argo", title: "How ARGO works", body: "The 16 data points behind the analytics" },
  ],
  // Reviewed by Dr Jan on 2 December 2026.
  review: LAUNCH_REVIEW,
  faq: [
    { q: "Is performance analytics free?", a: "Yes, in the free trial: full personalized analytics on your trial questions. Full access keeps it going across the whole bank." },
    { q: "Does it predict my USMLE score?", a: "No. It shows accuracy, pace and trends. The NBME's self-assessments are the closest thing to a score estimate." },
    { q: "Who am I compared with?", a: "Everyone who answered the same questions on Argonaut, using first attempts only." },
  ],
};

export const metadata = featureMetadata(F);

function Bar({ pct, low }: { pct: number; low: boolean }) {
  return (
    <div className="mt-1 h-1.5 rounded-full bg-sunken" aria-hidden>
      <div className={cn("h-1.5 rounded-full", low ? "bg-incorrect" : "bg-brand")} style={{ width: `${Math.max(3, pct)}%` }} />
    </div>
  );
}

export default function PerformanceAnalyticsPage() {
  const s = sampleStudent();
  const bySystem = new Map<string, { n: number; c: number }>();
  for (const a of s.answers) {
    const topic = DEMO_TOPICS.find((t) => t.id === a.topicId)!;
    const sys = s.questions.find((q) => q.system_id === topic.system_id)!.system;
    const row = bySystem.get(sys) ?? { n: 0, c: 0 };
    row.n += 1;
    row.c += a.correct ? 1 : 0;
    bySystem.set(sys, row);
  }
  const systems = [...bySystem.entries()].map(([name, v]) => ({ name, n: v.n, pct: Math.round((100 * v.c) / v.n) })).sort((a, b) => a.pct - b.pct);
  const errors = errorTally(s);
  const cal = calibration(s);
  const avg = Math.round(s.answers.reduce((x, a) => x + a.timeMs, 0) / s.answers.length / 1000);
  const changed = s.answers.filter((a) => a.changedFromRight).length;
  return (
    <FeaturePage
      f={F}
      demo={
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-[12px] border border-border bg-surface p-5">
            <h3 className="text-[15px] font-bold">Accuracy by system</h3>
            <ul className="mt-3 grid gap-2.5">
              {systems.map((x) => (
                <li key={x.name}>
                  <div className="flex justify-between text-[14px]">
                    <span>{x.name}</span>
                    <span className="readout text-muted">
                      {x.pct}% of {x.n}
                    </span>
                  </div>
                  <Bar pct={x.pct} low={x.pct < 60} />
                </li>
              ))}
            </ul>
          </section>
          <section className="grid content-start gap-4">
            <div className="grid grid-cols-3 gap-3 rounded-[12px] border border-border bg-surface p-5">
              <div>
                <p className="text-[12.5px] font-semibold text-muted">Answers</p>
                <p className="readout text-[24px] font-bold">{s.answers.length}</p>
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-muted">Seconds each</p>
                <p className="readout text-[24px] font-bold">{avg}</p>
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-muted">Readiness</p>
                <p className="readout text-[24px] font-bold">{readiness(s)}</p>
              </div>
            </div>
            <div className="rounded-[12px] border border-border bg-surface p-5">
              <h3 className="text-[15px] font-bold">Confidence vs accuracy</h3>
              <ul className="mt-3 grid gap-1.5 text-[14px]">
                {cal.map((c) => (
                  <li key={c.level} className="flex justify-between">
                    <span>{["Guessed", "Fairly sure", "Certain"][c.level - 1]}</span>
                    <span className="readout text-muted">{c.accuracy == null ? "–" : `${c.accuracy}% of ${c.n}`}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[12px] border border-border bg-surface p-5">
              <h3 className="text-[15px] font-bold">Why the misses happened</h3>
              <ul className="mt-3 grid gap-1.5 text-[14px]">
                {errors.map((e) => (
                  <li key={e.type} className="flex justify-between gap-3" title={ERROR_META[e.type].advice}>
                    <span>{e.label}</span>
                    <span className="readout text-muted">{e.n}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12.5px] text-faint">Changed away from a right answer {changed} times.</p>
            </div>
          </section>
        </div>
      }
    />
  );
}
