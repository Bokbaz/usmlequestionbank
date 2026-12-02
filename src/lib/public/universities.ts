// Signup can name a university after Argonaut confirms a current student's affiliation and
// approves publication. Displaying an official logo also requires a file and written permission.

export type PermissionStatus = "not_requested" | "requested" | "granted" | "refused";
export type AffiliationStatus = "unverified" | "self_reported" | "verified";
export type PublicationStatus = "not_approved" | "approved";

export type University = {
  name: string;
  country: string;
  website: string;
  /** Path of the approved logo file, once permission is granted. */
  logo: string | null;
  monochromeLogo: boolean;
  logoPermission: PermissionStatus;
  affiliation: AffiliationStatus;
  publication: PublicationStatus;
};

const approvedEntry = (name: string, country: string, website: string, logo: string, monochromeLogo = false): University => ({
  name,
  country,
  website,
  logo: `/university-logos/${logo}.webp`,
  monochromeLogo,
  logoPermission: "granted",
  affiliation: "verified",
  publication: "approved",
});

export const UNIVERSITIES: University[] = [
  approvedEntry("Yale University", "United States", "https://www.yale.edu", "yale", true),
  approvedEntry("Imperial College London", "United Kingdom", "https://www.imperial.ac.uk", "imperial", true),
  approvedEntry("All India Institute of Medical Sciences (AIIMS), New Delhi", "India", "https://www.aiims.edu", "aiims"),
  approvedEntry("Post Graduate Institute of Medical Education and Research (PGIMER), Chandigarh", "India", "https://pgimer.edu.in", "pgimer"),
  approvedEntry("Christian Medical College (CMC), Vellore", "India", "https://www.cmch-vellore.edu", "cmc", true),
  approvedEntry("Jawaharlal Institute of Postgraduate Medical Education & Research (JIPMER), Puducherry", "India", "https://jipmer.edu.in", "jipmer"),
  approvedEntry("Sanjay Gandhi Postgraduate Institute of Medical Sciences (SGPGIMS), Lucknow", "India", "https://sgpgims.org.in", "sgpgims"),
  approvedEntry("University of Oxford", "United Kingdom", "https://www.ox.ac.uk", "oxford"),
  approvedEntry("University of Cambridge", "United Kingdom", "https://www.cam.ac.uk", "cambridge"),
  approvedEntry("University College London (UCL)", "United Kingdom", "https://www.ucl.ac.uk", "ucl", true),
  approvedEntry("Karolinska Institutet", "Sweden", "https://ki.se", "karolinska"),
  approvedEntry("The University of Melbourne", "Australia", "https://www.unimelb.edu.au", "melbourne"),
  approvedEntry("The University of Sydney", "Australia", "https://www.sydney.edu.au", "sydney"),
  approvedEntry("Monash University", "Australia", "https://www.monash.edu", "monash", true),
  approvedEntry("The University of New South Wales (UNSW Sydney)", "Australia", "https://www.unsw.edu.au", "unsw"),
  approvedEntry("The University of Queensland", "Australia", "https://www.uq.edu.au", "queensland"),
  approvedEntry("Harvard University", "United States", "https://www.harvard.edu", "harvard"),
  approvedEntry("Stanford University", "United States", "https://www.stanford.edu", "stanford", true),
  approvedEntry("Johns Hopkins University", "United States", "https://www.jhu.edu", "jhu", true),
  approvedEntry("University of California, San Francisco (UCSF)", "United States", "https://www.ucsf.edu", "ucsf", true),
];

export function publishable(u: University) {
  return u.affiliation === "verified" && u.publication === "approved";
}

export const PUBLISHABLE_UNIVERSITIES = UNIVERSITIES.filter(publishable);
