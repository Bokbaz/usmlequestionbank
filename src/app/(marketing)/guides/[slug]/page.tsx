import { notFound } from "next/navigation";
import { FactSheet, Prose, Section, SourceNote } from "@/components/marketing/content";
import { GuideShell, guideMetadata } from "@/components/marketing/guide-shell";
import { RichText } from "@/components/marketing/rich-text";
import { FEES, GUIDE_DOCS, guideDoc, type Block } from "@/lib/public/guide-docs";

// Guides written as data (lib/public/guide-docs.ts): registration, fees, eligibility and the
// international-graduate guides. Hand-built guides have their own folders and take precedence.
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDE_DOCS.map((g) => ({ slug: g.path.replace("/guides/", "") }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return guideMetadata(`/guides/${(await params).slug}`);
}

function Render({ block }: { block: Block }) {
  if ("p" in block) return <p><RichText text={block.p} /></p>;
  if ("ul" in block)
    return (
      <ul>
        {block.ul.map((t) => (
          <li key={t}><RichText text={t} /></li>
        ))}
      </ul>
    );
  if ("ol" in block)
    return (
      <ol>
        {block.ol.map((t) => (
          <li key={t}><RichText text={t} /></li>
        ))}
      </ol>
    );
  if ("facts" in block) return <FactSheet rows={block.facts} />;
  if ("note" in block) return <p className="rounded-[10px] border border-border bg-panel px-4 py-3 text-[15.5px] text-muted"><RichText text={block.note} /></p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
        <caption className="sr-only">{block.table.caption}</caption>
        <thead>
          <tr className="border-b-2 border-text text-[12.5px] uppercase tracking-[0.08em] text-muted">
            {block.table.head.map((h) => (
              <th key={h} scope="col" className="py-2.5 pr-4 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.table.rows.map((r) => (
            <tr key={r[0]} className="border-b border-border">
              {r.map((c, i) => (i === 0 ? <th key={i} scope="row" className="py-2.5 pr-4 font-semibold">{c}</th> : <td key={i} className={i === 1 ? "readout py-2.5 pr-4" : "py-2.5 pr-4 text-muted"}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function DataGuide({ params }: Props) {
  const doc = guideDoc(`/guides/${(await params).slug}`);
  if (!doc) notFound();
  return (
    <GuideShell
      path={doc.path}
      summary={<p><RichText text={doc.summary} /></p>}
      faq={doc.faq}
      cta={doc.cta}
      related={doc.related}
      citations={doc.sources.map((s) => s.url)}
    >
      {doc.sections.map((s, i) => (
        <Section key={s.title} eyebrow={s.eyebrow} title={s.title} tone={i % 2 ? "surface" : "bg"}>
          <Prose>
            {s.blocks.map((b, j) => (
              <Render key={j} block={b} />
            ))}
          </Prose>
        </Section>
      ))}
      <Section tone="surface" eyebrow="Sources" title="Where these facts come from">
        <ul className="grid gap-2 text-[15px]">
          {doc.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold underline decoration-brand-strong decoration-2 underline-offset-4 hover:decoration-text">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <SourceNote className="mt-5">
          Checked {FEES.checked}. Fees and rules change: confirm on the official sites before you apply. Not affiliated with the USMLE program, the FSMB, NBME or ECFMG.
        </SourceNote>
      </Section>
    </GuideShell>
  );
}
