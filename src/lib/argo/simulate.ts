// A simulated student for the public ARGO demo (/features/argo/demo). Runs the same update rules
// as the Postgres engine (private.record_attempt and private.bump_concept in
// supabase/migrations/*engine*.sql) and the real planner and concept ranking, on made-up data.
// Nothing here touches a real student's answers. Simplified where the engine needs peer data:
// no distractor-trap label (it needs other students' answer counts) and a fixed 75 s peer time.

import { ERROR_META, predictedCorrect, recall, sigmoid, SYSTEM_WEIGHT, type ErrorType } from "./model";
import { rankConcepts, type ConceptRow, type Taxonomy, type Weakness } from "./insights";
import { planSession, type Candidate, type SessionPlan } from "./planner";

const DAY = 86_400_000;
const PEER_TIME_MS = 75_000;

export const DEMO_SYSTEMS = [
  { id: 1, slug: "cardiovascular", short_name: "Cardiovascular", sort: 1 },
  { id: 2, slug: "renal", short_name: "Renal", sort: 2 },
  { id: 3, slug: "respiratory", short_name: "Respiratory", sort: 3 },
  { id: 4, slug: "nervous", short_name: "Nervous system", sort: 4 },
  { id: 5, slug: "endocrine", short_name: "Endocrine", sort: 5 },
  { id: 6, slug: "gastrointestinal", short_name: "Gastrointestinal", sort: 6 },
  { id: 7, slug: "blood-lymph", short_name: "Blood & lymph", sort: 7 },
  { id: 8, slug: "musculoskeletal", short_name: "Musculoskeletal", sort: 8 },
];

/** Topics with the pair of concepts students most often mix up on them. */
export const DEMO_TOPICS = [
  { id: 11, system_id: 1, name: "Heart failure", slug: "heart-failure", right: "HFrEF treatment", wrong: "HFpEF treatment" },
  { id: 12, system_id: 1, name: "Valvular disease", slug: "valvular-disease", right: "Aortic stenosis", wrong: "Hypertrophic cardiomyopathy" },
  { id: 21, system_id: 2, name: "Acid–base disorders", slug: "acid-base", right: "Type 1 (distal) RTA", wrong: "Type 2 (proximal) RTA" },
  { id: 22, system_id: 2, name: "Diuretics", slug: "diuretics", right: "Thiazide diuretic", wrong: "Loop diuretic" },
  { id: 31, system_id: 3, name: "Obstructive lung disease", slug: "obstructive", right: "Asthma", wrong: "COPD" },
  { id: 41, system_id: 4, name: "Stroke syndromes", slug: "stroke", right: "MCA stroke", wrong: "ACA stroke" },
  { id: 51, system_id: 5, name: "Adrenal disorders", slug: "adrenal", right: "Primary hyperaldosteronism", wrong: "Cushing syndrome" },
  { id: 61, system_id: 6, name: "Viral hepatitis", slug: "hepatitis", right: "Hepatitis B window period", wrong: "Chronic hepatitis B" },
  { id: 71, system_id: 7, name: "Anemias", slug: "anemias", right: "Iron deficiency", wrong: "Anemia of chronic disease" },
  { id: 81, system_id: 8, name: "Bone disorders", slug: "bone", right: "Osteomalacia", wrong: "Osteoporosis" },
];

export const DEMO_TAXONOMY: Taxonomy = {
  systems: DEMO_SYSTEMS,
  disciplines: [],
  competencies: [],
  topics: DEMO_TOPICS.map(({ id, name, slug, system_id }) => ({ id, name, slug, system_id })),
};

export type DemoQuestion = Candidate & { topic: string; system: string };

export type DemoAnswer = {
  questionId: string;
  topicId: number;
  correct: boolean;
  confidence: 1 | 2 | 3;
  timeMs: number;
  changedFromRight: boolean;
  predicted: number;
  error: ErrorType | null;
  at: number;
};

export type DemoState = {
  now: number;
  theta: number;
  nUser: number;
  concepts: ConceptRow[];
  questions: DemoQuestion[];
  answers: DemoAnswer[];
  confusions: { right: string; wrong: string; topicId: number; n: number }[];
  /** Readiness index after each answer, for the progress line. */
  progress: number[];
};

// A small deterministic random generator so the sample history is the same for everyone.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeQuestions(): DemoQuestion[] {
  const r = rng(7);
  return DEMO_TOPICS.flatMap((t) =>
    Array.from({ length: 12 }, (_, i) => ({
      question_id: `${t.slug}-${i + 1}`,
      system_id: t.system_id,
      discipline_id: null,
      competency_id: null,
      topic_id: t.id,
      is_nugget: i === 0,
      exam: "step1" as const,
      difficulty_b: Math.round((r() * 2.4 - 1) * 100) / 100,
      source: "bank",
      seen: 0,
      last_correct: null,
      last_seen_at: null,
      topic: t.name,
      system: DEMO_SYSTEMS.find((s) => s.id === t.system_id)!.short_name,
    })),
  );
}

