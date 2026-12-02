import { FlashcardDemo } from "@/components/marketing/feature-demos";
import { FeaturePage, featureMetadata, type Feature } from "@/components/marketing/feature-page";
import { LAUNCH_REVIEW } from "@/lib/public/authors";

const F: Feature = {
  path: "/features/flashcards",
  title: "USMLE Flashcards Made From the Questions You Answer",
  description: "Turn any answered USMLE question into a flashcard in one click, then review on an Anki-style schedule with Again, Hard, Good and Easy.",
  name: "Flashcards",
  h1: "USMLE flashcards from the questions you've answered",
  lead: "After any question, one click saves a flashcard built from its key concept. Cards come back on an Anki-style schedule: grade yourself Again, Hard, Good or Easy, and each grade sets when you see the card next.",
  demoTitle: "Grade a sample card",
  demoIntro: "The intervals on the buttons come from the same scheduler your deck uses. Grade the card a few times and watch the gaps grow, or press Again and watch them reset.",
  problem: [
    "Writing good cards takes as long as studying. Premade decks are faster but full of facts you already know and short on the ones you keep missing.",
    "Cards made from your own missed questions target exactly what tripped you up, in the context where it happened.",
  ],
  how: [
    { t: "One click after a question", d: "The flashcard button sits under every explanation. A card is drafted from the question's core concept; if drafting isn't available, the card is the vignette and lead-in with the answer and objective on the back." },
    { t: "Answer first", d: "Cards are only made from questions you've already answered, so the back never spoils a question you haven't tried." },
    { t: "Anki-style grades", d: "Again, Hard, Good and Easy each set the next interval. Each card keeps its own ease, which drops when you struggle and rises when it's easy." },
    { t: "A due queue", d: "The flashcards page shows only the cards due now, so a review session takes minutes rather than an hour of deck management." },
  ],
  uses: [
    "Saving the one fact a question taught you, without leaving the explanation.",
    "A short daily review on your phone between blocks.",
    "Keeping small, easily forgotten details warm during dedicated study.",
  ],
  limits: [
    "There's no shared premade deck: your deck holds only cards from your own answered questions.",
    "Cards can't be exported to Anki yet.",
    "Flashcards complement question practice; they don't replace retesting in exam format.",
  ],
  tryLinks: [
    { href: "/features/spaced-repetition", title: "Spaced repetition", body: "How topics come back as fresh questions" },
    { href: "/free-usmle-practice-test", title: "Free practice test", body: "Answer real questions, no account needed" },
    { href: "/features/argo", title: "ARGO adaptive learning", body: "The engine that plans what you practice next" },
  ],
  // Reviewed by Dr Jan on 2 December 2026.
  review: LAUNCH_REVIEW,
  faq: [
    { q: "Are flashcards free?", a: "Yes, on any question you answer in the free trial or a Daily Challenge." },
    { q: "Can I edit a card?", a: "Cards are drafted for you from the question. If one reads badly, delete it and keep studying from the question itself." },
    { q: "How is this different from Anki?", a: "The scheduling works the same way. The difference is where the cards come from: your own answered questions, made in one click." },
  ],
};

export const metadata = featureMetadata(F);

export default function FlashcardsPage() {
  return <FeaturePage f={F} demo={<FlashcardDemo />} />;
}
