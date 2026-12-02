// Exam-registration and international-graduate guides, as data rendered by
// app/(marketing)/guides/[slug]. Every fact about the exam comes from an official source listed
// on the page, checked on FEES.checked: the 2027 USMLE Bulletin of Information, usmle.org/apply,
// the FSMB and NBME registration pages, ECFMG and Prometric. Anything those sources don't state
// (local test-center addresses, ECFMG fees, national rules) is left to the official site instead
// of guessed. Written by the editorial team; not yet medically reviewed (see guides.ts).

import type { FaqItem } from "@/components/marketing/faq";
import { EXAMS, USMLE_SOURCES } from "@/lib/exams";
import type { Ref } from "./hubs";

export const FEES = {
  checked: "2 December 2026",
  /** Step 1 and Step 2 CK application fee, 2026 and 2027 eligibility periods (usmle.org/apply). */
  application: 695,
  /** Region fees for testing outside the US and Canada ("not a USMLE fee", usmle.org/apply). */
  regionStep1: 210,
  regionStep2: 235,
  /** Indian tax on Step 1 and Step 2 testing in India since 4 December 2024 (usmle.org/apply). */
  indiaTaxPct: 18,
  /** Step 3 application fee (FSMB fee schedule, 2026 and 2027). */
  step3: 955,
};

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export const SRC = {
  apply: { label: "USMLE: How to apply, with current fees", url: "https://www.usmle.org/apply/" },
  bulletin: { label: "USMLE 2027 Bulletin of Information (PDF)", url: "https://www.usmle.org/sites/default/files/2026-08/2027Bulletin.pdf" },
  fsmb: { label: "FSMB: Register for the USMLE (students and graduates of schools outside the US)", url: "https://www.fsmb.org/for-physicians/register-for-usmle/" },
  fsmbFees: { label: "FSMB: USMLE application fees", url: "https://www.fsmb.org/usmle/usmle-application-fees/" },
  nbme: { label: "NBME: USMLE registration for US students and graduates", url: "https://www.nbme.org/examinees/united-states-medical-licensing-exam-usmle" },
  ecfmg: { label: "ECFMG Certification requirements", url: "https://www.ecfmg.org/certification/index.html" },
  wdoms: { label: "World Directory of Medical Schools", url: "https://www.wdoms.org/" },
  prometric: { label: "Prometric: USMLE scheduling and test centers", url: "https://www.prometric.com/usmle" },
  format: { label: "USMLE: test delivery software updates, May 2026", url: USMLE_SOURCES.format },
  step3: { label: "FSMB: USMLE Step 3", url: "https://www.fsmb.org/step-3" },
} satisfies Record<string, Ref>;

export type Block =
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { facts: [string, string][] }
  | { note: string }
  | { table: { caption: string; head: string[]; rows: string[][] } };

export type GuideDoc = {
  path: string;
  summary: string;
  sections: { eyebrow?: string; title: string; blocks: Block[] }[];
  faq: FaqItem[];
  sources: Ref[];
  related: string[];
  cta: { title: string; body: string; primary: { href: string; label: string }; secondary?: { href: string; label: string } };
};

// ------------------------------------------------------------------ shared blocks

const ELIGIBLE: string[] = [
  "A student officially enrolled in, or a graduate of, a US MD program accredited by the LCME.",
  "A student officially enrolled in, or a graduate of, a US DO program accredited by the COCA.",
  "A student officially enrolled in, or a graduate of, a medical school outside the US that is listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements, and that meets ECFMG's other eligibility criteria.",
];

const ATTEMPTS: string[] = [
  "Four or more attempts at a Step without passing, including incomplete attempts, make you ineligible for every Step. Attempts at the old Step 2 CS count toward this limit.",
  "No more than three attempts at the same Step in 12 months. A fourth attempt must be at least 12 months after your first and at least 6 months after your most recent.",
  "Once you pass a Step you can't retake it, except to meet a time limit set by a US licensing authority.",
];

const SCHEDULING: string[] = [
  "Your scheduling permit arrives by email once your application is processed. You then book a test date with Prometric.",
  "Prometric may not offer dates more than six months ahead. Seats are first come, first served, so book soon after the permit arrives and early in your eligibility period.",
  "You can reschedule within your eligibility period. Changes in the 45 calendar days before your appointment cost a fee.",
  "If you can't test in your eligibility period, the organization that registered you may grant a one-time extension to the next contiguous period, for a fee. Otherwise you reapply and pay again: fees are non-refundable and non-transferable.",
];

