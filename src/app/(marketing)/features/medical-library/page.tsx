import Link from "next/link";
import { FeaturePage, featureMetadata, type Feature } from "@/components/marketing/feature-page";
import { DR_JAN, LAUNCH_REVIEW } from "@/lib/public/authors";
import { getLibraryCatalog } from "@/lib/public/content";

export const revalidate = 3600;

const F: Feature = {
  path: "/features/medical-library",
  title: "USMLE Medical Library: High-Yield Chapters Linked to Questions",
  description: "Short, high-yield USMLE chapters on the topics the question bank tests, linked from every explanation and medically reviewed by a GMC-registered doctor.",
  name: "Medical library",
  h1: "A high-yield USMLE library, linked to the questions",
  lead: "Every topic the bank tests has a short chapter: the core facts, the classic presentations and the distinctions questions turn on. Explanations link straight to the chapter for their topic, so a missed question takes you to exactly what to read.",
  demoTitle: "What's in the Library today",
  demoIntro: "Live counts from the published Library. Free chapters can be read without an account.",
  problem: [
    "Review books are organized for reading cover to cover, not for answering the question you just missed. Finding the right page takes longer than reading it.",
    "A library built around the question bank closes the loop: miss a question, read the chapter it came from, and get retested on it later.",
  ],
  how: [
    { t: "One chapter per topic", d: "Chapters follow the bank's topics and organ systems, and most can be read in a few minutes." },
    { t: "Linked from explanations", d: "Explanations link to the chapter for their topic, and each chapter shows how many questions test it." },
    { t: "Nuggets", d: "Gold-marked Nuggets flag ultra-high-yield facts that come up again and again. You collect them as you answer questions that test them." },
    { t: "Medically reviewed", d: `Chapters carry a medical review by ${DR_JAN.name}, a GMC-registered doctor. Any edit to a chapter clears the review until it is reviewed again.` },
  ],
  uses: [
    "Reading the chapter behind a missed question before moving on.",
    "A quick pass through a system before a block on it.",
    "Last-week review of Nugget facts.",
  ],
  limits: [
    "Chapters are concise by design. They aren't a substitute for a full textbook on a topic you've never studied.",
    "Most chapters need full access; a set of chapters is free to read without an account.",
  ],
  tryLinks: [
    { href: "/library", title: "Browse the Library", body: "Every chapter by system, free ones marked" },
    { href: DR_JAN.path, title: "Medical review", body: `Who reviews the Library and what review means` },
    { href: "/editorial-policy", title: "Editorial policy", body: "How chapters are written, reviewed and corrected" },
  ],
  // Reviewed by Dr Jan on 2 December 2026.
  review: LAUNCH_REVIEW,
  faq: [
    { q: "Is the Library free?", a: "Some chapters are free to read without an account. Full access unlocks every chapter." },
    { q: "Who writes the chapters?", a: "The Argonaut editorial team writes each chapter from the educational objectives of the questions on its topic. A doctor then reviews it before it carries the medical review line." },
    { q: "How do chapters connect to questions?", a: "Each question belongs to a topic, and each topic has a chapter. Explanations link to the chapter, and chapters show how many questions test them." },
  ],
};

export const metadata = featureMetadata(F);

export default async function MedicalLibraryPage() {
  const catalog = await getLibraryCatalog();
  const free = catalog.filter((c) => c.free);
  const reviewed = catalog.filter((c) => c.review).length;
  const nuggets = catalog.filter((c) => c.nugget).length;
  const bySystem = new Map<string, number>();
  for (const c of catalog) bySystem.set(c.system.name, (bySystem.get(c.system.name) ?? 0) + 1);
  const systems = [...bySystem.entries()].sort((a, b) => b[1] - a[1]);
  const stats: [string, number][] = [
    ["Chapters", catalog.length],
    ["Free to read", free.length],
    ["Medically reviewed", reviewed],
    ["With Nuggets", nuggets],
  ];
  return (
    <FeaturePage
      f={F}
      sample={false}
      demo={
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="grid content-start gap-4">
            <dl className="grid grid-cols-2 gap-3">
              {stats.map(([k, v]) => (
                <div key={k} className="rounded-[12px] border border-border bg-surface p-4">
                  <dt className="text-[12.5px] font-semibold text-muted">{k}</dt>
                  <dd className="readout mt-1 text-[26px] font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="rounded-[12px] border border-border bg-surface p-5">
              <h3 className="text-[15px] font-bold">Chapters by system</h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[14px]">
                {systems.slice(0, 12).map(([name, n]) => (
                  <li key={name} className="flex justify-between gap-3">
                    <span className="truncate">{name}</span>
                    <span className="readout text-muted">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-[12px] border border-border bg-surface p-5">
            <h3 className="text-[15px] font-bold">Free chapters to start with</h3>
            <ul className="mt-3 divide-y divide-border">
              {free.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <Link href={`/library/${c.slug}`} className="flex items-baseline justify-between gap-3 py-2.5 hover:text-brand-strong">
                    <span className="font-semibold">{c.title}</span>
                    <span className="shrink-0 text-[13px] text-muted">
                      {c.system.short} · {c.minutes} min
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/library" className="mt-3 inline-block text-[14px] font-semibold underline underline-offset-4">
              All {catalog.length} chapters
            </Link>
          </div>
        </div>
      }
    />
  );
}
