import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HubPage, hubMetadata } from "@/components/marketing/hub-page";
import { HUBS } from "@/lib/public/hubs";

// Every subject page (/usmle-step-1-cardiology-questions and so on) from the HUBS list. Unknown
// top-level paths 404: only the listed slugs are generated.
export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return HUBS.map((h) => ({ hub: h.path.slice(1) }));
}

const hubFor = (slug: string) => HUBS.find((h) => h.path === `/${slug}`);

export async function generateMetadata({ params }: { params: Promise<{ hub: string }> }): Promise<Metadata> {
  const hub = hubFor((await params).hub);
  return hub ? hubMetadata(hub.key) : {};
}

export default async function SubjectPage({ params }: { params: Promise<{ hub: string }> }) {
  const hub = hubFor((await params).hub);
  if (!hub) notFound();
  return <HubPage hubKey={hub.key} />;
}