const intlRegistration = (where: string): Block[] => [
  {
    p: `Students and graduates of medical schools outside the US apply through the FSMB's USMLE portal under the 2027 Bulletin. (ECFMG handled these applications before the USMLE service transition, and it still decides whether you meet its eligibility requirements.) The application fee is ${usd(FEES.application)} for Step 1 or Step 2 CK, paid in US dollars.`,
  },
  {
    p: `Testing outside the US and Canada adds a region fee: ${usd(FEES.regionStep1)} for Step 1 and ${usd(FEES.regionStep2)} for Step 2 CK. The USMLE program notes this is not a USMLE fee.${where === "India" ? ` Testing in India also carries an ${FEES.indiaTaxPct}% Indian tax on Step 1 and Step 2, in place since 4 December 2024.` : ""}`,
  },
  { p: "Enter your name exactly as it appears on the unexpired, government-issued photo ID you'll bring on test day. A mismatch can stop you testing." },
];

const examFacts = (): [string, string][] => [
  ["Step 1", `about ${EXAMS.step1.official.items} questions, ${EXAMS.step1.official.blocks} blocks of ${EXAMS.step1.official.minutesPerBlock} minutes, up to ${EXAMS.step1.official.dayHours} hours`],
  ["Step 2 CK", `about ${EXAMS.step2ck.official.items} questions, ${EXAMS.step2ck.official.blocks} blocks of ${EXAMS.step2ck.official.minutesPerBlock} minutes, up to ${EXAMS.step2ck.official.dayHours} hours`],
  ["To pass", "typically about 60% of questions correct (the exact standard varies by Step and form)"],
];

const afterExams = (home: string): Block[] => [
  {
    ol: [
      "Pass Step 1 and Step 2 CK.",
      "Complete ECFMG Certification. The USMLE exams are part of it; ECFMG sets its other requirements, such as verifying your medical credentials. Check its current requirements before you plan dates.",
      "Apply for US residency. Programs accredited by the ACGME need international graduates to hold ECFMG Certification before training starts.",
      "Take Step 3, usually during residency. It needs passes on Step 1 and Step 2 CK, your degree and a valid ECFMG Certificate.",
    ],
  },
  { p: `Passing the USMLE doesn't register you to practice in ${home}. Your own regulator's rules still apply there.` },
];

// ------------------------------------------------------------------ guides

