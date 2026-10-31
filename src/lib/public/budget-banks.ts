import { CHECKED, type Source, competitor } from "@/lib/public/competitors";

// Prices for /guides/cheap-usmle-question-bank, as each company's own website listed them on the
// date in `checked`. Kaplan's site refused automated checks on BUDGET_CHECKED, so its figures stay
// as of CHECKED (competitors.ts). Question counts are advertised figures, not verified by us.

export const BUDGET_CHECKED = "31 October 2026";
export const BUDGET_CHECKED_ISO = "2026-10-31";

export type ExamOffer = {
  /** Cheapest listed plan for this exam on its own, in USD. */
  usd: number;
  /** What that plan buys, as listed. */
  plan: string;
  /** True when the company lists only a starting price. */
  from?: boolean;
  /** Advertised question count used for cost per question; null when the company gives none. */
  questions: number | null;
  questionsLabel: string;
};

export type BudgetBank = {
  key: string;
  name: string;
  product: string;
  step1: ExamOffer | null;
  step2: ExamOffer | null;
  /** The cheapest listed way to get both Step 1 and Step 2 CK questions, if the bank covers both. */
  both: { usd: number; from?: boolean; buys: string; more: string } | null;
  access: string;
  /** What you can use before paying. */
  free: string;
  /** The cost that the headline price leaves out. */
  catch: string;
  bestFor: string;
  pros: string[];
  cons: string[];
  checked: string;
  sources: Source[];
};

const TRUELEARN_S1 = "https://truelearn.com/usmle/step-1-prep-smartbank/";
const TRUELEARN_S2 = "https://truelearn.com/usmle/usmle-step-2-ck-shelf/";
const LECTURIO_S1 = "https://www.lecturio.com/usmle-step-1/";
const LECTURIO_PRICING = "https://www.lecturio.com/pricing/";
const IATROX_PRICING = "https://www.iatrox.com/pricing";
const UWORLD_S1 = "https://medical.uworld.com/usmle/usmle-step-1/";
const UWORLD_S2 = "https://medical.uworld.com/usmle/usmle-step-2-ck/";
const AMBOSS_S1 = "https://www.amboss.com/us/usmle/step1";
const AMBOSS_S2 = "https://www.amboss.com/us/usmle/step2";
const RX_PRICING = "https://usmle-rx.com/pricing/";

