import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Container, ContentPage, FactSheet, LinkRows, PageHero, Prose, Section, SourceNote } from "@/components/marketing/content";
import { JsonLd } from "@/components/seo/json-ld";
import { DR_JAN, fmtLongDate, LAUNCH_REVIEW } from "@/lib/public/authors";
import { getLibraryCatalog } from "@/lib/public/content";
import { GUIDES } from "@/lib/public/guides";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, DR_JAN_ID, drJanPerson, webPage } from "@/lib/seo/schema";
import { SUPPORT_EMAIL } from "@/lib/utils";

// Dr Jan's reviewer profile: who reviews Argonaut's medical content, how to check their
// registration, and exactly which pages carry their review. Only confirmed facts (lib/public/authors.ts).

export const revalidate = 3600;

const PATH = DR_JAN.path;
const TITLE = "Dr Jan, Medical Reviewer";
const DESCRIPTION = `Dr Jan, GMC-registered doctor (${DR_JAN.registration.number}) and Master in Medicine, medically reviews Argonaut USMLE's Library chapters and guides.`;

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

export default async function DrJanPage() {
  const catalog = await getLibraryCatalog();
  const reviewed = catalog.filter((c) => c.review);
  const reviewedFree = reviewed.filter((c) => c.free);
  const guides = GUIDES.filter((g) => g.review);
  // Site pages (not guides or chapters) Dr Jan read on 2 December 2026. Add a page here only once
  // Dr Jan has read it, at the same time as its review line.
  const pages = [
    { href: "/free-usmle-practice-test", title: "Free USMLE practice test" },
    { href: "/free-usmle-step-1-practice-test", title: "Free USMLE Step 1 practice test" },
    { href: "/free-usmle-step-2-ck-practice-test", title: "Free USMLE Step 2 CK practice test" },
    { href: "/features", title: "Argonaut USMLE features" },
    { href: "/features/argo/demo", title: "ARGO interactive demo" },
    { href: "/features/performance-analytics", title: "Performance analytics" },
    { href: "/features/spaced-repetition", title: "Spaced repetition" },
    { href: "/features/exam-simulator", title: "Exam simulator" },
    { href: "/features/flashcards", title: "Flashcards" },
    { href: "/features/medical-library", title: "Medical library" },
  ];
  const r = DR_JAN.registration;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Editorial policy", path: "/editorial-policy" },
    { name: DR_JAN.name, path: PATH },
  ];
  return (
    <ContentPage>
      <PageHero
        crumbs={crumbs}
        eyebrow="Medical reviewer"
        title={DR_JAN.name}
        lead={
          <>
            <p>
              {DR_JAN.name} is a doctor registered with the {r.body} in the {r.country} (GMC reference number {r.number}) and medically reviews Argonaut USMLE&apos;s
              Library chapters and guides.
            </p>
            <p className="mt-3">
              <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-text underline decoration-brand-strong decoration-2 underline-offset-4">
                Check the entry on the GMC register <ExternalLink className="size-4" aria-hidden />
              </a>
            </p>
          </>
        }
      />

      <Section eyebrow="Credentials" title="Registration and qualifications">
        <FactSheet
          rows={[
            ["Role", DR_JAN.jobTitle],
            ["Registered with", `${r.body} (${r.country})`],
            ["GMC reference number", r.number],
            ["Qualification", DR_JAN.qualifications.join(", ")],
          ]}
        />
        <SourceNote className="mt-5">
          The GMC&apos;s online register is the authoritative record of a UK doctor&apos;s registration status. Use the link above, or search the register at{" "}
          <a href={r.bodyUrl} target="_blank" rel="noreferrer">
            gmc-uk.org
          </a>{" "}
          for reference number {r.number}.
        </SourceNote>
      </Section>

      <Section tone="surface" eyebrow="What review means" title="What Dr Jan reviews">
        <Prose>
          <ul>
            {DR_JAN.responsibilities.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p>
            A page says &ldquo;Medically reviewed by Dr Jan&rdquo; only while its current text is the text Dr Jan read. Any later edit to a Library chapter clears the review
            automatically until it is read again, and pages written since the last review say only &ldquo;Written by the Argonaut editorial team&rdquo;. Bank questions
            are approved separately by a clinician before they go live, as the <Link href="/editorial-policy">editorial policy</Link> explains.
          </p>
        </Prose>
      </Section>

      <Section eyebrow="Reviewed content" title={`${reviewed.length.toLocaleString("en-US")} Library chapters, ${guides.length} guides and ${pages.length} site pages`} intro={<p>Reviewed {fmtLongDate(LAUNCH_REVIEW.on)}. Free chapters are listed here; the rest are part of Full access.</p>}>
        <LinkRows
          items={[
            ...guides.map((g) => ({ href: g.path, title: g.h1, body: `Guide · reviewed ${fmtLongDate(g.review!.on)}` })),
            ...pages.map((x) => ({ href: x.href, title: x.title, body: `Site page · reviewed ${fmtLongDate(LAUNCH_REVIEW.on)}` })),
            ...reviewedFree.slice(0, 40).map((c) => ({ href: `/library/${c.slug}`, title: c.title, body: `Library · ${c.system.short} · reviewed ${fmtLongDate(c.review!.on)}` })),
          ]}
        />
        {reviewedFree.length > 40 && (
          <p className="mt-5 text-[15px]">
            <Link href="/library" className="font-semibold text-brand-strong underline-offset-4 hover:underline">
              See all {reviewedFree.length} free chapters in the Library
            </Link>
          </p>
        )}
      </Section>

      <section className="border-t border-border bg-surface">
        <Container className="py-16">
          <h2 className="text-[22px] font-bold">Report a problem</h2>
          <p className="mt-3 max-w-[64ch] text-[16px] leading-relaxed text-muted">
            Found something wrong in a chapter, guide or explanation? Email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Content correction")}`} className="font-semibold text-text underline underline-offset-2">
              {SUPPORT_EMAIL}
            </a>{" "}
            with the page link. Corrections to medical content are approved by Dr Jan.
          </p>
        </Container>
      </section>

      <JsonLd
        graph={[
          breadcrumbs(crumbs),
          webPage({ path: PATH, name: `${TITLE} | Argonaut USMLE`, description: DESCRIPTION, type: "ProfilePage", crumbs, extra: { mainEntity: { "@id": DR_JAN_ID } } }),
          drJanPerson(),
        ]}
      />
    </ContentPage>
  );
}