const STEP1_REG: GuideDoc = {
  path: "/guides/usmle-step-1-registration",
  summary: `Register for Step 1 through **MyUSMLE** if you study at a US MD or DO school, or through the **FSMB's USMLE portal** if your school is outside the US. Choose a three-month eligibility period and pay the ${usd(FEES.application)} application fee (plus a ${usd(FEES.regionStep1)} region fee if you test outside the US or Canada). Your scheduling permit comes by email; then you book a date with Prometric.`,
  sections: [
    {
      eyebrow: "Step by step",
      title: "How to register for Step 1",
      blocks: [
        {
          ol: [
            "Check you're eligible: enrolled in or graduated from an LCME-accredited MD program, a COCA-accredited DO program, or a school outside the US listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements. You must be eligible when you apply and on test day. [Eligibility in full](/guides/usmle-eligibility).",
            "Apply through the right organization: MyUSMLE (NBME) for students and graduates of US schools, the FSMB's USMLE portal for students and graduates of schools outside the US.",
            "Choose a three-month eligibility period. You must test inside it.",
            "Ask for test accommodations on the application if you need them; the request itself goes through MyUSMLE.",
            `Pay the ${usd(FEES.application)} application fee, plus the ${usd(FEES.regionStep1)} region fee if you'll test outside the US and Canada.`,
            "Watch your email for the scheduling permit, then book your test date with Prometric.",
          ],
        },
        { note: "Use the same USMLE ID for everything once you have one. Creating a second ID can be treated as an attempt to subvert the exam." },
      ],
    },
    {
      eyebrow: "After you apply",
      title: "Scheduling, rescheduling and extensions",
      blocks: [{ ul: SCHEDULING }],
    },
    {
      eyebrow: "The exam",
      title: "What you're registering for",
      blocks: [
        { facts: examFacts().slice(0, 1).concat([examFacts()[2]]) },
        {
          p: `Step 1 has used the new test software, with 30-minute blocks of 20 questions, since ${EXAMS.step1.official.since}. The average time per question is still 90 seconds. Step 1 results are reported as pass or fail. [How the 2026 format works](/guides/usmle-exam-interface).`,
        },
      ],
    },
    { eyebrow: "Limits", title: "Attempts and retakes", blocks: [{ ul: ATTEMPTS }] },
  ],
  faq: [
    { q: "How much does it cost to register for Step 1?", a: `${usd(FEES.application)} for the application, for 2026 and 2027 eligibility periods. Testing outside the US and Canada adds a ${usd(FEES.regionStep1)} region fee. [All USMLE fees](/guides/usmle-fees).` },
    { q: "When should I register?", a: "Once you know roughly when you'll be ready. Pick an eligibility period that covers your target date with some room either side, and book with Prometric as soon as the permit arrives: seats go first come, first served, and dates open at most about six months ahead." },
    { q: "Can I change my Step 1 date?", a: "Yes, within your eligibility period, through Prometric. Changes in the 45 days before your appointment cost a fee. Outside the period you need a one-time extension (for a fee) or a new application." },
    { q: "Can I register while I'm still a student?", a: "Yes, if you're officially enrolled at an eligible school. You must still be eligible on test day: students who are dismissed or withdraw are not, even while appealing." },
    { q: "Do international students register differently?", a: "Yes. Under the 2027 Bulletin, students and graduates of schools outside the US apply through the FSMB's USMLE portal, not MyUSMLE. [The full international route](/guides/usmle-for-international-medical-graduates)." },
  ],
  sources: [SRC.apply, SRC.bulletin, SRC.nbme, SRC.fsmb, SRC.prometric, SRC.format],
  related: ["/guides/usmle-step-2-ck-registration", "/guides/usmle-fees", "/guides/usmle-eligibility", "/guides/usmle-step-1-study-plan"],
  cta: {
    title: "Registered? Start practicing.",
    body: "Take a free Step 1 practice test now: 5 to 20 questions, tutor or timed, scored by subject.",
    primary: { href: "/free-usmle-step-1-practice-test", label: "Free Step 1 practice test" },
    secondary: { href: "/usmle-step-1-question-bank", label: "Step 1 question bank" },
  },
};

const STEP2_REG: GuideDoc = {
  path: "/guides/usmle-step-2-ck-registration",
  summary: `Register for Step 2 CK the same way as Step 1: **MyUSMLE** for US MD and DO schools, the **FSMB's USMLE portal** for schools outside the US. The application fee is ${usd(FEES.application)}, plus a ${usd(FEES.regionStep2)} region fee if you test outside the US or Canada. You choose a three-month eligibility period, get a scheduling permit by email and book with Prometric.`,
  sections: [
    {
      eyebrow: "Step by step",
      title: "How to register for Step 2 CK",
      blocks: [
        {
          ol: [
            "Confirm you're eligible when you apply and on test day: an LCME-accredited MD program, a COCA-accredited DO program, or a school outside the US listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements. [Eligibility in full](/guides/usmle-eligibility).",
            "Apply through MyUSMLE (US schools) or the FSMB's USMLE portal (schools outside the US). Use your existing USMLE ID if you have one from Step 1.",
            "Choose a three-month eligibility period.",
            "Request test accommodations on the application if you need them.",
            `Pay ${usd(FEES.application)}, plus ${usd(FEES.regionStep2)} if you'll test outside the US and Canada.`,
            "Book with Prometric once your scheduling permit arrives by email.",
          ],
        },
      ],
    },
    { eyebrow: "After you apply", title: "Scheduling, rescheduling and extensions", blocks: [{ ul: SCHEDULING }] },
    {
      eyebrow: "The exam",
      title: "What you're registering for",
      blocks: [
        { facts: [examFacts()[1], examFacts()[2]] },
        {
          p: `Since ${EXAMS.step2ck.official.since}, Step 2 CK runs in 30-minute blocks of 18 to 20 questions, about 90 seconds a question. Unlike Step 1, it reports a three-digit score as well as pass or fail; the USMLE website lists the current minimum passing score. [Plan your Step 2 CK study](/guides/usmle-step-2-ck-study-plan).`,
        },
      ],
    },
    { eyebrow: "Limits", title: "Attempts and retakes", blocks: [{ ul: ATTEMPTS }] },
  ],
  faq: [
    { q: "How much does Step 2 CK cost?", a: `${usd(FEES.application)} for the application in 2026 and 2027, plus a ${usd(FEES.regionStep2)} region fee for testing outside the US and Canada. [All USMLE fees](/guides/usmle-fees).` },
    { q: "Can I reschedule Step 2 CK?", a: "Yes, within your eligibility period through Prometric, with a fee for changes in the 45 days before your appointment. If you can't test in the period, ask the organization that registered you about a one-time extension, for a fee." },
    { q: "What score do I need to pass Step 2 CK?", a: "The USMLE program sets a minimum passing score and posts it on its website. As a rough guide, examinees typically need about 60% of questions correct, but the exact figure varies by form." },
    { q: "Can I retake Step 2 CK to improve a passing score?", a: "No. Once you pass a Step you can't retake it, except to meet a time limit set by a US licensing authority." },
  ],
  sources: [SRC.apply, SRC.bulletin, SRC.nbme, SRC.fsmb, SRC.prometric, SRC.format],
  related: ["/guides/usmle-step-1-registration", "/guides/usmle-fees", "/guides/usmle-step-2-ck-study-plan", "/guides/usmle-for-international-medical-graduates"],
  cta: {
    title: "Registered? Start practicing.",
    body: "Take a free Step 2 CK practice test now: clinical vignettes on diagnosis and management, scored by subject.",
    primary: { href: "/free-usmle-step-2-ck-practice-test", label: "Free Step 2 CK practice test" },
    secondary: { href: "/usmle-step-2-ck-question-bank", label: "Step 2 CK question bank" },
  },
};

