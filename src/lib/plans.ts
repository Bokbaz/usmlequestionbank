// Display prices. Fulfillment uses stable Stripe product identities, never these amounts.

export type PlanTier = "free" | "core" | "argo";

// "core" (bank without ARGO) is no longer sold; it stays for accounts granted it manually.
export const PLAN_RANK: Record<PlanTier, number> = { free: 0, core: 1, argo: 2 };

export const PLAN_NAME: Record<PlanTier, string> = { free: "Free", core: "QBank", argo: "Full access" };

export const OFFERS = {
  access: {
    name: "Question Bank Lifetime Access",
    entitlement: "qbank_lifetime",
    lookupKey: "argonaut_qbank_lifetime",
    amountUsd: 48,
    mode: "payment",
    tagline: "Everything, paid once. No subscription, no expiry date.",
    features: [
      "Every question, in tutor or timed mode",
      "Every answer choice explained",
      "The full high-yield Library",
      "ARGO sessions built around your weak spots",
      "Full analytics: mastery map, error types, timing, retention",
      "Nuggets, flashcards and a notebook",
    ],
  },
  writer: {
    name: "ARGO Question Generator Subscription",
    entitlement: "argo_generator",
    lookupKey: "argonaut_argo_monthly",
    amountUsd: 4.99,
    mode: "subscription",
    tagline: "New questions written for the topics you keep missing.",
    features: [
      "Fresh questions once you've used up a weak spot",
      "Built around the wrong answers you keep picking",
      "Every one checked before you see it",
      "Cancel anytime",
    ],
  },
} as const;

export type OfferKey = keyof typeof OFFERS;

export const TRIAL = { questions: 50, sessions: 3, blockSize: 10, calibration: 20 } as const;

export const FREE_FEATURES = [
  `${TRIAL.questions} practice questions across both exams`,
  `Up to ${TRIAL.sessions} adaptive ARGO sessions within those ${TRIAL.questions} questions`,
  "Full personalized study analytics",
  "Free Library chapters and Daily Challenges",
];

export function planAllows(plan: PlanTier | null | undefined, min: PlanTier) {
  return PLAN_RANK[plan ?? "free"] >= PLAN_RANK[min];
}

export function formatUsd(n: number) {
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}