const iso = (ms: number) => new Date(ms).toISOString();

function concept(state: DemoState, dim: "system" | "topic", id: number) {
  let c = state.concepts.find((x) => x.dim === dim && x.ref_id === id);
  if (!c) {
    c = { dim, ref_id: id, delta: 0, n: 0, n_correct: 0, streak: 0, half_life: 1, misconceptions: 0, last_seen_at: null, last_correct_at: null };
    state.concepts.push(c);
  }
  return c;
}

// private.bump_concept
function bump(state: DemoState, c: ConceptRow, signal: number, correct: boolean, misconception: boolean, first: boolean) {
  let k = Math.max(0.12, 0.8 / (1 + 0.15 * c.n));
  if (!first) k *= 0.5;
  const dt = c.last_seen_at ? (state.now - Date.parse(c.last_seen_at)) / DAY : null;
  let h = c.half_life;
  if (correct) h = dt == null ? 2 : Math.min(180, h * (1.4 + 0.6 * Math.min(dt / Math.max(h, 0.25), 2)));
  else h = Math.max(0.5, h * 0.4);
  c.delta = Math.max(-4, Math.min(4, c.delta + k * signal));
  c.n += 1;
  c.n_correct += correct ? 1 : 0;
  c.streak = correct ? c.streak + 1 : 0;
  c.half_life = h;
  c.misconceptions += misconception ? 1 : 0;
  c.last_seen_at = iso(state.now);
  if (correct) c.last_correct_at = iso(state.now);
}

export function predictFor(state: DemoState, q: Candidate) {
  const ds = state.concepts.filter((c) => (c.dim === "system" && c.ref_id === q.system_id) || (c.dim === "topic" && c.ref_id === q.topic_id)).map((c) => c.delta);
  const avg = ds.length ? ds.reduce((a, b) => a + b, 0) / ds.length : 0;
  return predictedCorrect(state.theta, avg, q.difficulty_b);
}

/** Readiness index: mastery across systems weighted by exam emphasis (as in the engine), 0–100. */
export function readiness(state: DemoState) {
  let num = 0;
  let den = 0;
  for (const s of DEMO_SYSTEMS) {
    const w = SYSTEM_WEIGHT[s.slug] ?? 5;
    const c = state.concepts.find((x) => x.dim === "system" && x.ref_id === s.id);
    const n = c?.n ?? 0;
    num += w * (n / (n + 3)) * sigmoid(state.theta + (c?.delta ?? 0));
    den += w;
  }
  return Math.round((100 * num) / den);
}

export type AnswerInput = { correct: boolean; confidence: 1 | 2 | 3; timeMs: number; changedFromRight?: boolean };

// private.record_attempt, for one simulated answer.
export function answer(prev: DemoState, questionId: string, a: AnswerInput): DemoState {
  const state: DemoState = structuredClone(prev);
  const q = state.questions.find((x) => x.question_id === questionId);
  if (!q) return prev;
  const topic = DEMO_TOPICS.find((t) => t.id === q.topic_id)!;
  const first = q.seen === 0;
  const p = predictFor(state, q);
  const signal = (a.correct ? 1 : 0) - p;
  const topicConcept = state.concepts.find((c) => c.dim === "topic" && c.ref_id === q.topic_id);
  const lastCorrect = topicConcept?.last_correct_at ? Date.parse(topicConcept.last_correct_at) : null;

  let error: ErrorType | null = null;
  if (!a.correct) {
    if (a.changedFromRight) error = "second_guess";
    else if (a.confidence === 3) error = "misconception";
    else if (a.timeMs < Math.max(15_000, 0.4 * PEER_TIME_MS) && p >= 0.6) error = "rushed";
    else if (lastCorrect != null && lastCorrect < state.now - 7 * DAY) error = "retention";
    else if (a.timeMs > Math.max(150_000, 2 * PEER_TIME_MS)) error = "time_sink";
    else error = "gap";
  } else if (a.confidence === 1) error = "lucky_guess";

  state.theta = Math.max(-5, Math.min(5, state.theta + Math.max(0.08, 0.6 / (1 + 0.04 * state.nUser)) * signal * (first ? 1 : 0.5)));
  state.nUser += 1;
  bump(state, concept(state, "system", q.system_id), signal, a.correct, error === "misconception", first);
  bump(state, concept(state, "topic", q.topic_id!), signal, a.correct, error === "misconception", first);

  if (!a.correct) {
    const pair = state.confusions.find((c) => c.topicId === topic.id);
    if (pair) pair.n += 1;
    else state.confusions.push({ right: topic.right, wrong: topic.wrong, topicId: topic.id, n: 1 });
  }

  q.seen += 1;
  q.last_correct = a.correct;
  q.last_seen_at = iso(state.now);
  state.answers.push({ questionId, topicId: topic.id, correct: a.correct, confidence: a.confidence, timeMs: a.timeMs, changedFromRight: Boolean(a.changedFromRight), predicted: p, error, at: state.now });
  // A few minutes pass between answers.
  state.now += 90_000;
  state.progress.push(readiness(state));
  return state;
}