const FEES_GUIDE: GuideDoc = {
  path: "/guides/usmle-fees",
  summary: `Step 1 and Step 2 CK each cost **${usd(FEES.application)}** to apply for in 2026 and 2027. Testing outside the US and Canada adds a region fee of **${usd(FEES.regionStep1)}** (Step 1) or **${usd(FEES.regionStep2)}** (Step 2 CK), and testing in India adds an ${FEES.indiaTaxPct}% tax. Step 3 costs ${usd(FEES.step3)}. Fees are non-refundable, so pick your eligibility period carefully.`,
  sections: [
    {
      eyebrow: "Checked " + FEES.checked,
      title: "USMLE fees at a glance",
      blocks: [
        {
          table: {
            caption: "USMLE fees for 2026 and 2027 eligibility periods",
            head: ["Fee", "Amount", "Who pays it"],
            rows: [
              ["Step 1 application", usd(FEES.application), "Everyone taking Step 1"],
              ["Step 2 CK application", usd(FEES.application), "Everyone taking Step 2 CK"],
              ["Step 1 region fee", usd(FEES.regionStep1), "Testing outside the US and Canada"],
              ["Step 2 CK region fee", usd(FEES.regionStep2), "Testing outside the US and Canada"],
              ["Indian tax", `${FEES.indiaTaxPct}%`, "Step 1 and Step 2 testing in India (since 4 December 2024)"],
              ["Step 3 application", usd(FEES.step3), "Through the FSMB, after Step 1 and Step 2 CK"],
              ["Rescheduling", "Fee varies", "Changing your Prometric date in the 45 days before it"],
              ["Eligibility period extension", "Fee varies", "A one-time move to the next three-month period"],
            ],
          },
        },
        { note: "The region fee is charged for testing outside the US and Canada; the USMLE program notes it is not a USMLE fee. NBME lists the extension fee for US students; students and graduates of international schools should check the FSMB's fee schedule." },
      ],
    },
    {
      eyebrow: "Worked examples",
      title: "What Step 1 and Step 2 CK cost together",
      blocks: [
        {
          facts: [
            ["Testing in the US or Canada", `${usd(FEES.application * 2)} for both`],
            ["Testing elsewhere (not India)", `${usd(FEES.application * 2 + FEES.regionStep1 + FEES.regionStep2)} for both (${usd(FEES.application + FEES.regionStep1)} + ${usd(FEES.application + FEES.regionStep2)})`],
            ["Testing in India", `${usd(FEES.application * 2 + FEES.regionStep1 + FEES.regionStep2)} plus the ${FEES.indiaTaxPct}% Indian tax`],
          ],
        },
        { p: "These are exam fees only. International graduates also pay ECFMG for Certification, and everyone pays for preparation and, if needed, travel to a test center." },
      ],
    },
    {
      eyebrow: "Avoid paying twice",
      title: "How to keep fees down",
      blocks: [
        {
          ul: [
            "Pick an eligibility period you can actually test in, and book with Prometric early in it: fees are non-refundable and non-transferable.",
            "Reschedule more than 45 days out where you can; changes inside that window cost a fee.",
            "If your plans slip, ask about the one-time extension before the period ends. Missing it entirely means a new application and full fee.",
            "Spend less on preparation: a $48 question bank with free practice tests covers both exams. [Cheap USMLE question banks compared](/guides/cheap-usmle-question-bank).",
          ],
        },
      ],
    },
  ],
  faq: [
    { q: "How much does USMLE Step 1 cost?", a: `${usd(FEES.application)} for the application. Add ${usd(FEES.regionStep1)} if you test outside the US and Canada, and an ${FEES.indiaTaxPct}% tax if you test in India.` },
    { q: "How much does Step 2 CK cost?", a: `${usd(FEES.application)}, plus ${usd(FEES.regionStep2)} for testing outside the US and Canada.` },
    { q: "Are USMLE fees refundable?", a: "No. The Bulletin says fees are non-refundable and non-transferable. If you can't test in your eligibility period, ask about a one-time extension (for a fee) before it ends." },
    { q: "Did USMLE fees change for 2027?", a: `Not for Step 1 and Step 2 CK: usmle.org lists ${usd(FEES.application)} for both 2026 and 2027.` },
    { q: "Do international graduates pay more?", a: "The application fee is the same. Testing outside the US and Canada adds a region fee, and ECFMG Certification has its own fees." },
  ],
  sources: [SRC.apply, SRC.bulletin, SRC.nbme, SRC.fsmbFees, SRC.ecfmg],
  related: ["/guides/usmle-step-1-registration", "/guides/usmle-step-2-ck-registration", "/guides/cheap-usmle-question-bank", "/guides/usmle-for-international-medical-graduates"],
  cta: {
    title: "Spend the savings on practice.",
    body: "Both question banks for $48 once, and a free practice test you can take today.",
    primary: { href: "/free-usmle-practice-test", label: "Free practice test" },
    secondary: { href: "/pricing", label: "Pricing" },
  },
};

