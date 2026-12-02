import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Check, Lightbulb, Timer } from "lucide-react";
import { Actions, Container, ContentPage, CtaBand, FactSheet, LinkRows, PageHero, Section, SourceNote } from "@/components/marketing/content";
import { Faq, type FaqItem } from "@/components/marketing/faq";
import { QuestionRows, questionTitle } from "@/components/practice/question-list";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { EXAMS, OFFICIAL_CHECKED } from "@/lib/exams";
import { DR_JAN, fmtLongDate, reviewLine } from "@/lib/public/authors";
import { getHubData } from "@/lib/public/content";
import { HUBS, hubByKey, hubIndexable, type Hub } from "@/lib/public/hubs";
import { practiceHref } from "@/lib/public/practice";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, faqPage, itemList, webPage } from "@/lib/seo/schema";

export async function hubMetadata(key: string): Promise<Metadata> {
  const hub = hubByKey(key);
  const data = await getHubData(hub.filter).catch(() => null);
  // A page below the publication rule still renders for visitors but stays out of search.
  const indexable = data ? hubIndexable(hub, data) : hub.ready !== false;
  return pageMetadata({ title: { absolute: `${hub.title} | Argonaut USMLE` }, description: hub.description, path: hub.path, ownImage: true, noindex: !indexable });
}

const other = (hub: Hub) => (hub.exam === "step1" ? "Step 2 CK" : "Step 1");

function hubFaq(hub: Hub, total: number, free: number): FaqItem[] {
  const exam = EXAMS[hub.exam];
  const subject = hub.subject;
  return [
    {
      q: `How many ${exam.name} ${subject} questions does Argonaut have?`,
      a: `${total} in the bank today, each a full clinical vignette with every answer choice explained. ${free ? `${free} of them are free to try on this page, with no account.` : `Free questions from other subjects are in the [free ${exam.name} set](${exam.freePath}).`}`,
    },
    ...(hub.outline
      ? [
          {
            q: `How much of ${exam.name} is ${subject}?`,
            a: `The official ${exam.name} content outline puts ${hub.outline.line} at ${hub.outline.share} of the exam. Shares are ranges, and items can count toward more than one area. [Read the outline](${exam.official.outline}).`,
          },
        ]
      : []),
    ...(hub.faq ?? []),
    {
      q: `Can I take a free ${subject} practice test?`,
      a: `Yes. Start a free block of 5, 10 or 20 questions in tutor or timed mode, with no account. You get your score, time and weak topics at the end. [Start a free practice test](${practiceHref({ exam: hub.exam, subject: hub.key, count: 10 })}).`,
    },
    {
      q: `Are these ${subject} questions free?`,
      a: `The questions listed here are free, with full explanations. The rest of the ${exam.name} bank comes with Full access: $48 once, which also covers ${other(hub)}. [See pricing](/pricing).`,
    },
  ];
}

function Attribution({ hub, updated }: { hub: Hub; updated: string }) {
  return (
    <p className="text-[13.5px] leading-relaxed text-muted">
      <span className="font-semibold text-text">Written by the Argonaut editorial team</span>, updated <time dateTime={updated}>{fmtLongDate(updated)}</time>.
      {hub.review ? (
        <>
          {" "}
          <Link href={DR_JAN.path} className="font-semibold text-text underline underline-offset-2">
            {reviewLine()}
          </Link>
          , {fmtLongDate(hub.review.on)}.
        </>
      ) : null}{" "}
      Every question is written to the NBME Item-Writing Guide and approved by a clinician before it goes live.{" "}
      <Link href="/editorial-policy" className="font-semibold text-text underline underline-offset-2">
        Editorial policy
      </Link>
    </p>
  );
}

// When this file's subject copy last changed. Bump with real content changes only.
const HUB_COPY_UPDATED = "2026-12-02";

