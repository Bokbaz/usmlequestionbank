// Named people behind Argonaut's public content. Only facts the person has confirmed go here:
// no invented specialties, employers or experience. Dr Jan confirmed the name, GMC number and
// qualification on 2 December 2026 and that they had medically reviewed every Library chapter and
// guide published on that date, including the free practice test, feature and ARGO demo pages
// released that day.

export type Author = {
  slug: string;
  path: string;
  name: string;
  /** Shown under the name and used as schema.org jobTitle. */
  jobTitle: string;
  qualifications: string[];
  registration: {
    body: string;
    country: string;
    number: string;
    /** The doctor's own entry on the official register, so anyone can check it. */
    url: string;
    bodyUrl: string;
  };
  responsibilities: string[];
  /** Verified professional profiles (sameAs). Add only profiles the person has confirmed. */
  profiles: { label: string; url: string }[];
};

export const DR_JAN: Author = {
  slug: "dr-jan",
  path: "/authors/dr-jan",
  name: "Dr Jan",
  jobTitle: "Doctor and medical reviewer, Argonaut USMLE",
  qualifications: ["Master in Medicine"],
  registration: {
    body: "General Medical Council",
    country: "United Kingdom",
    number: "8191550",
    url: "https://www.gmc-uk.org/registrants/8191550",
    bodyUrl: "https://www.gmc-uk.org",
  },
  responsibilities: [
    "Medically reviews Library chapters and medical guides before they are published, and again when they change.",
    "Checks that clinical facts, drug choices and management steps match current guidance and the USMLE content outline.",
    "Approves corrections when a student reports a problem with a chapter or explanation.",
    "Signs off new articles from the Library backlog one at a time; nothing is published as reviewed until it has been read.",
  ],
  profiles: [],
};

export const AUTHORS = [DR_JAN];

export function authorBySlug(slug: string) {
  return AUTHORS.find((a) => a.slug === slug) ?? null;
}

/** A completed medical review: who read it, and the date they signed it off (YYYY-MM-DD). */
export type MedicalReview = { by: "dr-jan"; on: string };

/** The date Dr Jan confirmed review of everything published up to then. */
export const LAUNCH_REVIEW: MedicalReview = { by: "dr-jan", on: "2026-12-02" };

/** "Medically reviewed by Dr Jan, GMC-registered doctor (8191550)" */
export function reviewLine(kind: "medical" | "general" = "medical") {
  const r = DR_JAN.registration;
  return `${kind === "medical" ? "Medically reviewed" : "Reviewed"} by ${DR_JAN.name}, GMC-registered doctor (${r.number})`;
}

export const fmtLongDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