const ELIGIBILITY: GuideDoc = {
  path: "/guides/usmle-eligibility",
  summary: "You can take Step 1 and Step 2 CK if you're a student or graduate of an **LCME-accredited MD** program, a **COCA-accredited DO** program, or a **school outside the US listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements**, both when you apply and on test day. Step 3 also needs passes on Step 1 and Step 2 CK and your degree (plus ECFMG Certification for international graduates).",
  sections: [
    { eyebrow: "Step 1 and Step 2 CK", title: "Who is eligible", blocks: [{ p: "You must be in one of these groups when you apply AND on the day of your exam:" }, { ul: ELIGIBLE }] },
    {
      eyebrow: "Status changes",
      title: "When eligibility changes",
      blocks: [
        {
          ul: [
            "If you're dismissed or withdraw from medical school, you aren't eligible, even while you appeal or contest the decision.",
            "On a leave of absence? Check with the organization that registered you before applying, or before testing if you've already registered.",
            "If your status changes after you apply, tell the organization that registered you straight away. Testing when you aren't eligible can mean results are withheld or canceled, and failing to report a change can be treated as irregular behavior.",
          ],
        },
      ],
    },
    { eyebrow: "Limits", title: "Attempt limits and retakes", blocks: [{ ul: ATTEMPTS }, { p: "Many US state medical boards also require all Steps to be passed within a set number of years. The FSMB publishes each state's rules." }] },
    {
      eyebrow: "Step 3",
      title: "Eligibility for Step 3",
      blocks: [
        {
          ul: [
            "Passes on Step 1 and Step 2 CK.",
            "An MD or DO degree from an LCME- or COCA-accredited US school, or the equivalent degree from a school outside the US listed in the World Directory as meeting ECFMG eligibility requirements, with a valid ECFMG Certificate.",
            "The USMLE program recommends having completed, or nearly completed, at least one year of accredited US postgraduate training.",
          ],
        },
      ],
    },
    {
      eyebrow: "International schools",
      title: "How to check your school",
      blocks: [
        { p: "Search for your school in the World Directory of Medical Schools and read its ECFMG note. Being listed isn't enough on its own: the listing has to say the school meets ECFMG eligibility requirements for your graduation year." },
      ],
    },
  ],
  faq: [
    { q: "Can medical students take the USMLE?", a: "Yes. Students officially enrolled at an eligible school can take Step 1 and Step 2 CK. Step 3 needs a completed degree." },
    { q: "Can international medical graduates take the USMLE?", a: "Yes, if their school is listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements. [The IMG route, step by step](/guides/usmle-for-international-medical-graduates)." },
    { q: "How many times can I take a Step?", a: "At most three times in 12 months, and four unpassed attempts at any Step make you ineligible for the whole USMLE sequence." },
    { q: "Can I retake a Step I passed?", a: "Only to meet a time limit set by a US licensing authority. If you fail that retake, you lose Step 3 eligibility." },
  ],
  sources: [SRC.bulletin, SRC.apply, SRC.wdoms, SRC.ecfmg, SRC.step3],
  related: ["/guides/usmle-step-1-registration", "/guides/usmle-for-international-medical-graduates", "/guides/usmle-fees", "/guides/usmle-step-2-ck-registration"],
  cta: {
    title: "Eligible? Try a block today.",
    body: "Free Step 1 and Step 2 CK practice tests, no account needed.",
    primary: { href: "/free-usmle-practice-test", label: "Free practice test" },
    secondary: { href: "/free-usmle-practice-questions", label: "Free questions" },
  },
};