export async function HubPage({ hubKey }: { hubKey: string }) {
  const hub = hubByKey(hubKey);
  const exam = EXAMS[hub.exam];
  const data = await getHubData(hub.filter);
  const topics = data.topics.filter((t) => t.name.length <= 60);
  const shown = topics.slice(0, 40);
  const lead = hub.lead.replace("{n}", data.total.toLocaleString("en-US"));
  const faq = hubFaq(hub, data.total, data.free);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Subjects", path: "/usmle-questions-by-subject" },
    { name: hub.h1.replace(/^USMLE /, ""), path: hub.path },
  ];
  const related = hub.related.map((k) => HUBS.find((h) => h.key === k)).filter((h): h is Hub => Boolean(h));
  const siblings = HUBS.filter((h) => h.key !== hub.key && h.exam === hub.exam && !hub.related.includes(h.key) && h.ready !== false).slice(0, 6);
  const freeBlock = Math.min(10, Math.max(5, data.free));

  return (
    <ContentPage>
      <PageHero
        crumbs={crumbs}
        eyebrow={hub.outline ? `${exam.long} · ${hub.outline.share} of the exam` : `${exam.long} · across every system`}
        title={hub.h1}
        lead={
          <>
            <p className="text-text">{hub.definition}</p>
            <p className="mt-3">{lead}</p>
          </>
        }
        actions={
          <Actions
            primary={{ href: practiceHref({ exam: hub.exam, subject: hub.key, count: freeBlock }), label: `Free ${hub.label.toLowerCase()} practice test` }}
            secondary={data.questions[0] ? { href: data.questions[0].path, label: "Try one question" } : { href: exam.freePath, label: `Free ${exam.name} questions` }}
          />
        }
        note="No account needed. Results and explanations at the end."
      />

      <Section
        eyebrow="Free to try"
        title={`Free ${exam.name} ${hub.subject} questions`}
        intro={<p>Full explanations, no account. Each opens on its own page, or take them as a timed block.</p>}
      >
        {data.questions.length ? (
          <QuestionRows questions={data.questions.slice(0, 12)} />
        ) : (
          <p className="text-[16px] text-muted">
            No free questions in this subject yet.{" "}
            <Link href={exam.freePath} className="font-semibold text-text underline underline-offset-4">
              Try the free {exam.name} set
            </Link>
            .
          </p>
        )}
        <div className="mt-8 flex flex-col gap-4 rounded-[8px] bg-ink p-6 text-on-ink sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[16px] font-bold">
              <Timer aria-hidden className="size-4 text-signal" /> Practice them as a block
            </p>
            <p className="mt-1 text-[14.5px] text-on-ink-muted">Tutor mode shows each explanation as you go; timed mode gives 90 seconds a question, like the real exam.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button asChild variant="ink" size="lg">
              <Link href={practiceHref({ exam: hub.exam, subject: hub.key, count: freeBlock, mode: "tutor" })}>Tutor mode</Link>
            </Button>
            <Button asChild variant="ink-outline" size="lg">
              <Link href={practiceHref({ exam: hub.exam, subject: hub.key, count: freeBlock, mode: "timed" })}>Timed mode</Link>
            </Button>
          </div>
        </div>
      </Section>

      <Section tone="surface" eyebrow="Syllabus" title={`${hub.label} on the ${exam.name} outline`}>
        <FactSheet
          rows={[
            ...(hub.outline ? ([["Official outline line", hub.outline.line], ["Share of the exam", hub.outline.share]] as [string, string][]) : []),
            [`${exam.name} ${hub.subject} questions in Argonaut`, data.total.toLocaleString("en-US")],
            ["Free to practice without an account", String(data.free)],
            ["Topics covered", String(topics.length)],
            ["Exam format", `${exam.official.items} questions, ${exam.official.blocks} blocks of ${exam.official.minutesPerBlock} minutes`],
          ]}
        />
        <SourceNote className="mt-6">
          {hub.outline ? (
            <>
              Share from the{" "}
              <a href={exam.official.outline} target="_blank" rel="noreferrer">
                official USMLE {exam.name} content outline
              </a>
              , checked {OFFICIAL_CHECKED}. Items can count toward more than one area, so shares overlap.
            </>
          ) : (
            <>
              The official{" "}
              <a href={exam.official.outline} target="_blank" rel="noreferrer">
                {exam.name} content outline
              </a>{" "}
              has no separate line for {hub.subject}: it is tested inside the organ systems. Checked {OFFICIAL_CHECKED}.
            </>
          )}{" "}
          Format from the{" "}
          <Link href="/guides/usmle-exam-interface">2026 exam format guide</Link>.
        </SourceNote>
      </Section>

      <Section eyebrow="Important concepts" title={`What ${exam.name} asks in ${hub.subject}`} intro={<p>The concepts questions on this subject are usually built around.</p>}>
        <ul className="grid gap-3 text-[16px] leading-relaxed">
          {hub.asks.map((a) => (
            <li key={a} className="flex gap-3">
              <Check aria-hidden className="mt-1 size-4 shrink-0 text-brand-strong" strokeWidth={3} />
              {a}
            </li>
          ))}
        </ul>
      </Section>

      <section className="border-t border-border bg-surface">
        <Container className="grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-brand-strong">How to score</p>
            <h2 className="display mt-5 text-[clamp(28px,3vw,42px)] font-bold">High-yield strategies</h2>
            <ol className="mt-8 grid border-t-2 border-text">
              {hub.strategies.map((s, i) => (
                <li key={s} className="grid grid-cols-[40px_1fr] gap-2 border-b border-border py-4 text-[15.5px] leading-relaxed">
                  <span className="readout pt-0.5 text-[13px] text-brand-strong">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex gap-2">
                    <Lightbulb aria-hidden className="mt-1 size-4 shrink-0 text-faint" />
                    {s}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="eyebrow text-brand-strong">Where marks go</p>
            <h2 className="display mt-5 text-[clamp(28px,3vw,42px)] font-bold">Common exam mistakes</h2>
            <ul className="mt-8 grid border-t-2 border-text">
              {hub.mistakes.map((m) => (
                <li key={m} className="flex gap-3 border-b border-border py-4 text-[15.5px] leading-relaxed">
                  <AlertTriangle aria-hidden className="mt-1 size-4 shrink-0 text-incorrect" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <Section eyebrow="Coverage" title="Topics in the bank" intro={<p>{`${topics.length} topics, with the number of ${exam.name} questions on each. Topics with a free chapter link to the Library.`}</p>}>
        <ul className="gap-x-8 text-[15px] sm:columns-2 [&>li]:break-inside-avoid [&>li]:border-b [&>li]:border-border [&>li]:py-2">
          {shown.map((t) => (
            <li key={t.name} className="flex items-baseline justify-between gap-3">
              {t.chapter ? (
                <Link href={`/library/${t.chapter.slug}`} className="font-semibold text-text hover:underline hover:underline-offset-4">
                  {t.name}
                  {t.chapter.free && <span className="ml-1.5 text-[11.5px] font-bold uppercase tracking-wide text-brand-strong">Free</span>}
                </Link>
              ) : (
                <span className="font-semibold">{t.name}</span>
              )}
              <span className="readout shrink-0 text-[13px] text-faint">{t.n}</span>
            </li>
          ))}
        </ul>
        {topics.length > shown.length && <p className="mt-4 text-[14.5px] text-muted">And {topics.length - shown.length} more topics with fewer questions.</p>}
      </Section>

      {(data.chapters.length > 0 || related.length > 0) && (
        <Section tone="surface" eyebrow="Keep going" title="Read, then practice">
          {data.chapters.length > 0 && (
            <>
              <h3 className="eyebrow mb-3 text-muted">Library chapters</h3>
              <LinkRows items={data.chapters.slice(0, 6).map((c) => ({ href: `/library/${c.slug}`, title: c.title, body: c.summary ?? undefined, meta: "Free chapter" }))} />
            </>
          )}
          <h3 className={`eyebrow mb-3 text-muted ${data.chapters.length ? "mt-10" : ""}`}>Related subjects</h3>
          <LinkRows
            items={[...related, ...siblings].slice(0, 8).map((h) => ({
              href: h.path,
              title: h.h1.replace(/^USMLE /, ""),
              body: h.outline ? `${h.outline.share} of ${EXAMS[h.exam].name}` : EXAMS[h.exam].long,
            }))}
          />
        </Section>
      )}

      <section className="border-t border-border bg-bg">
        <Container className="grid gap-12 py-20 lg:grid-cols-12">
          <h2 className="display text-[clamp(32px,3.6vw,52px)] font-bold lg:col-span-4">{hub.label} questions, answered.</h2>
          <div className="lg:col-span-8">
            <Faq items={faq} />
          </div>
        </Container>
      </section>

      <section className="border-t border-border bg-surface">
        <Container className="grid gap-8 py-14 lg:grid-cols-12">
          <h2 className="text-[20px] font-bold lg:col-span-4">References and review</h2>
          <div className="grid gap-5 lg:col-span-8">
            <ul className="grid gap-2 text-[14.5px]">
              <li>
                <a href={exam.official.outline} target="_blank" rel="noreferrer" className="font-semibold text-text underline decoration-brand-strong underline-offset-4">
                  USMLE {exam.name} content outline and specifications
                </a>
              </li>
              {hub.references.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="font-semibold text-text underline decoration-brand-strong underline-offset-4">
                    {r.label}
                  </a>
                </li>
              ))}
            </ul>
            <Attribution hub={hub} updated={HUB_COPY_UPDATED} />
            <p className="text-[13px] text-faint">Educational content for exam preparation, not medical advice. Guidelines change: check the source before applying anything to patients.</p>
          </div>
        </Container>
      </section>

      <CtaBand
        title={`All ${data.total} ${hub.subject} questions, for $48.`}
        body={`Full access unlocks the whole ${exam.name} bank and the ${other(hub)} bank, with ARGO drilling your weakest topics.`}
        primary={{ href: "/signup", label: "Create a free account" }}
        secondary={{ href: "/features/argo/demo", label: "See ARGO in action" }}
      />

      <JsonLd
        graph={[
          breadcrumbs(crumbs),
          webPage({ path: hub.path, name: `${hub.title} | Argonaut USMLE`, description: hub.description, type: "CollectionPage", crumbs, dateModified: HUB_COPY_UPDATED, review: hub.review }),
          ...(data.questions.length ? [itemList(hub.path, `Free ${hub.h1.replace(/^USMLE /, "")}`, data.questions.slice(0, 12).map((q) => ({ name: questionTitle(q), path: q.path })))] : []),
          faqPage(hub.path, faq),
        ]}
      />
    </ContentPage>
  );
}