export const BUDGET_BANKS: BudgetBank[] = [
  {
    key: "truelearn",
    name: "TrueLearn",
    product: "USMLE Step 1 SmartBank; Step 2 CK/Shelf SmartBank",
    step1: { usd: 149, plan: "30 days", questions: 3200, questionsLabel: "3,200+" },
    step2: { usd: 199, plan: "30 days", questions: 4300, questionsLabel: "4,300+ Step 2 CK and shelf" },
    both: { usd: 348, buys: "30 days of each SmartBank ($149 + $199)", more: "$999 for 365 days of each (USMLE Mastery Bundle)" },
    access: "30 to 545 days (Step 1) or 30 to 365 days (Step 2 CK)",
    free: "5-day trial with 120 questions per exam",
    catch: "Each exam is a separate SmartBank with its own clock. Step 1 runs $149 for 30 days to $419 for 545 days; Step 2 CK $199 for 30 days to $449 for 365 days.",
    bestFor: "Students who want a large, low-cost Step 1 bank for one dedicated period.",
    pros: [
      "The cheapest of the big Step 1 banks: $149 for 30 days or $199 for 90 days.",
      "A real trial: 120 questions over 5 days for each exam.",
      "Up to 365 days to activate after you buy, so you can buy early without starting the clock.",
    ],
    cons: [
      "Step 1 and Step 2 CK are separate purchases, each time-limited.",
      "Its Step 2 CK bank costs more than its Step 1 bank: $199 to $449.",
      "Picmonic bundles cost extra.",
    ],
    checked: BUDGET_CHECKED,
    sources: [
      { label: "TrueLearn USMLE Step 1 SmartBank", url: TRUELEARN_S1 },
      { label: "TrueLearn USMLE Step 2 CK/Shelf SmartBank", url: TRUELEARN_S2 },
    ],
  },
  {
    key: "iatrox",
    name: "iatroX",
    product: "US plan (USMLE Step 2 CK and Step 3, ABIM, ABEM, ABFM)",
    step1: null,
    step2: { usd: 99, plan: "1 year; or $29 a month", questions: null, questionsLabel: "Not stated" },
    both: null,
    access: "Monthly or yearly subscription",
    free: "Up to 10 questions a day without an account, shared across exams",
    catch: "It doesn't cover Step 1, it doesn't state how many Step 2 CK questions it has, and it is a subscription: $99 a year or $29 a month.",
    bestFor: "Step 2 CK or Step 3 students who want a low-cost subscription with an AI tutor.",
    pros: [
      "$99 a year covers Step 2 CK, Step 3 and three US specialty boards.",
      "Ten free questions a day with explanations, no account needed.",
      "A 7-day money-back guarantee on the annual plan.",
    ],
    cons: ["No Step 1 bank.", "No question count published on its pricing page.", "Monthly payments are non-refundable."],
    checked: BUDGET_CHECKED,
    sources: [{ label: "iatroX pricing", url: IATROX_PRICING }],
  },
  {
    key: "lecturio",
    name: "Lecturio",
    product: "Medical Premium (videos, library and Qbank)",
    step1: { usd: 19.99, plan: "a month, billed per 3, 12 or 24-month term", from: true, questions: null, questionsLabel: "2,200+" },
    step2: null,
    both: null,
    access: "3, 12 or 24-month subscription terms",
    free: "7-day free trial, then billed",
    catch: "The headline is a monthly rate billed in advance for the whole term, and the term totals only appear at checkout.",
    bestFor: "Preclinical students who want lecture videos and a Qbank in one subscription.",
    pros: ["Video lectures, a medical library and a Qbank in one plan.", "A 7-day free trial.", "Longer terms lower the monthly rate."],
    cons: [
      "A subscription: the monthly rate is billed per term.",
      "2,200+ Step 1 questions, fewer than TrueLearn, Kaplan, AMBOSS or UWorld advertise.",
      "Term totals aren't shown on its pricing pages.",
    ],
    checked: BUDGET_CHECKED,
    sources: [
      { label: "Lecturio USMLE Step 1", url: LECTURIO_S1 },
      { label: "Lecturio pricing", url: LECTURIO_PRICING },
    ],
  },
  {
    key: "usmle-rx",
    name: "USMLE-Rx",
    product: "Qmax (Step 1 and Step 2 CK)",
    step1: { usd: 299, plan: "12 months, both exams", questions: 5500, questionsLabel: "5,500+ across both exams" },
    step2: { usd: 299, plan: "12 months, both exams", questions: 5500, questionsLabel: "5,500+ across both exams" },
    both: { usd: 299, buys: "12 months of Qmax, both exams", more: "$399 for the Rx360+ bundle; plans of 1 to 36 months are offered" },
    access: "1 to 36 months; doesn't auto-renew",
    free: "5-day free trial of Rx360+, no card needed",
    catch: "Twelve months is often not enough to reach both exams: Step 1 and Step 2 CK are frequently a year or more apart.",
    bestFor: competitor("usmle-rx").bestFor,
    pros: ["Step 1 and Step 2 CK in one purchase.", "5,500+ questions and three self-assessments.", "Plans don't auto-renew, and you have up to 6 months to activate."],
    cons: competitor("usmle-rx").cons,
    checked: BUDGET_CHECKED,
    sources: [{ label: "USMLE-Rx pricing and FAQ", url: RX_PRICING }],
  },
  {
    key: "kaplan",
    name: "Kaplan",
    product: competitor("kaplan").product,
    step1: { usd: 199, plan: "starting plan", from: true, questions: 3200, questionsLabel: "3,200+" },
    step2: { usd: 159, plan: "starting plan", from: true, questions: 3100, questionsLabel: "3,100+" },
    both: { usd: 358, from: true, buys: "two Qbanks, from $199 + $159", more: "Access length varies by plan" },
    access: competitor("kaplan").access,
    free: competitor("kaplan").tryFree,
    catch: "The listed prices are starting prices: access length and the full price depend on the plan you pick.",
    bestFor: competitor("kaplan").bestFor,
    pros: ["Two full-length practice tests with each Qbank.", "A 7-day free trial.", "Questions link to Kaplan's Lecture Notes books."],
    cons: competitor("kaplan").cons,
    checked: CHECKED,
    sources: competitor("kaplan").sources,
  },
  {
    key: "amboss",
    name: "AMBOSS",
    product: "Qbank with a 1-year membership",
    step1: { usd: 298, plan: "1-month Qbank + 1-year membership, both exams", questions: 5800, questionsLabel: "2,840+ Step 1 (5,800+ in the whole Qbank)" },
    step2: { usd: 298, plan: "1-month Qbank + 1-year membership, both exams", questions: 5800, questionsLabel: "4,100+ Step 2 CK and shelf (5,800+ in the whole Qbank)" },
    both: { usd: 298, buys: "1-month Qbank + 1-year membership (the Qbank includes both exams)", more: "$378 for 6 months, $448 for 12 months; membership renews at $149 a year" },
    access: "1, 6 or 12 months of Qbank, plus a membership that renews yearly",
    free: "5-day free trial",
    catch: "Every package includes a membership that renews at $149 a year unless you cancel.",
    bestFor: competitor("amboss").bestFor,
    pros: competitor("amboss").pros,
    cons: competitor("amboss").cons,
    checked: BUDGET_CHECKED,
    sources: [
      { label: "AMBOSS Step 1 page and pricing", url: AMBOSS_S1 },
      { label: "AMBOSS Step 2 CK page and pricing", url: AMBOSS_S2 },
    ],
  },
  {
    key: "uworld",
    name: "UWorld",
    product: "QBank, one exam per purchase",
    step1: { usd: 349, plan: "30 days", questions: 3600, questionsLabel: "3,600+" },
    step2: { usd: 349, plan: "30 days", questions: 4250, questionsLabel: "4,250+ Step 2 CK and shelf" },
    both: { usd: 698, buys: "30 days of each QBank ($349 + $349)", more: "$1,158 for 360 days of each; $1,498 for 730 days of each" },
    access: "30 to 730 days; can't be paused once activated",
    free: "No trial account; a demo with a few sample questions",
    catch: "The 30-day plan includes no self-assessments; they come with 90-day and longer plans or cost $50 each ($120 for Forms 1 to 3).",
    bestFor: competitor("uworld").bestFor,
    pros: competitor("uworld").pros,
    cons: competitor("uworld").cons,
    checked: BUDGET_CHECKED,
    sources: [
      { label: "UWorld Step 1 page, pricing and FAQ", url: UWORLD_S1 },
      { label: "UWorld Step 2 CK page and pricing", url: UWORLD_S2 },
    ],
  },
];