const IMG: GuideDoc = {
  path: "/guides/usmle-for-international-medical-graduates",
  summary: `International medical graduates (IMGs) take **Step 1 and Step 2 CK**, complete **ECFMG Certification**, apply for US residency and take **Step 3**, usually during residency. Your school must be listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements. Under the 2027 Bulletin you register through the FSMB's USMLE portal, and testing outside the US and Canada adds a region fee.`,
  sections: [
    {
      eyebrow: "The route",
      title: "From medical school to US residency",
      blocks: afterExams("your home country"),
    },
    { eyebrow: "Registering", title: "Applying for Step 1 and Step 2 CK", blocks: [...intlRegistration("abroad"), { ul: SCHEDULING }] },
    { eyebrow: "The exams", title: "What you'll sit", blocks: [{ facts: examFacts() }] },
    { eyebrow: "Limits", title: "Attempts and retakes", blocks: [{ ul: ATTEMPTS }] },
    {
      eyebrow: "Planning",
      title: "Practical points for IMGs",
      blocks: [
        {
          ul: [
            "Check your school's World Directory listing and ECFMG note before anything else.",
            "You can take Step 1 and Step 2 CK while still an enrolled student, so you can fit them around your course and internship.",
            "Prometric delivers the exams at international test centers. Check prometric.com for current locations near you and book early.",
            "The exam is in English and written for US practice: US drug names, units and screening guidance. Practice with US-style questions.",
          ],
        },
      ],
    },
  ],
  faq: [
    { q: "What does an IMG need to start US residency?", a: "ECFMG Certification, which includes passing Step 1 and Step 2 CK plus ECFMG's other requirements. ACGME-accredited programs require it before training starts." },
    { q: "Where do IMGs register for the USMLE?", a: "Through the FSMB's USMLE portal under the 2027 Bulletin. ECFMG used to handle these applications before the USMLE service transition." },
    { q: "Do IMGs pay more for the USMLE?", a: `The ${usd(FEES.application)} application fee is the same. Testing outside the US and Canada adds ${usd(FEES.regionStep1)} (Step 1) or ${usd(FEES.regionStep2)} (Step 2 CK). [All fees](/guides/usmle-fees).` },
    { q: "Can IMGs take Step 3 outside the US?", a: "Step 3 eligibility needs passes on Step 1 and Step 2 CK, your degree and a valid ECFMG Certificate; check the FSMB's Step 3 page for where and how it is delivered." },
  ],
  sources: [SRC.bulletin, SRC.apply, SRC.fsmb, SRC.ecfmg, SRC.wdoms, SRC.prometric, SRC.step3],
  related: ["/guides/usmle-eligibility", "/guides/usmle-fees", "/guides/usmle-for-indian-medical-students", "/guides/usmle-for-uk-medical-graduates"],
  cta: {
    title: "Practice US-style questions, free.",
    body: "Take a free practice test in tutor or timed mode, then create a free account to save your progress and continue with personalized practice.",
    primary: { href: "/free-usmle-practice-test", label: "Free practice test" },
    secondary: { href: "/pricing", label: "$48 for both banks" },
  },
};

