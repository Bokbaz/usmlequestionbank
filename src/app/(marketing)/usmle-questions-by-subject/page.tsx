import type { Metadata } from "next";
import { ContentPage, CtaBand, LinkRows, PageHero, Section, SourceNote } from "@/components/marketing/content";
import { JsonLd } from "@/components/seo/json-ld";
import { EXAMS, OFFICIAL_CHECKED, type ExamKey } from "@/lib/exams";
import { indexableHubs } from "@/lib/public/hub-status";
import type { Hub } from "@/lib/public/hubs";
import { PRACTICE_PATH } from "@/lib/public/practice";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, itemList, webPage } from "@/lib/seo/schema";

// Every subject page that passes the publication rule, grouped by exam and kind. Subject pages
// that are withheld (too few questions, or classification not ready) are not linked.

export const revalidate = 3600;

const PATH = "/usmle-questions-by-subject";
const TITLE = "USMLE Questions by Subject: Step 1 and Step 2 CK";
const DESCRIPTION =
  "USMLE Step 1 and Step 2 CK practice questions by subject: organ systems, disciplines and question types, with live question counts and free questions on each.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const KINDS: { kind: Hub["kind"]; title: string }[] = [
  { kind: "system", title: "By organ system" },
  { kind: "discipline", title: "By discipline" },
  { kind: "question-type", title: "By question type" },
];

export default async function SubjectsIndex() {
  const hubs = await indexableHubs();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Subjects", path: PATH },
  ];
  const exams: ExamKey[] = ["step1", "step2ck"];
  return (
    <ContentPage>
      <PageHero
        crumbs={crumbs}
        eyebrow={`${hubs.length} subject pages · Step 1 and Step 2 CK`}
        title="USMLE questions by subject"
        lead={
          <p>
            Each subject page explains what the exam asks on that subject, how much of the exam it covers on the official content outline, and which topics
            the bank covers, with free questions to try and a free practice block on that subject.
          </p>
        }
      />
      {exams.map((k, i) => {
        const mine = hubs.filter((h) => h.hub.exam === k);
        return (
          <Section key={k} id={EXAMS[k].slug} tone={i ? "surface" : "bg"} eyebrow={EXAMS[k].long} title={`${EXAMS[k].name} subjects`}>
            <div className="grid gap-10">
              {KINDS.map(({ kind, title }) => {
                const rows = mine.filter((h) => h.hub.kind === kind);
                if (!rows.length) return null;
                return (
                  <div key={kind}>
                    <h3 className="text-[18px] font-bold">{title}</h3>
                    <LinkRows
                      className="mt-3"
                      items={rows.map(({ hub: h, total, free }) => ({
                        href: h.path,
                        title: h.label,
                        body: `${total.toLocaleString("en-US")} questions, ${free} free${h.outline ? ` · ${h.outline.share} of the exam` : ""}`,
                      }))}
                    />
                  </div>
                );
              })}
            </div>
          </Section>
        );
      })}
      <Section eyebrow="Notes" title="How subjects are grouped">
        <SourceNote>
          Organ-system and discipline shares are from the official USMLE content outlines, checked {OFFICIAL_CHECKED}. Question-type pages (such as next best step
          or most likely diagnosis) group questions by what the question asks, across every system. A question can appear on more than one subject page.
        </SourceNote>
      </Section>
      <CtaBand
        title="Test yourself on one subject."
        body="Pick a subject, 5 to 20 questions, tutor or timed. Free, no account needed."
        primary={{ href: PRACTICE_PATH, label: "Free practice test" }}
        secondary={{ href: "/free-usmle-practice-questions", label: "Free questions" }}
      />
      <JsonLd
        graph={[
          breadcrumbs(crumbs),
          webPage({ path: PATH, name: `${TITLE} | Argonaut USMLE`, description: DESCRIPTION, type: "CollectionPage", crumbs }),
          itemList(PATH, "USMLE questions by subject", hubs.map(({ hub: h }) => ({ name: h.h1, path: h.path }))),
        ]}
      />
    </ContentPage>
  );
}