export function budgetBank(key: string) {
  const b = BUDGET_BANKS.find((x) => x.key === key);
  if (!b) throw new Error(`Unknown budget bank ${key}`);
  return b;
}

// Free practice that isn't a paid bank's trial.
export const FREE_BANKS: { name: string; exams: string; what: string; limit: string; source: Source }[] = [
  {
    name: "USMLE sample questions",
    exams: "Step 1 and Step 2 CK",
    what: "Official sample questions in the interactive testing experience, from the USMLE program itself",
    limit: "Free from usmle.org, no purchase needed",
    source: { label: "USMLE Step 1 and Step 2 CK materials (usmle.org)", url: "https://www.usmle.org/exam-resources/step-1-materials" },
  },
  {
    name: "QuantaPrep",
    exams: "Step 1",
    what: "Describes itself as a free Step 1 question bank, “free forever”, covering all 18 Step 1 systems",
    limit: "No question count stated",
    source: { label: "QuantaPrep", url: "https://quantaprep.com/" },
  },
  {
    name: "MedAll",
    exams: "Step 1",
    what: "Advertises 3,500+ free board-style questions",
    limit: "The same page also asks you to register interest for its launch, and says MedAll is “exploring options” to keep it free",
    source: { label: "MedAll USMLE Step 1 question bank", url: "https://medall.org/question-banks/usmle-step1" },
  },
  {
    name: "iatroX",
    exams: "Step 2 CK and Step 3",
    what: "Sample questions with explanations, no account needed",
    limit: "Up to 10 a day, shared across exams",
    source: { label: "iatroX pricing", url: IATROX_PRICING },
  },
];

// The official practice exams every student should budget for, whatever bank they use.
export const NBME_SELF_ASSESSMENTS = {
  from: 62,
  forms: 7,
  questionsPerForm: 200,
  sources: [
    {
      label: "NBME Comprehensive Basic Science Self-Assessment",
      url: "https://www.nbme.org/examinees/self-assessments/comprehensive-basic-science-self-assessment",
    },
    {
      label: "NBME Comprehensive Clinical Science Self-Assessment",
      url: "https://www.nbme.org/examinees/self-assessments/comprehensive-clinical-science-self-assessment",
    },
  ] satisfies Source[],
};

export const USMLE_STEP2_SAMPLES: Source = { label: "USMLE Step 2 CK materials (usmle.org)", url: "https://www.usmle.org/exam-resources/step-2-ck-materials" };
