// Universities for the "Trusted by students from top universities" strip on the signup page.
//
// An entry is shown only when all three checks pass:
//   - affiliation: at least one current Argonaut student from this university, confirmed
//     (institutional email or document), not just a self-reported medical school;
//   - logo: written permission from the university to use its logo this way, with the approved
//     file saved under src/assets/universities/ (transparent background, unaltered);
//   - publication: someone at Argonaut has approved the final wording and placement.
// None of them pass yet: no logos have been requested and no affiliations confirmed, so the strip
// renders nothing and the signup page shows its fallback. Showing a university's name or logo
// without this would suggest an endorsement or partnership that doesn't exist.

export type PermissionStatus = "not_requested" | "requested" | "granted" | "refused";
export type AffiliationStatus = "unverified" | "self_reported" | "verified";
export type PublicationStatus = "not_approved" | "approved";

export type University = {
  name: string;
  country: string;
  website: string;
  /** Path of the approved logo file, once permission is granted. */
  logo: string | null;
  logoPermission: PermissionStatus;
  affiliation: AffiliationStatus;
  publication: PublicationStatus;
};

const entry = (name: string, country: string, website: string): University => ({
  name,
  country,
  website,
  logo: null,
  logoPermission: "not_requested",
  affiliation: "unverified",
  publication: "not_approved",
});

export const UNIVERSITIES: University[] = [
  entry("All India Institute of Medical Sciences (AIIMS), New Delhi", "India", "https://www.aiims.edu"),
  entry("Post Graduate Institute of Medical Education and Research (PGIMER), Chandigarh", "India", "https://pgimer.edu.in"),
  entry("Christian Medical College (CMC), Vellore", "India", "https://www.cmch-vellore.edu"),
  entry("Jawaharlal Institute of Postgraduate Medical Education & Research (JIPMER), Puducherry", "India", "https://jipmer.edu.in"),
  entry("Sanjay Gandhi Postgraduate Institute of Medical Sciences (SGPGIMS), Lucknow", "India", "https://sgpgims.org.in"),
  entry("University of Oxford", "United Kingdom", "https://www.ox.ac.uk"),
  entry("University of Cambridge", "United Kingdom", "https://www.cam.ac.uk"),
  entry("University College London (UCL)", "United Kingdom", "https://www.ucl.ac.uk"),
  // One Argonaut student has listed Imperial as their medical school; that is self-reported only.
  { ...entry("Imperial College London", "United Kingdom", "https://www.imperial.ac.uk"), affiliation: "self_reported" },
  entry("Karolinska Institutet", "Sweden", "https://ki.se"),
  entry("The University of Melbourne", "Australia", "https://www.unimelb.edu.au"),
  entry("The University of Sydney", "Australia", "https://www.sydney.edu.au"),
  entry("Monash University", "Australia", "https://www.monash.edu"),
  entry("The University of New South Wales (UNSW Sydney)", "Australia", "https://www.unsw.edu.au"),
  entry("The University of Queensland", "Australia", "https://www.uq.edu.au"),
  entry("Harvard University", "United States", "https://www.harvard.edu"),
  entry("Stanford University", "United States", "https://www.stanford.edu"),
  entry("Johns Hopkins University", "United States", "https://www.jhu.edu"),
  entry("University of California, San Francisco (UCSF)", "United States", "https://www.ucsf.edu"),
  entry("Yale University", "United States", "https://www.yale.edu"),
];

export function publishable(u: University) {
  return u.affiliation === "verified" && u.logoPermission === "granted" && u.logo != null && u.publication === "approved";
}

export const PUBLISHABLE_UNIVERSITIES = UNIVERSITIES.filter(publishable);
