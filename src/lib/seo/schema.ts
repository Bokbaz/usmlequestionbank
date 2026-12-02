// Structured data (schema.org JSON-LD). Every value must match what the page visibly says:
// no ratings, review counts, pass rates or affiliations we can't show. Pages combine these
// nodes into one @graph with <JsonLd>.

import { COMPANY } from "@/lib/legal";
import { DR_JAN, type MedicalReview } from "@/lib/public/authors";
import { OFFERS } from "@/lib/plans";
import { SITE_URL, SUPPORT_EMAIL } from "@/lib/utils";
import { SITE_NAME } from "./metadata";

export type Node = Record<string, unknown>;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PRODUCT_ID = `${SITE_URL}/pricing#full-access`;
export const LOGO_URL = `${SITE_URL}/logo.png`;

export function absoluteUrl(path: string) {
  if (path.startsWith("http")) return path;
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

export const ORG_DESCRIPTION =
  "Argonaut QBanks makes Argonaut USMLE, an online question bank for USMLE Step 1 and Step 2 CK with clinician-reviewed explanations and ARGO, an adaptive analytics engine that turns each student's answer history into targeted practice.";

export function organization(): Node {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: COMPANY,
    alternateName: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: LOGO_URL, width: 512, height: 512 },
    image: LOGO_URL,
    description: ORG_DESCRIPTION,
    email: SUPPORT_EMAIL,
    foundingDate: "2026",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Oakwood Lane, Kensington",
      addressLocality: "London",
      addressCountry: "GB",
    },
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL, availableLanguage: ["English"] },
    brand: { "@type": "Brand", name: SITE_NAME, logo: LOGO_URL },
    publishingPrinciples: absoluteUrl("/editorial-policy"),
    knowsAbout: ["USMLE Step 1", "USMLE Step 2 CK", "Medical licensing exam preparation", "Adaptive learning", "Spaced repetition"],
  };
}

export function website(): Node {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: ["Argonaut", "argonautusmle.com"],
    description: "USMLE Step 1 and Step 2 CK question bank with free practice questions, a high-yield Library and ARGO adaptive analytics.",
    inLanguage: "en-US",
    publisher: { "@id": ORG_ID },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbs(items: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(items.at(-1)?.path ?? "/")}#breadcrumb`,
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  };
}

export function webPage({
  path,
  name,
  description,
  type = "WebPage",
  dateModified,
  crumbs,
  extra,
  review,
}: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "CollectionPage" | "ItemPage" | "FAQPage" | "ContactPage" | "MedicalWebPage" | "ProfilePage";
  dateModified?: string;
  crumbs?: Crumb[];
  extra?: Node;
  /** A completed medical review: adds reviewedBy and lastReviewed. */
  review?: MedicalReview | null;
}): Node {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-US",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
    ...(dateModified ? { dateModified } : {}),
    ...(crumbs ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
    ...(review ? { reviewedBy: { "@id": DR_JAN_ID }, lastReviewed: review.on } : {}),
    ...extra,
  };
}

// The one thing we sell: Full access, $48 once, both exams, no expiry.
export function fullAccessProduct(questionCount?: number): Node {
  const access = OFFERS.access;
  return {
    "@type": "Product",
    "@id": PRODUCT_ID,
    name: "Argonaut USMLE Full access",
    description: `One payment of $${access.amountUsd} for the whole Argonaut USMLE question bank for Step 1 and Step 2 CK${
      questionCount ? ` (${questionCount.toLocaleString("en-US")} questions)` : ""
    }: every answer choice explained, the high-yield Library and ARGO adaptive analytics. No subscription and no expiry date.`,
    brand: { "@type": "Brand", name: SITE_NAME },
    category: "USMLE question bank",
    image: LOGO_URL,
    url: absoluteUrl("/pricing"),
    offers: {
      "@type": "Offer",
      price: access.amountUsd.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: absoluteUrl("/pricing"),
      seller: { "@id": ORG_ID },
    },
  };
}