function countryGuide(opts: {
  path: string;
  country: string;
  demonym: string;
  degree: string;
  regulator: string;
  intro: string;
  local: string[];
  related: string[];
  extraFaq?: FaqItem[];
}): GuideDoc {
  const india = opts.country === "India";
  return {
    path: opts.path,
    summary: `${opts.demonym} medical students and graduates can take the USMLE if their school is listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements. You register through the FSMB's USMLE portal, pay ${usd(FEES.application)} per exam plus a region fee for testing outside the US and Canada${india ? ` and an ${FEES.indiaTaxPct}% Indian tax` : ""}, and sit Step 1 and Step 2 CK at a Prometric center. ${opts.intro}`,
    sections: [
      {
        eyebrow: "Eligibility",
        title: `Can ${opts.demonym} students take the USMLE?`,
        blocks: [
          { p: `Yes, while officially enrolled or after graduating, if your ${opts.degree} school is listed in the World Directory of Medical Schools as meeting ECFMG eligibility requirements. Search for your school and read its ECFMG note for your graduation year.` },
          { ul: ["You must be eligible when you apply and on test day.", "Dismissed or withdrawn students aren't eligible, even while appealing."] },
        ],
      },
      { eyebrow: `Registering from ${opts.country}`, title: "Applying and paying", blocks: intlRegistration(opts.country) },
      {
        eyebrow: "Test day",
        title: `Taking the exams${india ? " in India" : ""}`,
        blocks: [
          { ul: SCHEDULING },
          { p: `Prometric delivers Step 1 and Step 2 CK at international test centers. Check prometric.com for current centers ${india ? "in India" : `in or near ${opts.country}`} before choosing your eligibility period.` },
          { facts: examFacts() },
        ],
      },
      { eyebrow: "Planning", title: `Points for ${opts.demonym} applicants`, blocks: [{ ul: opts.local }] },
      { eyebrow: "After the exams", title: "ECFMG Certification, residency and Step 3", blocks: afterExams(opts.country).map((b) => ("p" in b ? { p: b.p.replace("Your own regulator", opts.regulator) } : b)) },
      { eyebrow: "Limits", title: "Attempts and retakes", blocks: [{ ul: ATTEMPTS }] },
    ],
    faq: [
      { q: `Can I take the USMLE ${india ? "in India" : `from ${opts.country}`}?`, a: `Yes, if your school is eligible. Register through the FSMB's USMLE portal and book a Prometric test center; check prometric.com for current locations${india ? " in India" : ""}.` },
      { q: `How much does the USMLE cost from ${opts.country}?`, a: `${usd(FEES.application)} per exam, plus ${usd(FEES.regionStep1)} (Step 1) or ${usd(FEES.regionStep2)} (Step 2 CK) for testing outside the US and Canada${india ? `, plus an ${FEES.indiaTaxPct}% Indian tax` : ""}. [All fees](/guides/usmle-fees).` },
      { q: "Can I take Step 1 while I'm still a student?", a: "Yes, if you're officially enrolled at an eligible school. Many students fit Step 1 and Step 2 CK around their course; plan around your clinical years and any internship." },
      ...(opts.extraFaq ?? []),
    ],
    sources: [SRC.bulletin, SRC.apply, SRC.fsmb, SRC.wdoms, SRC.ecfmg, SRC.prometric],
    related: opts.related,
    cta: {
      title: "Practice US-style questions, free.",
      body: "US drug names, US guidelines, US exam format. Take a free practice test, no account needed.",
      primary: { href: "/free-usmle-practice-test", label: "Free practice test" },
      secondary: { href: "/guides/usmle-for-international-medical-graduates", label: "The IMG route" },
    },
  };
}

const INDIA = countryGuide({
  path: "/guides/usmle-for-indian-medical-students",
  country: "India",
  demonym: "Indian",
  degree: "MBBS",
  regulator: "The National Medical Commission's rules",
  intro: "Then comes ECFMG Certification and the US residency application.",
  local: [
    "Fees are charged in US dollars: budget for card or bank charges on top, and for the 18% Indian tax on testing in India.",
    "The exam follows US practice: US drug names, units (mg/dL, °F) and US screening guidance. Practicing with US-style questions closes that gap faster than reading.",
    "Book Prometric seats early: dates are first come, first served and open at most about six months ahead.",
    "Passing the USMLE doesn't replace Indian licensing requirements if you plan to practice in India.",
  ],
  related: ["/guides/usmle-for-international-medical-graduates", "/guides/usmle-fees", "/guides/usmle-for-pakistani-medical-students", "/guides/usmle-step-1-study-plan"],
  extraFaq: [{ q: "Is there extra tax on the USMLE in India?", a: `Yes. Since 4 December 2024 an ${FEES.indiaTaxPct}% Indian tax applies to Step 1 and Step 2 testing in India, on top of the region fee.` }],
});

