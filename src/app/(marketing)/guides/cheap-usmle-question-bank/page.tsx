import Link from "next/link";
import { FactSheet, Prose, Section, SourceNote } from "@/components/marketing/content";
import type { FaqItem } from "@/components/marketing/faq";
import { GuideShell, guideMetadata } from "@/components/marketing/guide-shell";
import { BankProfile, Disclosure, InlineCta, argonautProsCons } from "@/components/marketing/qbank-compare";
import { argonautFacts } from "@/lib/public/argonaut-facts";
import {
  BUDGET_BANKS,
  BUDGET_CHECKED,
  FREE_BANKS,
  NBME_SELF_ASSESSMENTS,
  USMLE_STEP2_SAMPLES,
  type ExamOffer,
  budgetBank,
} from "@/lib/public/budget-banks";
import { CHECKED, NBME_ITEM_WRITING_GUIDE, USMLE_CONTENT_OUTLINE } from "@/lib/public/competitors";
import { getBankStats } from "@/lib/public/content";
import { OFFERS } from "@/lib/plans";
import { itemList } from "@/lib/seo/schema";
import { cn } from "@/lib/utils";

const PATH = "/guides/cheap-usmle-question-bank";
export const metadata = guideMetadata(PATH);
export const revalidate = 3600;

// Cheapest first for covering both exams, then by what each bank is cheapest at.
const ORDER = ["argonaut", "truelearn", "iatrox", "usmle-rx", "kaplan", "lecturio", "amboss", "uworld"] as const;

const VERDICT: Record<(typeof ORDER)[number], string> = {
  argonaut: "cheapest for both exams",
  truelearn: "cheapest large Step 1 bank",
  iatrox: "cheapest Step 2 CK subscription",
  "usmle-rx": "cheapest year of both exams",
  kaplan: "cheap entry price, practice tests included",
  lecturio: "low monthly rate, with videos",
  amboss: "mid-priced, with a medical library",
  uworld: "the premium benchmark",
};

const LINK = "font-semibold text-text underline decoration-brand-strong decoration-2 underline-offset-4";

const usd = (x: number) => (Number.isInteger(x) ? `$${x.toLocaleString("en-US")}` : `$${x.toFixed(2)}`);
const cents = (price: number, questions: number) => `${((price / questions) * 100).toFixed(1)}¢`;
const listed = (o: ExamOffer) => `${o.from ? "from " : ""}${usd(o.usd)}`;

type Row = { key: string; argonaut?: boolean; cells: React.ReactNode[] };

