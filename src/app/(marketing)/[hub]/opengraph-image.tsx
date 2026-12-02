import { HUBS } from "@/lib/public/hubs";
import { ogImage } from "@/lib/seo/og";

export const alt = "USMLE subject practice questions from Argonaut USMLE";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return HUBS.map((h) => ({ hub: h.path.slice(1) }));
}

export default async function Image({ params }: { params: Promise<{ hub: string }> }) {
  const slug = (await params).hub;
  const hub = HUBS.find((h) => h.path === `/${slug}`);
  const exam = hub?.exam === "step2ck" ? "USMLE Step 2 CK" : "USMLE Step 1";
  return ogImage({
    eyebrow: `${exam} · ${hub?.label ?? "Practice"}`,
    title: `${hub ? hub.h1.replace(/^USMLE (Step 1|Step 2 CK) /, "") : "Practice questions"}, fully explained.`.replace(/^./, (c) => c.toUpperCase()),
    subtitle: "Free practice questions with every answer choice explained, a free practice test and the topics the bank covers.",
  });
}
