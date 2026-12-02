// Shapes exchanged between the free practice test API (/api/practice/*) and the browser.
// The question shape matches the signed-in player's PlayerItem so the same Stem, OptionRow and
// Explanation components render it.

import type { PlayerItem } from "@/components/player/types";
import type { ReviewPayload } from "@/lib/daily/types";
import type { PracticeExam, PracticeMode } from "@/lib/public/practice";

export type PracticeSessionPayload = {
  id: string;
  token: string;
  exam: PracticeExam;
  mode: PracticeMode;
  subject: { key: string; label: string } | null;
  secondsPerQuestion: number;
  /** Public questions available for this exam and subject, before sampling. */
  available: number;
  items: PlayerItem[];
};

export type PracticeAnswerInput = {
  position: number;
  option: string | null;
  first?: string | null;
  changes?: number;
  timeMs: number;
  flagged?: boolean;
};

export type PracticeAnswerResult = { isCorrect: boolean; review: ReviewPayload };

export type PracticeResultItem = {
  position: number;
  questionId: string;
  code: string;
  path: string;
  system: string;
  systemSlug: string;
  topic: string | null;
  selectedOptionId: string | null;
  isCorrect: boolean;
  timeMs: number;
  flagged: boolean;
  review: ReviewPayload;
};

export type PracticeResults = {
  id: string;
  exam: PracticeExam;
  mode: PracticeMode;
  subject: { key: string; label: string } | null;
  total: number;
  answered: number;
  correct: number;
  /** Whole-number percentage of all questions in the block (omitted count as wrong). */
  accuracy: number;
  elapsedSeconds: number;
  items: PracticeResultItem[];
  bySystem: { system: string; systemSlug: string; correct: number; total: number }[];
  weakTopics: { topic: string; system: string; chapter: { slug: string; title: string } | null }[];
  chapters: { slug: string; title: string }[];
  /** A subject page and practice link for the weakest area, when one exists. */
  next: { key: string; label: string; path: string } | null;
};
