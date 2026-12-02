import Link from "next/link";
import { Check, Info } from "lucide-react";
import { Actions, Container, ContentPage, CtaBand, LinkRows, PageHero, Section } from "@/components/marketing/content";
import { Faq, type FaqItem } from "@/components/marketing/faq";
import { ReviewedBy } from "@/components/marketing/reviewed-by";
import { JsonLd } from "@/components/seo/json-ld";
import type { MedicalReview } from "@/lib/public/authors";
import { FREE_FEATURES, TRIAL } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, drJanPerson, faqPage, webPage } from "@/lib/seo/schema";

// Shared frame for the feature pages under /features. Each shows the feature working (a live
// demo or real data), the problem it solves, how it works, who it helps, its limits, and how to
// get it. ARGO's own page (/features/argo) covers the adaptive engine as a whole; these pages each
// take one part of the product and link back to it instead of repeating it.

export type Feature = {
  path: string;
  title: string;
  description: string;
  name: string;
  h1: string;
  lead: string;
  demoTitle: string;
  demoIntro: string;
  problem: string[];
  how: { t: string; d: string }[];
  uses: string[];
  limits: string[];
  tryLinks: { href: string; title: string; body: string }[];
  faq: FaqItem[];
  /** Set only once Dr Jan has read the page. */
  review?: MedicalReview;
};

export const featureMetadata = (f: Pick<Feature, "title" | "description" | "path">) => pageMetadata({ title: f.title, description: f.description, path: f.path });

export function FeaturePage({ f, demo, sample = true }: { f: Feature; demo: React.ReactNode; sample?: boolean }) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Features", path: "/features" },
    { name: f.name, path: f.path },
  ];
  return (
    <ContentPage>
      <PageHero
        crumbs={crumbs}
        eyebrow={`Feature · ${f.name}`}
        title={f.h1}
        lead={<p>{f.lead}</p>}
        actions={<Actions primary={{ href: "/signup", label: "Create a free account" }} secondary={{ href: "/free-usmle-practice-test", label: "Free practice test" }} />}
        note={f.review && <ReviewedBy review={f.review} />}
      />

      <Section eyebrow="See it work" title={f.demoTitle} intro={<p>{f.demoIntro}</p>}>
        {sample && (
          <p className="mb-5 flex gap-2 rounded-[10px] border border-gold/40 bg-gold-soft px-4 py-2.5 text-[14px] leading-relaxed">
            <Info className="mt-0.5 size-4 shrink-0 text-gold-ink" aria-hidden />
            <span>Sample data for illustration, run through the same formulas as the app. No real student&apos;s data is shown.</span>
          </p>
        )}
        {demo}
      </Section>

      <Section tone="surface" eyebrow="The problem" title="Why it matters">
        <div className="grid max-w-[68ch] gap-4 text-[17px] leading-relaxed">
          {f.problem.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Section>

      <Section eyebrow="How it works" title={`How ${f.name.toLowerCase()} works`}>
        <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {f.how.map((h) => (
            <div key={h.t} className="border-t border-border pt-4">
              <dt className="text-[17px] font-bold">{h.t}</dt>
              <dd className="mt-1.5 text-[15.5px] leading-relaxed text-muted">{h.d}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section tone="surface" eyebrow="Use it for" title="When students use it">
        <ul className="grid gap-3">
          {f.uses.map((u) => (
            <li key={u} className="flex gap-3 text-[16px] leading-relaxed">
              <Check aria-hidden className="mt-1 size-4 shrink-0 text-brand-strong" strokeWidth={3} />
              {u}
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="Honest limits" title="What it doesn't do">
        <ul className="grid max-w-[68ch] gap-3 text-[16px] leading-relaxed text-muted">
          {f.limits.map((l) => (
            <li key={l} className="border-t border-border pt-3">
              {l}
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" eyebrow="Access" title="Try it and what it costs">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="text-[17px] font-bold">Free account</h3>
            <ul className="mt-3 grid gap-2 text-[15px] text-muted">
              {FREE_FEATURES.map((x) => (
                <li key={x} className="flex gap-2">
                  <Check aria-hidden className="mt-1 size-3.5 shrink-0 text-brand-strong" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[14px] text-faint">No card needed. The trial covers {TRIAL.questions} questions.</p>
          </div>
          <div>
            <h3 className="text-[17px] font-bold">Full access, $48 once</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Every Step 1 and Step 2 CK question, the full Library, ARGO, analytics and flashcards, with no subscription and no expiry.{" "}
              <Link href="/pricing" className="font-semibold text-text underline underline-offset-4">
                Pricing details
              </Link>
            </p>
          </div>
        </div>
        <LinkRows className="mt-10" items={f.tryLinks.map((t) => ({ href: t.href, title: t.title, body: t.body }))} />
      </Section>

      <section className="border-t border-border bg-bg">
        <Container className="grid gap-12 py-20 lg:grid-cols-12">
          <h2 className="display text-[clamp(32px,3.6vw,52px)] font-bold lg:col-span-4">{f.name}, answered.</h2>
          <div className="lg:col-span-8">
            <Faq items={f.faq} />
          </div>
        </Container>
      </section>

      <CtaBand
        title="Try it on your own answers."
        body="Create a free account to save your progress and continue with personalized practice."
        primary={{ href: "/signup", label: "Create a free account" }}
        secondary={{ href: "/features/argo/demo", label: "See ARGO in action" }}
      />

      <JsonLd
        graph={[
          breadcrumbs(crumbs),
          webPage({ path: f.path, name: `${f.title} | Argonaut USMLE`, description: f.description, crumbs, review: f.review }),
          faqPage(f.path, f.faq),
          ...(f.review ? [drJanPerson()] : []),
        ]}
      />
    </ContentPage>
  );
}
