import { ogImage } from "@/lib/seo/og";

export const alt = "The cheapest USMLE question banks in 2026, for Step 1 and Step 2 CK, from Argonaut USMLE";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({ tone: "ink", eyebrow: "Prices · 2026", title: "The cheapest USMLE question banks, for Step 1 and Step 2 CK." });
}
