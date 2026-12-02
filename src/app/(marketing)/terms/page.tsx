import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { LegalPage } from "@/components/marketing/legal-page";
import { TERMS, TERMS_UPDATED } from "@/lib/legal";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms for using Argonaut USMLE: accounts, Full access and what lifetime access means, the question-writing add-on, acceptable use and liability.",
  path: "/terms",
});

export default function TermsPage() {
  return <LegalPage title="Terms of service" updated={TERMS_UPDATED} path="/terms" body={TERMS} />;
}