// A ruled price table: first column is the row header. Argonaut's row is tinted.
function PriceTable({ head, rows, caption, min = 820 }: { head: string[]; rows: Row[]; caption: string; min?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[14.5px]" style={{ minWidth: min }}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-text text-[12px] uppercase tracking-[0.08em] text-muted">
            {head.map((h) => (
              <th key={h} scope="col" className="py-3 pr-4 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className={cn("border-b border-border align-top", r.argonaut && "bg-brand-soft/60")}>
              {r.cells.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-3 pr-4 font-bold sm:pl-2">
                    {c}
                  </th>
                ) : (
                  <td key={i} className={cn("py-3 pr-4", i === 1 && "font-semibold")}>
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function CheapQbankGuide() {
  const stats = await getBankStats();
  const a = argonautFacts(stats);
  const price = OFFERS.access.amountUsd;
  const argo = argonautProsCons(a);
  const perQ = stats?.total ? cents(price, stats.total) : null;

  const tl = budgetBank("truelearn");
  const lc = budgetBank("lecturio");
  const rx = budgetBank("usmle-rx");
  const kp = budgetBank("kaplan");
  const am = budgetBank("amboss");
  const uw = budgetBank("uworld");
  const nbme = NBME_SELF_ASSESSMENTS.from;

  const bothRows = BUDGET_BANKS.filter((b) => b.both).sort((x, y) => x.both!.usd - y.both!.usd);

  const examRows = (exam: "step1" | "step2") => {
    const banks = BUDGET_BANKS.filter((b) => b[exam]).sort((x, y) => x[exam]!.usd - y[exam]!.usd);
    const rows: Row[] = banks.map((b) => {
      const o = b[exam]!;
      return {
        key: b.key,
        cells: [
          b.name,
          listed(o),
          o.plan,
          o.questionsLabel,
          o.questions ? (o.from ? `from ${cents(o.usd, o.questions)}` : cents(o.usd, o.questions)) : "Not comparable",
          b.free,
        ],
      };
    });
    const mine: Row = {
      key: "argonaut",
      argonaut: true,
      cells: [
        "Argonaut",
        a.price,
        "Once, Step 1 and Step 2 CK, no expiry",
        exam === "step1" ? `${a.s1} Step 1 (${a.total} across both exams)` : `${a.s2} Step 2 CK (${a.total} across both exams)`,
        perQ ?? "See pricing",
        `${a.free} free questions, no account, no time limit`,
      ],
    };
    // Argonaut sits at its price position.
    const at = banks.findIndex((b) => b[exam]!.usd > price);
    rows.splice(at === -1 ? rows.length : at, 0, mine);
    return rows;
  };

  const examHead = ["Bank", "Cheapest listed price", "What that buys", "Advertised questions", "Price per question", "Before you pay"];

  // Two exams about a year apart, roughly three months of practice for each.
  const timeline: Row[] = [
    { key: "argonaut", argonaut: true, cells: ["Argonaut", a.price, "One payment covers both exams; access doesn't expire"] },
    { key: "truelearn", cells: ["TrueLearn", "$448", "90-day Step 1 SmartBank ($199) + 90-day Step 2 CK SmartBank ($249)"] },
    { key: "kaplan", cells: ["Kaplan", "from $358", "Step 1 Qbank (from $199) + Step 2 CK Qbank (from $159); access length depends on the plan"] },
    { key: "usmle-rx", cells: ["USMLE-Rx", "$598", "Two 12-month Qmax plans ($299 each): one year doesn't stretch from Step 1 prep to Step 2 CK a year later"] },
    { key: "amboss", cells: ["AMBOSS", "$756", "A 6-month package ($378) for each exam; cancel the $149 membership renewal in between"] },
    { key: "uworld", cells: ["UWorld", "$918", "90-day Step 1 QBank ($459) + 90-day Step 2 CK QBank ($459)"] },
  ];

  const faq: FaqItem[] = [
    {
      q: "What is the cheapest USMLE question bank?",
      a: `For both exams, Argonaut: ${a.price} once for Step 1 and Step 2 CK, with no subscription and no expiry. The next cheapest ways to cover both are AMBOSS at $298 (one month of Qbank plus a membership that renews at $149 a year) and USMLE-Rx Qmax at $299 for 12 months. Prices checked ${BUDGET_CHECKED}.`,
    },
    {
      q: "What is the cheapest Step 1 question bank?",
      a: `Argonaut at ${a.price} once (it includes Step 2 CK too). For a Step 1-only bank, TrueLearn is the cheapest of the large ones: $149 for 30 days or $199 for 90 days, with 3,200+ questions. Lecturio's subscription starts at $19.99 a month, billed per term. QuantaPrep describes its Step 1 bank as free.`,
    },
    {
      q: "What is the cheapest Step 2 CK question bank?",
      a: `Argonaut at ${a.price} once, which covers Step 1 as well. Among Step 2 CK-only options, iatroX costs $99 a year (Step 2 CK and Step 3, no Step 1) and Kaplan's Step 2 CK Qbank starts at $159. UWorld's Step 2 CK QBank costs $349 to $749.`,
    },
    {
      q: "Is there a free USMLE question bank?",
      a: `Yes, with limits. The USMLE program publishes free official sample questions for Step 1 and Step 2 CK. Argonaut has ${a.free} [free questions](/free-usmle-practice-questions) with full explanations and no account. QuantaPrep (Step 1) and MedAll (Step 1) describe free banks, and iatroX gives 10 free Step 2 CK or Step 3 questions a day. Paid banks offer 5 to 7-day trials; UWorld offers only a demo.`,
    },
    {
      q: "How much does UWorld cost for Step 1 and Step 2 CK?",
      a: "UWorld sells each exam separately, from $349 for 30 days to $749 for 730 days ($459 for 90 days, $519 for 180 days, $579 for 360 days). A year of both exams costs $1,158. Self-assessments come with 90-day and longer plans, or cost $50 each.",
    },
    {
      q: "Can you pass the USMLE with a cheap question bank?",
      a: "Price doesn't decide whether you pass; how many good questions you do and how carefully you review them does. Check that a bank writes one-best-answer clinical vignettes to the NBME Item-Writing Guide, explains every answer choice and maps to the official content outline. Then measure your readiness with official NBME self-assessments, whatever bank you use.",
    },
    {
      q: "How much are NBME self-assessments?",
      a: `The NBME lists its Comprehensive Basic Science (Step 1) and Comprehensive Clinical Science (Step 2 CK) Self-Assessments from $${nbme} each, with seven forms of each. Budget for two or three per exam on top of any question bank.`,
    },
    {
      q: "How do I spend less on a USMLE question bank?",
      a: `Buy one bank that covers both exams instead of two, avoid access that expires before your second exam, cancel membership renewals you don't need, and use the free trials and free questions to choose before you pay. Buying early is safer where activation is delayed: TrueLearn gives you up to 365 days to activate and USMLE-Rx up to 6 months.`,
    },
  ];

  const sources = [
    ...BUDGET_BANKS.flatMap((b) => b.sources),
    ...FREE_BANKS.map((f) => f.source).filter((s) => !BUDGET_BANKS.some((b) => b.sources.some((x) => x.url === s.url))),
    USMLE_STEP2_SAMPLES,
    ...NBME_SELF_ASSESSMENTS.sources,
    NBME_ITEM_WRITING_GUIDE,
    USMLE_CONTENT_OUTLINE,
  ];

  return (
    <GuideShell
      path={PATH}
      kind="Comparison"
      summary={
        <p>
          <strong className="font-semibold text-text">Short answer:</strong> The cheapest USMLE question bank for both exams is Argonaut, at {a.price} once
          for Step 1 and Step 2 CK with no expiry. For one exam, TrueLearn is the cheapest large Step 1 bank ($149 for 30 days) and iatroX the cheapest Step 2
          CK subscription ($99 a year). UWorld costs $349 to $749 per exam. Prices checked {BUDGET_CHECKED}.
        </p>
      }
      faq={faq}
      cta={{
        title: `Both exams for ${a.price}. Once.`,
        body: `Start with ${a.free} free Step 1 and Step 2 CK questions, every answer explained. No account, no card. Full access never renews.`,
        primary: { href: "/free-usmle-practice-questions", label: "Try free questions" },
        secondary: { href: "/pricing", label: `Get full access, ${a.price}` },
      }}
      related={["/guides/best-usmle-question-bank", "/guides/usmle-question-bank-comparison", "/compare/uworld-alternatives", "/compare/amboss-alternatives"]}
      citations={sources.map((s) => s.url)}
      schema={[
        itemList(
          PATH,
          "Cheapest USMLE question banks in 2026",
          ORDER.map((k) => (k === "argonaut" ? { name: "Argonaut", path: "/pricing" } : { name: budgetBank(k).name, path: budgetBank(k).sources[0].url })),
        ),
      ]}
    >
      <Disclosure
        sources={sources}
        checked={BUDGET_CHECKED}
        note={`Kaplan's website blocked our check that day, so its figures are from ${CHECKED}.`}
        owners="UWorld, AMBOSS, Kaplan, USMLE-Rx, TrueLearn, Lecturio, iatroX, QuantaPrep and MedAll"
      />

      <Section tone="surface" eyebrow="Quick answers" title="The cheapest option for each need">
        <FactSheet
          className="max-w-[720px] text-[16px]"
          rows={[
            ["Cheapest for Step 1 and Step 2 CK", `Argonaut, ${a.price} once`],
            ["Cheapest large Step 1 bank", "TrueLearn, $149 for 30 days"],
            ["Cheapest Step 2 CK subscription", "iatroX, $99 a year"],
            ["Cheapest Step 1 subscription", "Lecturio, from $19.99 a month"],
            ["Cheapest 12 months of both exams", "USMLE-Rx Qmax, $299"],
            ["Most expensive per exam", "UWorld, $349 to $749"],
            ["Official practice exams", `NBME, from $${nbme} each`],
            ["Free", `USMLE samples; ${a.free} Argonaut questions`],
          ]}
        />
        <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
          {[
            ["#both-exams", "Both exams"],
            ["#step-1", "Step 1"],
            ["#step-2-ck", "Step 2 CK"],
            ["#free", "Free options"],
            ["#hidden-costs", "Hidden costs"],
            ["#quality", "Is cheap good enough?"],
            ["#budget-plans", "Budget plans"],
            ["#banks", "Each bank"],
          ].map(([href, label]) => (
            <a key={href} href={href} className={LINK}>
              {label}
            </a>
          ))}
        </nav>
      </Section>

      <Section id="both-exams" eyebrow="Both exams" title="The cheapest way to cover Step 1 and Step 2 CK" split={false}>
        <Prose className="mb-8">
          <p>
            <strong>Argonaut is the cheapest way to get Step 1 and Step 2 CK questions: {a.price} once, with no renewal and no expiry.</strong> Every other bank
            here either sells each exam separately or sells time: one to twelve months of access, then you pay again. The table shows the cheapest listed
            way into both exams&apos; questions, and what that money buys.
          </p>
        </Prose>
        <PriceTable
          caption={`Cheapest listed way to cover USMLE Step 1 and Step 2 CK, as of ${BUDGET_CHECKED}`}
          head={["Bank", "Lowest price for both", "What that buys", "Longer options"]}
          rows={[
            { key: "argonaut", argonaut: true, cells: ["Argonaut", a.price, "Both exams, once, no expiry", "None needed"] },
            ...bothRows.map((b) => ({ key: b.key, cells: [b.name, `${b.both!.from ? "from " : ""}${usd(b.both!.usd)}`, b.both!.buys, b.both!.more] })),
          ]}
        />
        <SourceNote className="mt-6">
          Listed prices in US dollars from each company&apos;s website, checked {BUDGET_CHECKED} (Kaplan: {CHECKED}). iatroX and Lecturio are left out because
          we found no listing that covers both exams.
        </SourceNote>
        <div className="mt-10">
          <InlineCta a={a} title={`Step 1 and Step 2 CK for ${a.price}, once.`} />
        </div>
      </Section>

      <Section id="step-1" tone="surface" eyebrow="Step 1" title="The cheapest USMLE Step 1 question banks" split={false}>
        <Prose className="mb-8">
          <p>
            <strong>The cheapest Step 1 question bank is Argonaut at {a.price} once, and it includes Step 2 CK.</strong> If you want a large Step 1-only
            bank, TrueLearn is the cheapest at $149 for 30 days or $199 for 90 days, with 3,200+ questions. Lecturio&apos;s subscription has the lowest
            monthly rate for Step 1, from $19.99, but bills each term in advance. UWorld, the most expensive, is $349 for 30 days.
          </p>
          <p>
            Price per question divides the cheapest listed price by the advertised question count, so a bank that covers both exams is divided by its
            count for both. It is a rough guide to value, not quality: a 30-day plan is cheap per question only if you can finish the bank in 30 days.
          </p>
        </Prose>
        <PriceTable caption={`Cheapest USMLE Step 1 question banks, as of ${BUDGET_CHECKED}`} head={examHead} rows={examRows("step1")} min={960} />
        <SourceNote className="mt-6">
          Advertised counts include different things; some include shelf questions. QuantaPrep and MedAll describe free Step 1 banks:{" "}
          <a href="#free">see free options</a>. iatroX has no Step 1 bank.
        </SourceNote>
      </Section>

      <Section id="step-2-ck" eyebrow="Step 2 CK" title="The cheapest USMLE Step 2 CK question banks" split={false}>
        <Prose className="mb-8">
          <p>
            <strong>The cheapest Step 2 CK question bank is Argonaut at {a.price} once, which covers Step 1 as well.</strong> Among Step 2 CK-only
            options, iatroX costs $99 a year (or $29 a month) and also covers Step 3, and Kaplan&apos;s Step 2 CK Qbank starts at $159. TrueLearn&apos;s
            Step 2 CK bank costs more than its Step 1 bank: $199 for 30 days to $449 for 365 days. UWorld is $349 to $749.
          </p>
          <p>
            Step 2 CK banks are larger because most include shelf-exam questions: TrueLearn advertises 4,300+, UWorld 4,250+ and AMBOSS 4,100+ for Step 2 CK
            and the shelves together.
          </p>
        </Prose>
        <PriceTable caption={`Cheapest USMLE Step 2 CK question banks, as of ${BUDGET_CHECKED}`} head={examHead} rows={examRows("step2")} min={960} />
        <SourceNote className="mt-6">
          iatroX doesn&apos;t publish a question count, so price per question can&apos;t be worked out. The official{" "}
          <a href={USMLE_STEP2_SAMPLES.url} target="_blank" rel="noreferrer">
            Step 2 CK sample questions
          </a>{" "}
          are free.
        </SourceNote>
      </Section>

      <Section id="free" tone="surface" eyebrow="$0" title="Free USMLE question banks and trials">
        <Prose>
          <p>
            <strong>
              Free questions are the cheapest way to choose a bank, and the official USMLE samples are the benchmark to compare every bank against.
            </strong>{" "}
            They are rarely enough for a whole dedicated period on their own.
          </p>
          <ul>
            <li>
              <strong>Argonaut:</strong> <Link href="/free-usmle-practice-questions">{a.free} free Step 1 and Step 2 CK questions</Link> with every answer
              explained, <Link href="/library">{a.freeChapters} free Library chapters</Link> and the <Link href="/daily">Daily USMLE Challenge</Link>. No
              account, no card, no time limit.
            </li>
            {FREE_BANKS.map((f) => (
              <li key={f.name}>
                <strong>{f.name}</strong> ({f.exams}): {f.what}. {f.limit}.
              </li>
            ))}
          </ul>
          <p>Trials of paid banks, as listed:</p>
          <ul>
            <li>
              <strong>TrueLearn:</strong> {tl.free}.
            </li>
            <li>
              <strong>Kaplan:</strong> {kp.free}.
            </li>
            <li>
              <strong>Lecturio:</strong> {lc.free}.
            </li>
            <li>
              <strong>USMLE-Rx:</strong> {rx.free}.
            </li>
            <li>
              <strong>AMBOSS:</strong> {am.free}.
            </li>
            <li>
              <strong>UWorld:</strong> {uw.free}.
            </li>
          </ul>
          <p>
            A trial gives you a few days to judge a bank you&apos;ll use for months. Free questions you can return to let you compare banks question by
            question against the official samples and our free <Link href="/free-usmle-step-1-questions">Step 1</Link> and{" "}
            <Link href="/free-usmle-step-2-ck-questions">Step 2 CK</Link> questions.
          </p>
        </Prose>
      </Section>

      <Section id="hidden-costs" eyebrow="Read the small print" title="What a cheap headline price leaves out">
        <Prose>
          <p>
            <strong>The cheapest-looking plan is often not the cheapest way through both exams.</strong> Five costs hide behind headline prices:
          </p>
          <ol>
            <li>
              <strong>A second purchase for Step 2 CK.</strong> UWorld, Kaplan and TrueLearn sell Step 1 and Step 2 CK separately, so the price you see
              covers half the job.
            </li>
            <li>
              <strong>A clock you can&apos;t stop.</strong> Most plans run 1 to 12 months from activation, and UWorld&apos;s can&apos;t be paused. Step 1
              and Step 2 CK are often a year or more apart, and a delayed exam date means paying again.
            </li>
            <li>
              <strong>Renewals.</strong> AMBOSS packages include a membership that renews at $149 a year unless you cancel. iatroX ($29 a month or $99
              a year) and Lecturio are subscriptions.
            </li>
            <li>
              <strong>Self-assessments.</strong> UWorld&apos;s 30-day plan includes none; they come with 90-day and longer plans or cost $50 each ($120 for
              Forms 1 to 3). The official NBME self-assessments cost from ${nbme} each whichever bank you choose.
            </li>
            <li>
              <strong>Billing in advance.</strong> Lecturio&apos;s headline is a monthly rate billed for the whole term up front, and the term totals only
              appear at checkout.
            </li>
          </ol>
          <p>
            Two things work in your favour. TrueLearn lets you activate up to 365 days after buying and USMLE-Rx up to 6 months after, so you can buy during a
            sale without starting the clock. USMLE-Rx plans don&apos;t auto-renew.
          </p>
        </Prose>
        <div className="mt-10">
          <h3 className="text-[20px] font-bold">Worked example: both exams, a year apart, about three months of practice each</h3>
          <div className="mt-5">
            <PriceTable
              caption="Listed cost of practicing for USMLE Step 1 and Step 2 CK a year apart"
              head={["Bank", "Total", "How"]}
              rows={timeline}
              min={640}
            />
          </div>
          <SourceNote className="mt-4">
            Our arithmetic from listed prices, checked {BUDGET_CHECKED} (Kaplan: {CHECKED}). USMLE-Rx lists prices for its 12-month term only. Your total depends
            on your own timeline.
          </SourceNote>
        </div>
      </Section>

      <Section id="quality" tone="surface" eyebrow="Quality" title="Is a cheap question bank good enough?">
        <Prose>
          <p>
            <strong>
              A low price doesn&apos;t make a bank worse, and a high one doesn&apos;t make it exam-like. What matters is how the questions are written and
              checked.
            </strong>{" "}
            Before you buy any bank, cheap or not, check five things in its free questions:
          </p>
          <ol>
            <li>
              <strong>Written to the exam&apos;s rules.</strong> USMLE questions follow the{" "}
              <a href={NBME_ITEM_WRITING_GUIDE.url} target="_blank" rel="noreferrer">
                NBME Item-Writing Guide
              </a>
              : a clinical vignette, a lead-in you can answer before reading the options, one best answer and no cues.
            </li>
            <li>
              <strong>Every choice explained,</strong> including why each wrong answer is wrong, not only the right one.
            </li>
            <li>
              <strong>Mapped to the official outline,</strong> so system and discipline weighting matches the{" "}
              <a href={USMLE_CONTENT_OUTLINE.url} target="_blank" rel="noreferrer">
                USMLE content outline
              </a>
              .
            </li>
            <li>
              <strong>Reviewed by a clinician</strong> before it goes live, with a way to report errors.
            </li>
            <li>
              <strong>The current exam format:</strong> timed blocks of 20 questions in 30 minutes, the format in use since May 2026 (see{" "}
              <Link href="/guides/usmle-exam-interface">the 2026 exam format</Link>).
            </li>
          </ol>
          <p>
            Argonaut meets all five: every question is written to the NBME Item-Writing Guide, mapped to the content outline and approved by a clinician (MD
            or DO), as set out in our <Link href="/editorial-policy">editorial policy</Link>. Where it falls short is size: {a.s1} Step 1 and {a.s2} Step 2 CK
            questions today, fewer than the established banks, and no full-length self-assessments of its own. ARGO, its{" "}
            <Link href="/features/argo">adaptive engine</Link>, spends your questions on your weak spots rather than in bank order, which helps a smaller
            bank go further.
          </p>
          <p>
            Whatever you buy, review every miss properly: see <Link href="/guides/how-to-review-usmle-questions">how to review USMLE questions</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="budget-plans" eyebrow="Budget plans" title="Three ways to prepare on a budget" split={false}>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            [
              "$0",
              "Free only",
              `Official USMLE samples, Argonaut's ${a.free} free questions and Library, QuantaPrep for Step 1 and iatroX's 10 a day for Step 2 CK. Good for choosing a bank and for early practice, thin for a dedicated period.`,
            ],
            [
              `From ${usd(price + nbme * 2)}`,
              "One bank, both exams",
              `Argonaut (${a.price}) for Step 1 and Step 2 CK, plus one NBME self-assessment per exam (from $${nbme} each). Add more NBME forms as your exam gets close.`,
            ],
            [
              `From ${usd(price + 199 + nbme * 2)}`,
              "Two banks for Step 1",
              `Argonaut plus TrueLearn's 90-day Step 1 SmartBank ($199) for extra volume during dedicated, with an NBME form per exam. That's less than a single 30-day UWorld QBank plus one NBME form (${usd(349 + nbme)}), and it covers both exams.`,
            ],
          ].map(([cost, title, body]) => (
            <div key={title} className="border-t-2 border-text pt-4">
              <p className="readout text-[28px] font-bold text-brand-strong">{cost}</p>
              <h3 className="mt-2 text-[18px] font-bold">{title}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
        <SourceNote className="mt-6">
          Totals from listed prices checked {BUDGET_CHECKED}; NBME self-assessments start at ${nbme} each.
        </SourceNote>
      </Section>

      <Section id="banks" tone="surface" eyebrow="The banks" title="Each cheap USMLE question bank, reviewed" split={false}>
        <div className="grid gap-16">
          {ORDER.map((k, i) => {
            if (k === "argonaut")
              return (
                <BankProfile
                  key={k}
                  id={k}
                  rank={i + 1}
                  name="Argonaut"
                  verdict={VERDICT[k]}
                  bestFor="Students who want exam-accurate, adaptive practice for both exams without paying hundreds of dollars or racing a clock."
                  price={`${a.price} once for Step 1 and Step 2 CK, no expiry${perQ ? ` (${perQ} per question)` : ""}.`}
                  pros={argo.pros}
                  cons={argo.cons}
                >
                  <InlineCta a={a} />
                </BankProfile>
              );
            const b = budgetBank(k);
            // One purchase covers both exams (AMBOSS, USMLE-Rx): say so once.
            const shared = b.step1 && b.both?.usd === b.step1.usd;
            const prices = shared
              ? `${listed(b.step1!)} (${b.step1!.plan})`
              : [b.step1 && `Step 1 ${listed(b.step1)} (${b.step1.plan})`, b.step2 && `Step 2 CK ${listed(b.step2)} (${b.step2.plan})`].filter(Boolean).join("; ");
            return (
              <BankProfile
                key={k}
                id={k}
                rank={i + 1}
                name={b.name}
                verdict={VERDICT[k]}
                bestFor={b.bestFor}
                price={`${prices}. ${b.catch}`}
                pros={b.pros}
                cons={b.cons}
                source={b.sources[0]}
                checked={b.checked}
              />
            );
          })}
        </div>
        <SourceNote className="mt-8">
          Order: the cheapest way to cover both exams first, then the banks by what each is cheapest at. Each source link above was checked on{" "}
          {BUDGET_CHECKED}, except Kaplan ({CHECKED}).
        </SourceNote>
      </Section>

      <Section eyebrow="Choosing" title="Which cheap question bank should you choose?">
        <div className="grid gap-8 md:grid-cols-2">
          {[
            ["You're taking Step 1 and Step 2 CK", `Argonaut. ${a.price} once covers both, and your access doesn't run out between them.`],
            ["You want the biggest Step 1 bank for the least", "TrueLearn's 90-day SmartBank at $199, or $149 for 30 days if you'll finish fast."],
            ["You only need Step 2 CK or Step 3", `iatroX at $99 a year, or Argonaut at ${a.price} once if you want questions you can come back to.`],
            ["You want videos with your questions", "Lecturio, from $19.99 a month, or USMLE-Rx's Rx360+ bundle at $399 for 12 months."],
            ["Your school pays, or money isn't the issue", "UWorld, bought per exam. Add Argonaut as a second bank for fresh questions."],
            ["You're not sure yet", `Do ${a.free} free Argonaut questions and the official USMLE samples first, then take the trials.`],
          ].map(([t, d]) => (
            <div key={t} className="border-t-2 border-text pt-4">
              <h3 className="text-[18px] font-bold">{t}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-[68ch] text-[16px] leading-relaxed text-muted">
          Comparing on more than price? See the{" "}
          <Link href="/guides/best-usmle-question-bank" className={LINK}>
            best USMLE question bank in 2026
          </Link>
          , ranked on six metrics, or the{" "}
          <Link href="/compare/uworld-alternatives" className={LINK}>
            UWorld alternatives
          </Link>
          .
        </p>
      </Section>
    </GuideShell>
  );
}