export function advance(prev: DemoState, days: number): DemoState {
  const state: DemoState = structuredClone(prev);
  state.now += days * DAY;
  return state;
}

/** The engine's real session plan for the simulated student. */
export function plan(state: DemoState, size = 20): SessionPlan {
  const confusionTopics = new Set(state.confusions.filter((c) => c.n >= 1).map((c) => c.topicId));
  const confusionIds = state.questions.filter((q) => q.topic_id != null && confusionTopics.has(q.topic_id) && q.seen === 0).map((q) => q.question_id);
  return planSession({ candidates: state.questions, concepts: state.concepts, theta: state.theta, taxonomy: DEMO_TAXONOMY, confusionIds, size, exam: "step1", now: state.now });
}

export function weakTopics(state: DemoState): Weakness[] {
  return rankConcepts({ concepts: state.concepts, theta: state.theta, taxonomy: DEMO_TAXONOMY }, state.now).filter((w) => w.dim === "topic");
}

export function memory(state: DemoState) {
  return state.concepts
    .filter((c) => c.dim === "topic" && c.n > 0)
    .map((c) => {
      const t = DEMO_TOPICS.find((x) => x.id === c.ref_id)!;
      const r = recall(c.half_life, c.last_seen_at, state.now);
      // Due when memory falls below 55% (the point ARGO starts flagging fading topics).
      const lastSeen = c.last_seen_at ? Date.parse(c.last_seen_at) : state.now;
      const dueAt = lastSeen + c.half_life * Math.log2(1 / 0.55) * DAY;
      return { topic: t.name, recall: r, halfLife: c.half_life, dueInDays: (dueAt - state.now) / DAY };
    })
    .sort((a, b) => a.dueInDays - b.dueInDays);
}

export function errorTally(state: DemoState) {
  const out = new Map<ErrorType, number>();
  for (const a of state.answers) if (a.error) out.set(a.error, (out.get(a.error) ?? 0) + 1);
  return [...out.entries()].map(([type, n]) => ({ type, n, ...ERROR_META[type] })).sort((a, b) => b.n - a.n);
}

export function calibration(state: DemoState) {
  return ([1, 2, 3] as const).map((level) => {
    const xs = state.answers.filter((a) => a.confidence === level);
    return { level, n: xs.length, accuracy: xs.length ? Math.round((100 * xs.filter((a) => a.correct).length) / xs.length) : null };
  });
}

// The sample history: about forty answers over three weeks from a student who is solid on
// cardiology, shaky on renal acid–base, overconfident on adrenal disorders and has not touched
// blood or musculoskeletal yet.
const PROFILE: Record<number, { p: number; conf: 1 | 2 | 3; slow?: boolean }> = {
  11: { p: 0.92, conf: 2 },
  12: { p: 0.88, conf: 2 },
  21: { p: 0.3, conf: 1, slow: true },
  22: { p: 0.6, conf: 2 },
  31: { p: 0.82, conf: 2 },
  41: { p: 0.7, conf: 2 },
  51: { p: 0.35, conf: 3 },
  61: { p: 0.6, conf: 2 },
};

export function sampleStudent(): DemoState {
  const r = rng(2026);
  const start = Date.UTC(2026, 10, 1, 9);
  let state: DemoState = { now: start, theta: 0, nUser: 0, concepts: [], questions: makeQuestions(), answers: [], confusions: [], progress: [] };
  const topics = Object.keys(PROFILE).map(Number);
  for (let day = 0; day < 21; day += 3) {
    state = { ...state, now: start + day * DAY };
    for (let i = 0; i < 6; i++) {
      const topicId = topics[Math.floor(r() * topics.length)];
      const q = state.questions.find((x) => x.topic_id === topicId && x.seen === 0);
      if (!q) continue;
      const prof = PROFILE[topicId];
      const correct = r() < prof.p;
      const timeMs = Math.round((prof.slow ? 110_000 : 60_000) + r() * 40_000);
      state = answer(state, q.question_id, { correct, confidence: prof.conf, timeMs, changedFromRight: !correct && r() < 0.08 });
    }
  }
  return advance(state, 2);
}