const PAKISTAN = countryGuide({
  path: "/guides/usmle-for-pakistani-medical-students",
  country: "Pakistan",
  demonym: "Pakistani",
  degree: "MBBS",
  regulator: "Pakistan's medical licensing rules",
  intro: "Then comes ECFMG Certification and the US residency application.",
  local: [
    "Fees are charged in US dollars: budget for exchange rates and card or bank charges.",
    "Check Prometric's site for test centers in Pakistan, and allow for travel if your nearest center is in another city.",
    "The exam follows US practice: US drug names, units and screening guidance. US-style practice questions help most.",
    "Keep your name identical across your passport, school records and USMLE application.",
  ],
  related: ["/guides/usmle-for-international-medical-graduates", "/guides/usmle-for-indian-medical-students", "/guides/usmle-fees", "/guides/usmle-step-2-ck-study-plan"],
});

const UK = countryGuide({
  path: "/guides/usmle-for-uk-medical-graduates",
  country: "the United Kingdom",
  demonym: "UK",
  degree: "UK",
  regulator: "GMC registration and the UK's own licensing assessment",
  intro: "For the USMLE, UK graduates are international medical graduates like any other non-US graduate.",
  local: [
    "UK graduates are IMGs for the USMLE: you register through the FSMB's USMLE portal, not MyUSMLE.",
    "The UK's own licensing assessment and GMC registration are separate and don't count toward US licensure; the USMLE doesn't count toward UK practice either.",
    "Expect US conventions: US drug names (acetaminophen, not paracetamol), US units such as mg/dL, and US screening and vaccine schedules.",
    "Plan exam dates around finals and the Foundation Programme rota; Prometric seats are first come, first served.",
  ],
  related: ["/guides/usmle-for-international-medical-graduates", "/guides/usmle-for-european-medical-graduates", "/guides/usmle-for-australian-medical-graduates", "/guides/usmle-step-1-study-plan"],
});

const EUROPE = countryGuide({
  path: "/guides/usmle-for-european-medical-graduates",
  country: "Europe",
  demonym: "European",
  degree: "medical",
  regulator: "Your national regulator's rules",
  intro: "The process is the same across European countries; what differs is where your nearest test center is.",
  local: [
    "Every European school is assessed individually: check your school's World Directory listing and ECFMG note.",
    "The exam is in English and follows US practice: US drug names, units (mg/dL rather than mmol/L) and US guidelines.",
    "Prometric runs test centers in many European countries; check current locations and book early.",
    "Plan around your degree's final exams and any internship year required in your country.",
  ],
  related: ["/guides/usmle-for-international-medical-graduates", "/guides/usmle-for-uk-medical-graduates", "/guides/usmle-fees", "/guides/usmle-step-2-ck-study-plan"],
});

const AUSTRALIA = countryGuide({
  path: "/guides/usmle-for-australian-medical-graduates",
  country: "Australia",
  demonym: "Australian",
  degree: "Australian",
  regulator: "Medical Board of Australia registration rules",
  intro: "For the USMLE, Australian graduates are international medical graduates.",
  local: [
    "Australian graduates are IMGs for the USMLE: register through the FSMB's USMLE portal.",
    "Expect US conventions: US drug names, units such as mg/dL and US screening schedules.",
    "Check Prometric for current test centers in Australia and book early: dates open at most about six months ahead.",
    "Plan around internship (PGY1) rosters; the exam day is up to eight or nine hours.",
  ],
  related: ["/guides/usmle-for-international-medical-graduates", "/guides/usmle-for-uk-medical-graduates", "/guides/usmle-fees", "/guides/usmle-step-1-study-plan"],
});

export const GUIDE_DOCS: GuideDoc[] = [STEP1_REG, STEP2_REG, FEES_GUIDE, ELIGIBILITY, IMG, INDIA, PAKISTAN, UK, EUROPE, AUSTRALIA];

export function guideDoc(path: string) {
  return GUIDE_DOCS.find((g) => g.path === path) ?? null;
}
