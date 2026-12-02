import type { MetadataRoute } from "next";
import { LEGAL_UPDATED_ISO, TERMS_UPDATED_ISO } from "@/lib/legal";
import { getLibraryCatalog, getPublicQuestions } from "@/lib/public/content";
import { GUIDES } from "@/lib/public/guides";
import { indexableHubs } from "@/lib/public/hub-status";
import { SITE_URL } from "@/lib/utils";

export const revalidate = 3600;

// When the marketing pages' content last changed. Update it with real content changes only;
// search engines learn to ignore lastmod values that move without a reason.
const PAGES_UPDATED = "2026-10-11";
// Pages added or rewritten in the December 2026 release.
const RELEASE_DEC_2026 = "2026-12-02";

// Every canonical, indexable public URL, and nothing else: no sign-in pages, no private app
// routes, no locked Library chapters (noindex), no redirects.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);
  // No fallbacks: if the database is unreachable, a failed refresh keeps the last good sitemap
  // instead of publishing one with the question and chapter URLs missing.
  const [questions, chapters, hubs] = await Promise.all([getPublicQuestions(), getLibraryCatalog(), indexableHubs()]);
  const latest = (dates: string[]) => dates.reduce((a, b) => (b > a ? b : a), PAGES_UPDATED);

  const pages: MetadataRoute.Sitemap = [
    "/",
    "/usmle-step-1-question-bank",
    "/usmle-step-2-ck-question-bank",
    "/pricing",
    "/features/argo",
    "/about",
    "/editorial-policy",
  ].map((path) => ({ url: url(path), lastModified: ["/", "/pricing", "/features/argo"].includes(path) ? TERMS_UPDATED_ISO : PAGES_UPDATED }));

  // The free practice test's player (/free-usmle-practice-test/play) is noindex and left out.
  const release: MetadataRoute.Sitemap = [
    "/guides",
    "/free-usmle-practice-test",
    "/free-usmle-step-1-practice-test",
    "/free-usmle-step-2-ck-practice-test",
    "/usmle-questions-by-subject",
    "/features",
    "/features/argo/demo",
    "/features/performance-analytics",
    "/features/spaced-repetition",
    "/features/exam-simulator",
    "/features/flashcards",
    "/features/medical-library",
    "/authors/dr-jan",
  ].map((path) => ({ url: url(path), lastModified: RELEASE_DEC_2026 }));

  const collections: MetadataRoute.Sitemap = [
    { url: url("/free-usmle-practice-questions"), lastModified: latest(questions.map((q) => q.updatedAt.slice(0, 10))) },
    { url: url("/free-usmle-step-1-questions"), lastModified: latest(questions.filter((q) => q.exam === "step1").map((q) => q.updatedAt.slice(0, 10))) },
    { url: url("/free-usmle-step-2-ck-questions"), lastModified: latest(questions.filter((q) => q.exam === "step2ck").map((q) => q.updatedAt.slice(0, 10))) },
    { url: url("/daily/step-2-ck") },
    { url: url("/daily"), lastModified: latest(questions.filter((q) => q.daily).map((q) => q.daily!.day)) },
    { url: url("/library"), lastModified: latest(chapters.map((c) => c.updatedAt.slice(0, 10))) },
  ];

  return [
    ...pages,
    ...release,
    ...collections,
    // Subject hubs below the publication bar (thin or not yet ready) are noindex and left out.
    ...hubs.map(({ hub: h }) => ({ url: url(h.path), lastModified: PAGES_UPDATED })),
    ...GUIDES.map((g) => ({ url: url(g.path), lastModified: g.updated })),
    ...questions.map((q) => ({ url: url(q.path), lastModified: q.updatedAt })),
    ...chapters.filter((c) => c.free).map((c) => ({ url: url(`/library/${c.slug}`), lastModified: c.updatedAt })),
    { url: url("/terms"), lastModified: TERMS_UPDATED_ISO },
    ...["/privacy", "/refunds"].map((path) => ({ url: url(path), lastModified: LEGAL_UPDATED_ISO })),
  ];
}