export function writerAddonProduct(): Node {
  const writer = OFFERS.writer;
  return {
    "@type": "Product",
    "@id": `${SITE_URL}/pricing#question-writing`,
    name: `Argonaut USMLE ${writer.name}`,
    description: `Optional add-on for Full access: ${writer.tagline} $${writer.amountUsd} a month, cancel anytime.`,
    brand: { "@type": "Brand", name: SITE_NAME },
    category: "USMLE question bank add-on",
    image: LOGO_URL,
    url: absoluteUrl("/pricing"),
    offers: {
      "@type": "Offer",
      price: writer.amountUsd.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: absoluteUrl("/pricing"),
      seller: { "@id": ORG_ID },
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: writer.amountUsd.toFixed(2),
        priceCurrency: "USD",
        referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
      },
    },
  };
}

// Guides and comparisons: written by the editorial team, published by Argonaut QBanks.
export function article({
  path,
  headline,
  description,
  published,
  modified,
  citations,
  review,
}: {
  path: string;
  headline: string;
  description: string;
  published: string;
  modified: string;
  /** Sources the page cites (its visible source notes). */
  citations?: string[];
  review?: MedicalReview | null;
}): Node {
  const url = absoluteUrl(path);
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline,
    description,
    inLanguage: "en-US",
    datePublished: published,
    dateModified: modified,
    image: { "@type": "ImageObject", url: absoluteUrl("/opengraph-image"), width: 1200, height: 630 },
    author: EDITORIAL_TEAM,
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@id": `${url}#webpage` },
    isAccessibleForFree: true,
    ...(review ? { reviewedBy: { "@id": DR_JAN_ID }, lastReviewed: review.on } : {}),
    ...(citations?.length ? { citation: citations.map((c) => ({ "@type": "CreativeWork", url: absoluteUrl(c) })) } : {}),
  };
}

// The links a collection page lists, in order.
export function itemList(path: string, name: string, items: { name: string; path: string }[]): Node {
  return {
    "@type": "ItemList",
    "@id": `${absoluteUrl(path)}#list`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: absoluteUrl(it.path) })),
  };
}

// Visible FAQ only. Answers are plain text or Markdown with [links](/path), converted to HTML.
export function faqPage(path: string, items: { q: string; a: string }[]): Node {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: markdownLinksToHtml(i.a) },
    })),
  };
}

function markdownLinksToHtml(s: string) {
  return s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text: string, href: string) => `<a href="${absoluteUrl(href)}">${text}</a>`);
}

export const EDITORIAL_TEAM: Node = {
  "@type": "Organization",
  name: "Argonaut USMLE editorial team",
  url: absoluteUrl("/editorial-policy"),
  parentOrganization: { "@id": ORG_ID },
};

// Dr Jan, the named medical reviewer. One stable @id so every page's reviewedBy points at the
// same entity as the author profile. Only confirmed facts: name, qualification, GMC number.
export const DR_JAN_ID = `${SITE_URL}${DR_JAN.path}#person`;

export function drJanPerson(): Node {
  const r = DR_JAN.registration;
  return {
    "@type": "Person",
    "@id": DR_JAN_ID,
    name: DR_JAN.name,
    url: absoluteUrl(DR_JAN.path),
    jobTitle: DR_JAN.jobTitle,
    description: `${DR_JAN.name} is a doctor registered with the ${r.body} (${r.country}), GMC reference number ${r.number}, and medically reviews Argonaut USMLE's educational content.`,
    identifier: { "@type": "PropertyValue", propertyID: "GMC reference number", value: r.number, url: r.url },
    hasCredential: [
      ...DR_JAN.qualifications.map((q) => ({ "@type": "EducationalOccupationalCredential", credentialCategory: "degree", name: q })),
      {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "license",
        name: `Registered medical practitioner, ${r.body}`,
        identifier: r.number,
        url: r.url,
        recognizedBy: { "@type": "Organization", name: r.body, url: r.bodyUrl },
      },
    ],
    worksFor: { "@id": ORG_ID },
    knowsAbout: ["Medicine", "USMLE Step 1", "USMLE Step 2 CK", "Medical education"],
    sameAs: [r.url, ...DR_JAN.profiles.map((p) => p.url)],
  };
}
