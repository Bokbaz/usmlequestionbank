import { LAUNCH_REVIEW, type MedicalReview } from "./authors";

// Guides and comparisons, in one list for the guides index, the sitemap and llms.txt. Dates are
// when the content last changed meaningfully: update them only when you change the page.
// `review` is set only for pages Dr Jan has read: every guide published up to 2 December 2026.
// Guides written after that carry no review until Dr Jan signs them off.

export type GuideGroup = "exam" | "img" | "study" | "compare";

export const GUIDE_GROUPS: Record<GuideGroup, { title: string; intro: string }> = {
  exam: { title: "Registering for the exam", intro: "Eligibility, registration, fees and the exam-day format, from the official sources." },
  img: { title: "International medical graduates", intro: "The USMLE route for students and graduates of medical schools outside the US." },
  study: { title: "Studying for Step 1 and Step 2 CK", intro: "Study plans and how to learn from question banks." },
  compare: { title: "Choosing a question bank", intro: "Prices, features and accuracy, with dated sources." },
};

export type Guide = {
  path: string;
  title: string;
  h1: string;
  description: string;
  summary: string;
  published: string;
  updated: string;
  group: GuideGroup;
  review?: MedicalReview;
};

export const GUIDES: Guide[] = [
  {
    path: "/guides/best-usmle-question-bank",
    title: "Best USMLE Question Bank 2026: 5 Qbanks Ranked on 6 Metrics",
    h1: "The best USMLE question bank in 2026, ranked on six metrics",
    description:
      "UWorld, AMBOSS, Kaplan, USMLE-Rx and Argonaut ranked on accuracy, price, question count, free resources, adaptive practice and updates, with dated sources.",
    summary: "Five Qbanks compared on accuracy, price, size, free resources, adaptivity and freshness.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/guides/cheap-usmle-question-bank",
    title: "Cheap USMLE Question Banks 2026: Step 1 & Step 2 CK Priced",
    h1: "The cheapest USMLE question banks in 2026, for Step 1 and Step 2 CK",
    description:
      "Cheap USMLE question banks for Step 1 and Step 2 CK, priced from free to $749: 11 options with cost per question, hidden renewals and dated sources.",
    summary: "Step 1 and Step 2 CK Qbanks from free to $749, with what the price leaves out.",
    published: "2026-10-31",
    updated: "2026-10-31",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/guides/usmle-exam-interface",
    title: "2026 USMLE Exam Format: 30-Minute Blocks Explained",
    h1: "The 2026 USMLE exam format, explained",
    description:
      "Since May 2026, Step 1 and Step 2 CK use new software with 30-minute blocks of up to 20 questions. What changed, what didn't, and how to practice for it.",
    summary: "Blocks, timing and the new test software for Step 1 and Step 2 CK.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "exam",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/guides/usmle-step-1-study-plan",
    title: "USMLE Step 1 Study Plan: A Dedicated-Period Schedule",
    h1: "A USMLE Step 1 study plan you can adjust",
    description:
      "Build a Step 1 dedicated-period schedule: how many questions a day, when to take self-assessments, and how to split review. Includes a free plan calculator.",
    summary: "Phases, daily question targets and self-assessment timing, with a calculator.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "study",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/guides/usmle-step-2-ck-study-plan",
    title: "USMLE Step 2 CK Study Plan: Clerkships to Test Day",
    h1: "A USMLE Step 2 CK study plan, from clerkships to test day",
    description:
      "Plan Step 2 CK around clerkships and a dedicated period: daily question targets, shelf exams as checkpoints and self-assessment timing. Free plan calculator.",
    summary: "Using clerkships, shelf exams and a dedicated period, with a calculator.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "study",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/guides/how-to-review-usmle-questions",
    title: "How to Review USMLE Qbank Questions (With an Error Log)",
    h1: "How to review USMLE questions so the mistakes stop repeating",
    description:
      "A step-by-step method for reviewing USMLE Qbank questions: classify every miss, write the takeaway, keep an error log and retest on a schedule. Free template.",
    summary: "A review method, nine error types and a free error-log template.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "study",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/guides/usmle-question-bank-comparison",
    title: "USMLE Question Banks Compared (2026): Price, Size and Access",
    h1: "USMLE question banks compared",
    description:
      "UWorld, AMBOSS, Kaplan, USMLE-Rx and Argonaut compared on price, access length, advertised question counts and free trials, with dated sources.",
    summary: "Price, access length, size and free trials of five USMLE question banks.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/compare/uworld",
    title: "Argonaut vs UWorld for USMLE: Price, Features & Access",
    h1: "Argonaut vs UWorld for USMLE preparation",
    description:
      "A dated, Argonaut-written comparison of Argonaut and UWorld for USMLE Step 1 and Step 2 CK: price, access terms, question counts and how questions are written.",
    summary: "Price, access and features side by side, written by Argonaut.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/compare/uworld-alternatives",
    title: "UWorld Alternatives 2026: 4 Cheaper USMLE Qbanks Compared",
    h1: "The best UWorld alternatives for USMLE in 2026",
    description:
      "Need a UWorld alternative for Step 1 or Step 2 CK? Argonaut, USMLE-Rx, AMBOSS and Kaplan compared on price, access, size, free trials and adaptive practice.",
    summary: "Four cheaper Qbanks compared with UWorld, and when to stay.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/compare/amboss-alternatives",
    title: "AMBOSS Alternatives 2026: USMLE Qbanks With No Membership",
    h1: "The best AMBOSS alternatives for USMLE in 2026",
    description:
      "Need an AMBOSS alternative for Step 1 or Step 2 CK? Argonaut, UWorld, USMLE-Rx and Kaplan compared on price, renewals, size, free trials and adaptivity.",
    summary: "Qbanks without a yearly membership, compared with AMBOSS.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/compare/kaplan-alternatives",
    title: "Kaplan Qbank Alternatives 2026: USMLE Step 1 and Step 2 CK",
    h1: "The best Kaplan Qbank alternatives for USMLE in 2026",
    description:
      "Need a Kaplan Qbank alternative for USMLE? Argonaut, UWorld, USMLE-Rx and AMBOSS compared on price, both-exam coverage, size, free trials and adaptivity.",
    summary: "Covering both exams for less than Kaplan's two Qbanks.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
  {
    path: "/compare/usmle-rx-alternatives",
    title: "USMLE-Rx Alternatives 2026: Qbanks With No Yearly Renewal",
    h1: "The best USMLE-Rx alternatives in 2026",
    description:
      "Need a USMLE-Rx alternative? Argonaut, UWorld, AMBOSS and Kaplan compared with Qmax on price, access length, size, free trials and adaptive practice.",
    summary: "Alternatives to Qmax's 12-month subscription, compared.",
    published: "2026-10-11",
    updated: "2026-10-11",
    group: "compare",
    review: LAUNCH_REVIEW,
  },
];

// Exam registration and international-graduate guides (content in guide-docs.ts). Written by the
// editorial team and reviewed by Dr Jan on 2 December 2026.
const D = "2026-12-02";
GUIDES.push(
  {
    path: "/guides/usmle-step-1-registration",
    title: "USMLE Step 1 Registration 2027: Steps, Fees and Dates",
    h1: "How to register for USMLE Step 1",
    description: "Register for USMLE Step 1 step by step: MyUSMLE or the FSMB portal, eligibility periods, the $695 fee, scheduling with Prometric, rescheduling and extensions.",
    summary: "Where to apply, what it costs and how scheduling works.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "exam",
  },
  {
    path: "/guides/usmle-step-2-ck-registration",
    title: "USMLE Step 2 CK Registration 2027: Steps, Fees and Dates",
    h1: "How to register for USMLE Step 2 CK",
    description: "Register for USMLE Step 2 CK: MyUSMLE or the FSMB portal, eligibility periods, the $695 fee and $235 region fee, Prometric scheduling and attempt limits.",
    summary: "Applying, paying and booking Step 2 CK, from the official rules.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "exam",
  },
  {
    path: "/guides/usmle-fees",
    title: "USMLE Fees 2026 and 2027: Step 1, Step 2 CK and Step 3",
    h1: "USMLE fees for 2026 and 2027",
    description: "USMLE fees: $695 for Step 1 or Step 2 CK, region fees of $210 and $235 outside the US and Canada, India's 18% tax, Step 3, rescheduling and extensions.",
    summary: "Every exam fee in one table, with worked totals.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "exam",
  },
  {
    path: "/guides/usmle-eligibility",
    title: "USMLE Eligibility Requirements: Step 1, Step 2 CK and Step 3",
    h1: "USMLE eligibility requirements",
    description: "Who can take USMLE Step 1, Step 2 CK and Step 3: LCME, COCA and World Directory schools, status changes, attempt limits, retakes and Step 3 rules.",
    summary: "Who can sit each Step, attempt limits and retakes.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "exam",
  },
  {
    path: "/guides/usmle-for-international-medical-graduates",
    title: "USMLE for International Medical Graduates (IMGs): The Full Route",
    h1: "The USMLE route for international medical graduates",
    description: "How IMGs get from medical school to US residency: Step 1, Step 2 CK, ECFMG Certification, residency and Step 3, with registration, fees and attempt limits.",
    summary: "Step 1, Step 2 CK, ECFMG Certification, residency, Step 3.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "img",
  },
  {
    path: "/guides/usmle-for-indian-medical-students",
    title: "USMLE for Indian Medical Students: Eligibility, Fees, Test Centers",
    h1: "USMLE for Indian medical students and graduates",
    description: "USMLE from India: MBBS eligibility, registering through the FSMB, $695 fees plus region fee and 18% Indian tax, Prometric testing and ECFMG Certification.",
    summary: "Eligibility, fees and tax, and testing in India.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "img",
  },
  {
    path: "/guides/usmle-for-pakistani-medical-students",
    title: "USMLE for Pakistani Medical Students: Eligibility, Fees, Steps",
    h1: "USMLE for Pakistani medical students and graduates",
    description: "USMLE from Pakistan: MBBS eligibility, registering through the FSMB, $695 fees plus region fees, Prometric test centers, ECFMG Certification and residency.",
    summary: "Eligibility, registration and fees from Pakistan.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "img",
  },
  {
    path: "/guides/usmle-for-uk-medical-graduates",
    title: "USMLE for UK Medical Graduates: Eligibility, Fees and Planning",
    h1: "USMLE for UK medical students and graduates",
    description: "USMLE for UK graduates: IMG registration through the FSMB, fees and region fees, US exam conventions, timing around the Foundation Programme, ECFMG Certification.",
    summary: "The IMG route from a UK medical school.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "img",
  },
  {
    path: "/guides/usmle-for-european-medical-graduates",
    title: "USMLE for European Medical Graduates: Eligibility and Fees",
    h1: "USMLE for European medical students and graduates",
    description: "USMLE from Europe: checking your school's World Directory listing, FSMB registration, fees and region fees, Prometric centers and ECFMG Certification.",
    summary: "Eligibility and registration from a European school.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "img",
  },
  {
    path: "/guides/usmle-for-australian-medical-graduates",
    title: "USMLE for Australian Medical Graduates: Eligibility and Fees",
    h1: "USMLE for Australian medical students and graduates",
    description: "USMLE for Australian graduates: IMG registration through the FSMB, fees and region fees, US exam conventions, timing around internship, ECFMG Certification.",
    summary: "The IMG route from an Australian medical school.",
    published: D,
    updated: D,
    review: LAUNCH_REVIEW,
    group: "img",
  },
);

export function guide(path: string) {
  const g = GUIDES.find((x) => x.path === path);
  if (!g) throw new Error(`Unknown guide ${path}`);
  return g;
}
