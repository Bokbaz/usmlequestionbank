import { MemoryCurveDemo } from "@/components/marketing/feature-demos";
import { FeaturePage, featureMetadata, type Feature } from "@/components/marketing/feature-page";
import { LAUNCH_REVIEW } from "@/lib/public/authors";

const F: Feature = {
  path: "/features/spaced-repetition",
  title: "Spaced Repetition for USMLE: Retest Topics Before You Forget",
  description: "How Argonaut estimates when you'll forget each USMLE topic, flags it as it fades, and brings missed questions, Nuggets and flashcards back after a gap.",
  name: "Spaced repetition",
  h1: "Spaced repetition for USMLE, built into the question bank",
  lead: "Argonaut keeps a memory estimate for every topic you've answered, flags topics as they fade, and brings missed questions back after a gap. Correct answers spaced further apart stretch a topic's memory; a miss shortens it.",
  demoTitle: "Watch one topic's memory curve",
  demoIntro: "The curve uses the same half-life model ARGO applies to every topic in your account. Answer, skip ahead a few days, and answer again.",
  problem: [
    "Most of what you study for Step 1 is forgotten within weeks unless you see it again. Rereading notes feels productive but does little; being retested at the right moment is what makes facts stick.",
    "Doing it by hand means tracking hundreds of topics and dates. In practice students revisit what they like and skip what's slipping.",
  ],
  how: [
    { t: "A half-life for every topic", d: "Each topic you answer gets an estimated memory half-life. A first correct answer sets it at about two days; later correct answers multiply it, more so when they come after a longer gap." },
    { t: "Misses shorten it", d: "A wrong answer cuts the half-life to 40%, so the topic returns within days instead of weeks." },
    { t: "Fading topics are flagged", d: "When a topic you once got right falls below about 55% estimated memory, it shows as due for review. Fading memory also lowers the topic's mastery, which moves it up ARGO's list of weak topics to target with new questions." },
    { t: "Missed questions come back", d: "About a fifth of each ARGO session retests questions you got wrong, at least a day later and oldest first." },
    { t: "Nuggets and flashcards too", d: "Nuggets, the ultra-high-yield facts, count as mastered only after correct answers with a gap in between. Your flashcards follow their own review schedule." },
  ],
  uses: [
    "Keeping early systems fresh while you work through later ones.",
    "Turning missed questions into topics that come back on their own.",
    "Spending dedicated study time on what's slipping instead of rereading what you know.",
  ],
  limits: [
    "Memory estimates are models, not measurements. They get better as you answer more.",
    "Spaced retests run inside ARGO sessions. Custom blocks don't schedule them, though you can build one from your incorrect questions.",
    "It can only space topics you've answered at least once.",
  ],
  tryLinks: [
    { href: "/features/argo/demo", title: "ARGO interactive demo", body: "See spaced retests take their place in a planned session" },
    { href: "/features/flashcards", title: "Flashcards", body: "Cards from your own questions on a review schedule" },
    { href: "/free-usmle-practice-test", title: "Free practice test", body: "Start answering, no account needed" },
  ],
  // Reviewed by Dr Jan on 2 December 2026.
  review: LAUNCH_REVIEW,
  faq: [
    { q: "Is this the same as Anki?", a: "Anki schedules cards you write. Argonaut tracks topics from the questions you answer, brings missed questions back after a gap and targets fading topics with new questions, so you practice recall in exam format. Flashcards in Argonaut use a separate Anki-style schedule." },
    { q: "Do I have to set anything up?", a: "No. Every answer updates the topic's memory estimate, and ARGO plans the retests." },
    { q: "Is spaced repetition included in the free trial?", a: "Yes. The trial includes up to three ARGO sessions, and spaced retests are part of every one." },
  ],
};

export const metadata = featureMetadata(F);

export default function SpacedRepetitionPage() {
  return <FeaturePage f={F} demo={<MemoryCurveDemo />} />;
}
