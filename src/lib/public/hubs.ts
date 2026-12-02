import { EXAMS, type ExamKey } from "@/lib/exams";
import type { MedicalReview } from "./authors";
import type { HubFilter } from "./content";

// Subject practice pages: one per USMLE subject, built from live bank data. Each groups real bank
// questions by organ system, discipline, outline category or the kind of question asked (the
// lead-in), and lists the topics the bank actually covers.
//
// Publication rule: a hub is indexable only when it is `ready` and the bank has at least
// HUB_MIN_QUESTIONS questions and HUB_MIN_FREE free ones on it (checked live, see hubStatus()).
// Below that the page still renders, marked noindex and left out of the sitemap, footer and
// llms.txt, so thin pages never reach search results.
//
// Official shares are from the USMLE content outline specifications (OFFICIAL_CHECKED in
// lib/exams.ts). Pages that cover a skill rather than an outline line quote the closest physician
// task. Educational copy here is general guidance, not a claim about the bank; facts that change
// (screening ages, first-line drugs) are kept out of it or point at the guideline.

export const HUB_MIN_QUESTIONS = 25;
export const HUB_MIN_FREE = 3;

export type Ref = { label: string; url: string };

const R = {
  statpearls: { label: "StatPearls, NCBI Bookshelf (peer-reviewed review articles)", url: "https://www.ncbi.nlm.nih.gov/books/NBK430685/" },
  nbme: { label: "NBME Item-Writing Guide (how USMLE-style questions are built)", url: "https://www.nbme.org/item-writing-guide" },
  acc: { label: "ACC/AHA clinical practice guidelines", url: "https://www.acc.org/guidelines" },
  gold: { label: "GOLD report (COPD)", url: "https://goldcopd.org/" },
  gina: { label: "GINA report (asthma)", url: "https://ginasthma.org/reports/" },
  kdigo: { label: "KDIGO clinical practice guidelines (kidney disease)", url: "https://kdigo.org/guidelines/" },
  ada: { label: "ADA Standards of Care in Diabetes", url: "https://professional.diabetes.org/standards-of-care" },
  endo: { label: "Endocrine Society clinical practice guidelines", url: "https://www.endocrine.org/clinical-practice-guidelines" },
  ash: { label: "American Society of Hematology guidelines", url: "https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines" },
  pdq: { label: "NCI PDQ cancer information summaries", url: "https://www.cancer.gov/publications/pdq" },
  idsa: { label: "IDSA practice guidelines", url: "https://www.idsociety.org/practice-guideline/practice-guidelines/" },
  sti: { label: "CDC STI treatment guidelines", url: "https://www.cdc.gov/std/treatment-guidelines/default.htm" },
  vaccines: { label: "CDC immunization schedules", url: "https://www.cdc.gov/vaccines/hcp/imz-schedules/index.html" },
  uspstf: { label: "USPSTF A and B recommendations", url: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation-topics/uspstf-a-and-b-recommendations" },
  brightFutures: { label: "AAP Bright Futures guidelines", url: "https://www.aap.org/en/practice-management/bright-futures" },
  acog: { label: "ACOG clinical guidance", url: "https://www.acog.org/clinical" },
  dsm: { label: "American Psychiatric Association: DSM-5-TR", url: "https://www.psychiatry.org/psychiatrists/practice/dsm" },
  amaEthics: { label: "AMA Code of Medical Ethics", url: "https://code-medical-ethics.ama-assn.org/" },
  psnet: { label: "AHRQ Patient Safety Network (PSNet)", url: "https://psnet.ahrq.gov/" },
  whoSafety: { label: "WHO: patient safety", url: "https://www.who.int/health-topics/patient-safety" },
  aad: { label: "American Academy of Dermatology guidelines", url: "https://www.aad.org/member/clinical-quality/guidelines" },
  acr: { label: "American College of Rheumatology guidelines", url: "https://rheumatology.org/clinical-practice-guidelines" },
  aan: { label: "American Academy of Neurology guidelines", url: "https://www.aan.com/practice/guidelines" },
  acg: { label: "American College of Gastroenterology guidelines", url: "https://gi.org/guidelines/" },
  geneReviews: { label: "GeneReviews, NCBI Bookshelf", url: "https://www.ncbi.nlm.nih.gov/books/NBK1116/" },
  omim: { label: "OMIM: Online Mendelian Inheritance in Man", url: "https://www.omim.org/" },
  dailymed: { label: "DailyMed: FDA drug labels (NLM)", url: "https://dailymed.nlm.nih.gov/dailymed/" },
  cebm: { label: "Oxford Centre for Evidence-Based Medicine tools", url: "https://www.cebm.ox.ac.uk/resources/ebm-tools" },
  niaid: { label: "NIAID: primary immune deficiency diseases", url: "https://www.niaid.nih.gov/diseases-conditions/primary-immune-deficiency-diseases-pidds" },
  atls: { label: "American College of Surgeons: ATLS", url: "https://www.facs.org/quality-programs/trauma/education/advanced-trauma-life-support/" },
  acep: { label: "ACEP clinical policies", url: "https://www.acep.org/patient-care/clinical-policies" },
  sepsis: { label: "Surviving Sepsis Campaign guidelines", url: "https://www.sccm.org/survivingsepsiscampaign/guidelines-and-resources" },
  acrAppropriateness: { label: "ACR Appropriateness Criteria (imaging choice)", url: "https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Appropriateness-Criteria" },
} satisfies Record<string, Ref>;

export type Hub = {
  key: string;
  path: string;
  exam: ExamKey;
  /** What the page groups questions by. Question-type pages cover a skill across all systems. */
  kind: "system" | "discipline" | "question-type";
  filter: HubFilter;
  /** Short subject name: "Cardiology". */
  label: string;
  /** Link text in navigation and the footer: "Step 1 cardiology". */
  nav: string;
  /** The subject mid-sentence: "cardiology", "OB/GYN". */
  subject: string;
  title: string;
  h1: string;
  description: string;
  /** The official content outline line (or physician task) and its share of the exam. */
  outline: { line: string; share: string } | null;
  /** The direct answer: what this subject is on the exam, in two or three plain sentences. */
  definition: string;
  /** One sentence after the share, with {n} for the live question count. */
  lead: string;
  /** Important concepts: what this exam tends to ask on the subject. */
  asks: string[];
  strategies: string[];
  mistakes: string[];
  references: Ref[];
  /** Keys of related hubs, in order. */
  related: string[];
  faq?: { q: string; a: string }[];
  /** False keeps the page out of search even if the counts pass: classification not clean enough yet. */
  ready?: boolean;
  /** Set only once Dr Jan has read this page's subject copy. */
  review?: MedicalReview;
};

export const HUBS: Hub[] = [
  // ------------------------------------------------------------------ Step 1: organ systems
  {
    key: "step1-cardiology",
    path: "/usmle-step-1-cardiology-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["cardiovascular"] },
    label: "Cardiology",
    nav: "Step 1 cardiology",
    subject: "cardiology",
    title: "USMLE Step 1 Cardiology Questions",
    h1: "USMLE Step 1 cardiology questions",
    description:
      "USMLE Step 1 cardiology questions with every answer explained: heart failure, cardiomyopathies, valve and aortic disease, cardiac drugs. Free samples.",
    outline: { line: "Cardiovascular System", share: "7–11%" },
    definition:
      "Step 1 cardiology tests why the heart and vessels behave as they do: pressure–volume physiology, how disease changes it, and what drugs do to it. Most questions are a vignette that hands you a finding (a murmur, an ECG change, a biopsy) and asks for the mechanism behind it.",
    lead: "Argonaut has {n} Step 1 cardiovascular questions, each a full clinical vignette mapped to the official content outline.",
    asks: [
      "Physiology you can apply: the cardiac cycle, pressure–volume loops, and how preload, afterload and contractility shift them.",
      "Valve lesions and their murmurs, and what bedside maneuvers do to them.",
      "Ischemic heart disease, and the complications of myocardial infarction by timeline.",
      "Cardiomyopathies, pericardial disease and heart failure, with the drugs that change outcomes.",
      "Congenital heart disease, aortic disease and vasculitis.",
      "Pharmacology: antihypertensive, antianginal, lipid-lowering and antiarrhythmic drugs and their adverse effects.",
    ],
    strategies: [
      "Draw the pressure–volume loop before you read the answer choices. Most hemodynamic questions are a loop that has shifted.",
      "Learn murmurs as a trio: timing, location and what the maneuver does (squatting, Valsalva, handgrip).",
      "Sort MI complications by day: arrhythmia in the first hours, free-wall rupture around days 3–14, aneurysm and Dressler syndrome later.",
      "For every cardiac drug, know one mechanism, one indication and one adverse effect the exam likes.",
    ],
    mistakes: [
      "Confusing hypertrophic cardiomyopathy with aortic stenosis: only one murmur gets louder with Valsalva.",
      "Treating every low ejection fraction as the same disease, instead of asking what caused it.",
      "Forgetting that the left anterior descending artery supplies the anterior septum when localizing an infarct.",
      "Missing drug causes of the finding in the stem, such as a dry cough on an ACE inhibitor.",
    ],
    references: [R.acc, R.statpearls],
    related: ["step1-pathophysiology", "step1-pharmacology", "step1-renal", "step1-respiratory", "step2ck-internal-medicine"],
    faq: [
      {
        q: "Which cardiology topics come up most on Step 1?",
        a: "Pressure–volume loops and the cardiac cycle, murmurs and maneuvers, MI complications, cardiomyopathies and cardiac pharmacology appear again and again because each tests a mechanism you can apply. The topic list on this page shows how many Argonaut questions cover each one.",
      },
    ],
  },
  {
    key: "step1-neurology",
    path: "/usmle-step-1-neurology-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["nervous"] },
    label: "Neurology",
    nav: "Step 1 neurology",
    subject: "neurology",
    title: "USMLE Step 1 Neurology Questions",
    h1: "USMLE Step 1 neurology questions",
    description:
      "USMLE Step 1 neurology questions with every answer explained: stroke, seizures, brain tumors, neuromuscular disease, eye and ear. Free samples.",
    outline: { line: "Behavioral Health & Nervous Systems/Special Senses", share: "10–14%" },
    definition:
      "Step 1 neurology is mostly localization: reading the examination in the stem and working out where the lesion is, then naming the disease, vessel or drug involved. It also covers the eye and ear, and the pharmacology of seizures, headache and movement disorders.",
    lead: "Argonaut has {n} Step 1 nervous system and special senses questions, written as full clinical vignettes.",
    asks: [
      "Localizing a lesion from the examination: spinal cord syndromes, brainstem strokes and cranial nerves.",
      "Stroke and intracranial hemorrhage, by vessel and by imaging.",
      "Seizures, headache and movement disorders, with the drugs that treat them.",
      "Demyelinating disease, neuromuscular junction disorders and hereditary neuropathies.",
      "Brain tumors and neurocutaneous syndromes.",
      "The eye and ear: glaucoma, visual field defects, hearing loss and vertigo.",
    ],
    strategies: [
      "Localize before you diagnose: upper or lower motor neuron, which side, which level.",
      "Learn the brainstem by 'rule of fours' or a similar scheme, so a crossed deficit points to a level straight away.",
      "Pair every vascular territory with its classic deficit (anterior cerebral artery: contralateral leg weakness).",
      "Link each anti-seizure drug to its signature adverse effect.",
    ],
    mistakes: [
      "Calling every facial weakness Bell palsy without checking whether the forehead is spared.",
      "Mixing up the visual field defects from optic chiasm, optic tract and Meyer loop lesions.",
      "Forgetting that myasthenia gravis gets worse with use while Lambert-Eaton improves.",
      "Reading 'tremor' without asking whether it is at rest or with intention.",
    ],
    references: [R.aan, R.statpearls],
    related: ["step1-behavioral-science", "step1-anatomy", "step1-pharmacology", "step1-pathophysiology"],
  },
  {
    key: "step1-gastrointestinal",
    path: "/usmle-step-1-gastrointestinal-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["gastrointestinal"] },
    label: "Gastrointestinal",
    nav: "Step 1 GI",
    subject: "gastrointestinal",
    title: "USMLE Step 1 Gastrointestinal Questions",
    h1: "USMLE Step 1 gastrointestinal questions",
    description:
      "USMLE Step 1 GI questions with every answer explained: esophagus, gastritis, pancreatitis, liver disease, polyposis and GI cancers. Free samples.",
    outline: { line: "Gastrointestinal System", share: "6–10%" },
    definition:
      "Step 1 gastroenterology covers the gut from esophagus to anus plus the liver, biliary tree and pancreas: their physiology, embryology, disease and drugs. Questions often give a biopsy or lab pattern and ask for the mechanism or the next most likely finding.",
    lead: "Argonaut has {n} Step 1 gastrointestinal questions, each with every answer choice explained.",
    asks: [
      "Esophageal and gastric disease, from reflux and motility disorders to gastritis and cancer.",
      "The liver: hepatitis, cirrhosis, portal hypertension and drug-induced injury.",
      "The pancreas and biliary tree: pancreatitis, gallstones and cancer.",
      "Malabsorption, inflammatory bowel disease and diarrheal infections.",
      "Polyposis syndromes and colorectal cancer.",
      "GI embryology and congenital anomalies.",
    ],
    strategies: [
      "Read liver tests as patterns: hepatocellular (ALT and AST) versus cholestatic (alkaline phosphatase and bilirubin).",
      "Learn Crohn disease and ulcerative colitis side by side in a table: depth, distribution, complications.",
      "Tie each GI hormone to its cell, stimulus and action; they reappear in drug and tumor questions.",
      "For embryology, start from the rotation of the midgut and the failure points along it.",
    ],
    mistakes: [
      "Treating conjugated and unconjugated hyperbilirubinemia as one problem.",
      "Forgetting that hepatitis B serology changes with time: the window period has neither HBsAg nor anti-HBs.",
      "Calling any bloody diarrhea infectious without considering ischemic colitis or IBD.",
      "Missing celiac disease as the cause of iron deficiency or osteoporosis in a young patient.",
    ],
    references: [R.acg, R.statpearls],
    related: ["step1-microbiology", "step1-pathology", "step1-biochemistry", "step2ck-internal-medicine"],
  },
  {
    key: "step1-renal",
    path: "/usmle-step-1-renal-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["renal"] },
    label: "Renal",
    nav: "Step 1 renal",
    subject: "renal",
    title: "USMLE Step 1 Renal Questions",
    h1: "USMLE Step 1 renal questions",
    description:
      "USMLE Step 1 renal questions with every answer explained: nephritic and nephrotic syndromes, tubular disorders, anomalies and UTIs. Free samples.",
    outline: { line: "Respiratory & Renal/Urinary Systems", share: "11–15%" },
    definition:
      "Step 1 renal questions test how the nephron handles water, salt and acid, and what goes wrong in glomerular, tubular and structural disease. Expect to work numbers: an arterial blood gas, an anion gap, or a urine finding that points to one segment of the nephron.",
    lead: "That share covers respiratory and renal questions together. Argonaut has {n} Step 1 renal and urinary questions.",
    asks: [
      "Nephron physiology: what each segment reabsorbs, and where each diuretic acts.",
      "Acid-base disorders, including the renal tubular acidoses, worked from the numbers.",
      "Glomerular disease: telling nephritic from nephrotic syndrome, and the biopsy findings for each.",
      "Water and electrolyte disorders, including diabetes insipidus.",
      "Congenital anomalies, cystic disease, stones, obstruction and urinary tract infection.",
      "Renal and bladder tumors.",
    ],
    strategies: [
      "Work every acid-base question in the same order: pH, primary process, compensation, anion gap, delta gap.",
      "Map each diuretic and each tubular disorder onto the same nephron diagram; Bartter and Gitelman mimic loop and thiazide diuretics.",
      "Sort glomerular disease into nephritic and nephrotic first, then by age and biopsy.",
      "Know the casts: red cell casts mean glomerulonephritis; muddy brown casts mean acute tubular necrosis.",
    ],
    mistakes: [
      "Skipping the compensation check, and missing a second acid-base disorder.",
      "Calling hypercalciuria a side effect of thiazides (they lower urinary calcium; loop diuretics raise it).",
      "Assuming nephrotic syndrome always means minimal change disease, whatever the patient's age.",
      "Forgetting post-streptococcal glomerulonephritis follows skin infection too, not only pharyngitis.",
    ],
    references: [R.kdigo, R.statpearls],
    related: ["step1-physiology", "step1-cardiology", "step1-respiratory", "step1-pharmacology"],
  },
  {
    key: "step1-respiratory",
    path: "/usmle-step-1-respiratory-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["respiratory"] },
    label: "Respiratory",
    nav: "Step 1 respiratory",
    subject: "respiratory",
    title: "USMLE Step 1 Respiratory Questions",
    h1: "USMLE Step 1 respiratory questions",
    description:
      "USMLE Step 1 respiratory questions with every answer explained: lung physiology, obstructive and restrictive disease, PE, lung cancer, pneumonia. Free samples.",
    outline: { line: "Respiratory & Renal/Urinary Systems", share: "11–15%" },
    definition:
      "Step 1 respiratory questions test lung mechanics and gas exchange, then the diseases that disturb them. A typical item gives spirometry, a blood gas or an A–a gradient and asks you to name the process or the mechanism behind it.",
    lead: "That share covers respiratory and renal questions together. Argonaut has {n} Step 1 respiratory questions.",
    asks: [
      "Pulmonary physiology: compliance, V/Q matching, the A–a gradient and the oxygen–hemoglobin dissociation curve.",
      "Obstructive versus restrictive disease from pulmonary function tests.",
      "Pulmonary embolism, pulmonary hypertension and the causes of hypoxemia.",
      "Pneumonia and tuberculosis, by organism and by host.",
      "Lung cancer types, their location and their paraneoplastic syndromes.",
      "Respiratory drugs: bronchodilators, inhaled steroids, leukotriene modifiers and their adverse effects.",
    ],
    strategies: [
      "Start hypoxemia questions with the A–a gradient: normal points to hypoventilation or altitude, raised points to V/Q mismatch, shunt or diffusion.",
      "Read FEV1/FVC first: low means obstruction; normal or high with low volumes means restriction.",
      "Know which shifts move the dissociation curve right (more CO2, acid, heat, 2,3-BPG).",
      "Pair each lung cancer with its location and paraneoplastic clue (central small cell and SIADH; squamous and hypercalcemia).",
    ],
    mistakes: [
      "Expecting supplemental oxygen to correct a shunt.",
      "Calling an extrapulmonary restriction (obesity, neuromuscular weakness) interstitial lung disease because the volumes are low.",
      "Forgetting that DLCO falls in emphysema but not in chronic bronchitis.",
      "Mixing up the right and left main bronchus when predicting where aspirated material goes.",
    ],
    references: [R.gold, R.gina, R.statpearls],
    related: ["step1-physiology", "step1-cardiology", "step1-microbiology", "step1-oncology"],
  },
  {
    key: "step1-endocrine",
    path: "/usmle-step-1-endocrine-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["endocrine"] },
    label: "Endocrinology",
    nav: "Step 1 endocrine",
    subject: "endocrine",
    title: "USMLE Step 1 Endocrine Questions",
    h1: "USMLE Step 1 endocrine questions",
    description:
      "USMLE Step 1 endocrine questions with every answer explained: thyroid, adrenal, pituitary, diabetes, calcium and MEN syndromes. Free samples.",
    outline: { line: "Reproductive & Endocrine Systems", share: "12–16%" },
    definition:
      "Step 1 endocrinology is built on feedback loops: a hormone, the gland that makes it, and the signal that turns it off. Questions give you a pattern of high and low hormone levels and ask you to locate the problem, or name the drug that caused it.",
    lead: "That share covers reproductive and endocrine questions together. Argonaut has {n} Step 1 endocrine questions.",
    asks: [
      "Hypothalamic–pituitary axes and how to locate a lesion from hormone levels.",
      "Thyroid disease: hyper- and hypothyroidism, thyroiditis, nodules and cancer.",
      "Adrenal disease: Cushing syndrome, adrenal insufficiency, hyperaldosteronism and pheochromocytoma.",
      "Diabetes mellitus: pathophysiology, acute complications and the drugs that treat it.",
      "Calcium and bone: parathyroid disease, vitamin D and their lab patterns.",
      "Multiple endocrine neoplasia syndromes and congenital adrenal hyperplasia.",
    ],
    strategies: [
      "For any hormone problem, write the axis and mark each level up or down; the lesion is where the pattern breaks.",
      "Use suppression tests to locate Cushing syndrome: low-dose for the diagnosis, high-dose and ACTH for the source.",
      "Learn congenital adrenal hyperplasia by enzyme: what builds up, what is missing, and the blood pressure.",
      "Group diabetes drugs by mechanism and the one adverse effect each is known for.",
    ],
    mistakes: [
      "Reading a high TSH as hyperthyroidism.",
      "Forgetting that exogenous steroids suppress ACTH, so the adrenals atrophy.",
      "Missing primary hyperparathyroidism behind stones, bone pain and constipation.",
      "Mixing up 21- and 11β-hydroxylase deficiency (only 11β causes hypertension).",
    ],
    references: [R.endo, R.ada, R.statpearls],
    related: ["step1-reproductive", "step1-physiology", "step1-pharmacology", "step1-biochemistry"],
  },
  {
    key: "step1-hematology",
    path: "/usmle-step-1-hematology-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["blood-lymph"] },
    label: "Hematology",
    nav: "Step 1 hematology",
    subject: "hematology",
    title: "USMLE Step 1 Hematology Questions",
    h1: "USMLE Step 1 hematology questions",
    description:
      "USMLE Step 1 hematology questions with every answer explained: anemias, coagulation, leukemias, lymphomas and transfusion. Free samples.",
    outline: { line: "Blood & Lymphoreticular/Immune Systems", share: "9–13%" },
    definition:
      "Step 1 hematology covers red cells, white cells, platelets and clotting: how they are made, how they fail and how drugs act on them. Most questions hand you a blood count, a smear or clotting times and ask for the cause.",
    lead: "That share covers blood and immune questions together. Argonaut has {n} Step 1 hematology questions.",
    asks: [
      "Anemia by cell size: microcytic, normocytic and macrocytic, with the tests that separate them.",
      "Hemolysis: intravascular versus extravascular, hereditary versus acquired.",
      "Bleeding and clotting: platelet disorders, factor deficiencies and thrombophilias.",
      "Leukemias, lymphomas and plasma cell disorders, with their cytogenetics.",
      "Anticoagulants and antiplatelet drugs, their monitoring and their reversal.",
      "Transfusion reactions and blood groups.",
    ],
    strategies: [
      "Start every anemia with the MCV, then the reticulocyte count.",
      "Read clotting tests together: PT for the extrinsic path, PTT for the intrinsic path, bleeding time for platelets.",
      "Learn the translocations as a short list; t(9;22), t(15;17), t(14;18) and t(8;14) carry most of the marks.",
      "Pair each anticoagulant with how you monitor it and how you reverse it.",
    ],
    mistakes: [
      "Calling every microcytic anemia iron deficiency without checking ferritin or considering thalassemia.",
      "Confusing TTP with DIC: clotting times are usually normal in TTP.",
      "Forgetting that heparin-induced thrombocytopenia causes clots, not bleeding.",
      "Mixing up the B12 and folate deficiencies: only B12 causes neurological signs and a raised methylmalonic acid.",
    ],
    references: [R.ash, R.statpearls],
    related: ["step1-oncology", "step1-immunology", "step1-pharmacology", "step1-pathology"],
  },
  {
    key: "step1-musculoskeletal",
    path: "/usmle-step-1-musculoskeletal-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["musculoskeletal"] },
    label: "Musculoskeletal",
    nav: "Step 1 musculoskeletal",
    subject: "musculoskeletal",
    title: "USMLE Step 1 Musculoskeletal Questions",
    h1: "USMLE Step 1 musculoskeletal questions",
    description:
      "USMLE Step 1 musculoskeletal questions with every answer explained: arthritis, bone disease, nerve injuries, myopathies and autoimmune disease. Free samples.",
    outline: { line: "Musculoskeletal, Skin & Subcutaneous Tissue", share: "8–12%" },
    definition:
      "Step 1 musculoskeletal questions combine anatomy (which nerve, which muscle), bone and joint pathology, and rheumatology. A typical vignette describes a weakness after an injury, or a joint pattern with lab results, and asks you to name the structure or the disease.",
    lead: "That share covers musculoskeletal and skin questions together. Argonaut has {n} Step 1 musculoskeletal questions.",
    asks: [
      "Upper and lower limb nerve injuries and the deficits they cause.",
      "Arthritis: osteoarthritis, rheumatoid arthritis, gout, pseudogout and the seronegative spondyloarthropathies.",
      "Bone disease: osteoporosis, osteomalacia, Paget disease and bone tumors.",
      "Autoimmune disease: lupus, systemic sclerosis, Sjögren syndrome and inflammatory myopathies.",
      "Muscular dystrophies and other inherited muscle disease.",
      "Drugs for gout, rheumatoid arthritis and osteoporosis.",
    ],
    strategies: [
      "Learn nerve injuries by mechanism: a midshaft humerus fracture and the radial nerve, a surgical neck fracture and the axillary nerve.",
      "Separate arthritis by joint pattern, morning stiffness and crystals before you look at labs.",
      "Pair each autoantibody with its disease and the organ damage that follows.",
      "Read bone labs as a set: calcium, phosphate, alkaline phosphatase and PTH.",
    ],
    mistakes: [
      "Treating acute gout with allopurinol (it lowers urate over time and can trigger a flare when started).",
      "Mixing up negatively and positively birefringent crystals.",
      "Calling every back stiffness mechanical in a young man who improves with exercise.",
      "Forgetting that osteoporosis has normal calcium, phosphate and alkaline phosphatase.",
    ],
    references: [R.acr, R.statpearls],
    related: ["step1-anatomy", "step1-dermatology", "step1-immunology", "step1-pharmacology"],
  },
  {
    key: "step1-reproductive",
    path: "/usmle-step-1-reproductive-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["female-reproductive", "male-reproductive", "pregnancy"] },
    label: "Reproductive",
    nav: "Step 1 reproductive",
    subject: "reproductive",
    title: "USMLE Step 1 Reproductive Questions",
    h1: "USMLE Step 1 reproductive questions",
    description:
      "USMLE Step 1 reproductive questions with every answer explained: menstrual physiology, pregnancy, gonadal and breast disease, sexual development. Free samples.",
    outline: { line: "Reproductive & Endocrine Systems", share: "12–16%" },
    definition:
      "Step 1 reproductive questions cover the female and male reproductive systems, the breast, pregnancy and sexual development. Expect hormone physiology (the menstrual cycle, the placenta), embryology and the pathology of gonadal, uterine, prostate and breast disease.",
    lead: "That share covers reproductive and endocrine questions together. Argonaut has {n} Step 1 reproductive, breast and pregnancy questions.",
    asks: [
      "The menstrual cycle and the hormones of pregnancy and lactation.",
      "Disorders of sexual development and reproductive embryology.",
      "Ovarian, uterine and cervical disease, including tumors and their markers.",
      "Testicular and prostate disease, including germ cell tumors.",
      "Breast disease, benign and malignant.",
      "Pregnancy complications and the drugs that are unsafe in pregnancy.",
    ],
    strategies: [
      "Draw the menstrual cycle with estrogen, progesterone, LH and FSH on one time axis.",
      "Learn ovarian tumors in three groups (surface epithelial, germ cell, sex cord stromal) with one marker for each.",
      "Tie each embryological structure to its male and female remnant.",
      "Know which drugs are teratogenic and the defect each causes.",
    ],
    mistakes: [
      "Mixing up the roles of LH and FSH in the testis (LH acts on Leydig cells, FSH on Sertoli cells).",
      "Forgetting that hCG peaks around 10 weeks, so a very high level suggests a molar pregnancy or multiples.",
      "Missing polycystic ovary syndrome behind irregular periods and acne.",
      "Calling every breast mass in a young woman a fibroadenoma without reading the clues.",
    ],
    references: [R.acog, R.statpearls],
    related: ["step1-endocrine", "step1-genetics", "step1-oncology", "step2ck-obgyn"],
  },
  {
    key: "step1-dermatology",
    path: "/usmle-step-1-dermatology-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["skin"] },
    label: "Dermatology",
    nav: "Step 1 dermatology",
    subject: "dermatology",
    title: "USMLE Step 1 Dermatology Questions",
    h1: "USMLE Step 1 dermatology questions",
    description:
      "USMLE Step 1 dermatology questions with every answer explained: blistering disease, skin cancer, infections, drug eruptions and histology. Free samples.",
    outline: { line: "Musculoskeletal, Skin & Subcutaneous Tissue", share: "8–12%" },
    definition:
      "Step 1 dermatology asks you to recognize a skin lesion from its description and link it to a mechanism: which layer is involved, which antibody or organism causes it, and which systemic disease it signals.",
    lead: "That share covers skin and musculoskeletal questions together. Argonaut has {n} Step 1 dermatology questions.",
    asks: [
      "Skin layers and histology, and where each disease sits in them.",
      "Blistering disease: pemphigus vulgaris versus bullous pemphigoid, and dermatitis herpetiformis.",
      "Skin cancer: basal cell, squamous cell and melanoma, with their risk factors.",
      "Infections of the skin and soft tissue.",
      "Skin signs of systemic disease, such as acanthosis nigricans and erythema nodosum.",
      "Drug eruptions, including Stevens-Johnson syndrome.",
    ],
    strategies: [
      "Describe the lesion in dermatology words first (macule, papule, vesicle, plaque); the description often names the disease.",
      "Learn blistering disease by target: desmosomes in pemphigus, hemidesmosomes in pemphigoid.",
      "Link skin findings to systemic disease: acanthosis nigricans and insulin resistance, dermatitis herpetiformis and celiac disease.",
      "Know the drugs that most often cause severe skin reactions.",
    ],
    mistakes: [
      "Confusing a positive Nikolsky sign (pemphigus) with the tense blisters of pemphigoid.",
      "Calling every pigmented lesion benign without applying the ABCDE features.",
      "Forgetting that squamous cell carcinoma is the common skin cancer after organ transplant.",
      "Missing erythema migrans as the first sign of Lyme disease.",
    ],
    references: [R.aad, R.statpearls],
    related: ["step1-musculoskeletal", "step1-immunology", "step1-microbiology", "step1-oncology"],
  },
  {
    key: "step1-oncology",
    path: "/usmle-step-1-oncology-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", categories: "neoplas" },
    label: "Oncology",
    nav: "Step 1 oncology",
    subject: "oncology",
    title: "USMLE Step 1 Oncology Questions",
    h1: "USMLE Step 1 oncology questions",
    description:
      "USMLE Step 1 oncology questions with every answer explained: tumor biology, oncogenes, paraneoplastic syndromes, tumor markers and chemotherapy. Free samples.",
    outline: null,
    definition:
      "Step 1 has no separate oncology line: neoplasms appear inside every organ system. Questions test tumor biology (oncogenes, tumor suppressors, how cancer spreads), the classic tumors of each organ, and the mechanisms and toxicities of cancer drugs.",
    lead: "Argonaut has {n} Step 1 questions on neoplasms, gathered here from every organ system.",
    asks: [
      "Oncogenes and tumor suppressor genes, and the two-hit hypothesis.",
      "Hallmarks of cancer: invasion, metastasis and angiogenesis.",
      "Paraneoplastic syndromes and the tumors that cause them.",
      "Tumor markers, and what they are (and are not) useful for.",
      "Chemotherapy by mechanism, with each drug's signature toxicity.",
      "Organ-specific tumors: lung, breast, colon, kidney, brain and blood.",
    ],
    strategies: [
      "Learn the classic tumor of each organ by age group: children, young adults and older adults differ.",
      "Group chemotherapy drugs by cell-cycle target, then attach one toxicity to each (cisplatin and nephrotoxicity, doxorubicin and cardiomyopathy).",
      "Treat tumor markers as tools for monitoring, not screening, unless the stem says otherwise.",
      "Link each paraneoplastic syndrome to its hormone and tumor.",
    ],
    mistakes: [
      "Calling p53 an oncogene (it is a tumor suppressor).",
      "Forgetting that metastases are more common than primary tumors in the brain, liver and bone.",
      "Mixing up the toxicities of vincristine (neuropathy) and vinblastine (bone marrow suppression).",
      "Missing a paraneoplastic cause of hypercalcemia or hyponatremia.",
    ],
    references: [R.pdq, R.statpearls],
    related: ["step1-hematology", "step1-pathology", "step1-pharmacology", "step1-genetics"],
  },
  {
    key: "step1-behavioral-science",
    path: "/usmle-step-1-behavioral-science-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["behavioral-health"], disciplines: ["behavioral-science"] },
    label: "Behavioral science",
    nav: "Step 1 behavioral science",
    subject: "behavioral science",
    title: "USMLE Step 1 Behavioral Science Questions",
    h1: "USMLE Step 1 behavioral science questions",
    description:
      "USMLE Step 1 behavioral science questions with every answer explained: psychiatric disorders, psychopharmacology, development, sleep and substance use. Free samples.",
    outline: { line: "Behavioral Sciences (discipline)", share: "10–15%" },
    definition:
      "Step 1 behavioral science covers psychiatry, psychopharmacology, human development, sleep, and the psychology of learning and behavior. Questions usually ask you to name a disorder or defense mechanism from a short history, or the drug and its adverse effect.",
    lead: "Argonaut has {n} Step 1 behavioral health and behavioral science questions.",
    asks: [
      "Psychiatric disorders by DSM criteria: mood, anxiety, psychotic, personality and somatic disorders.",
      "Psychopharmacology: antidepressants, antipsychotics, mood stabilizers and their adverse effects.",
      "Substance intoxication and withdrawal.",
      "Defense mechanisms and learning theory.",
      "Sleep stages and sleep disorders.",
      "Developmental milestones and changes with aging.",
    ],
    strategies: [
      "Learn time criteria exactly: they often separate two disorders (brief psychotic disorder versus schizophreniform disorder).",
      "Group antipsychotics into typical and atypical, then attach the adverse effects of each.",
      "For substance questions, work out whether the patient is intoxicated or withdrawing before naming the drug.",
      "Know which defense mechanisms are mature and which are not.",
    ],
    mistakes: [
      "Confusing schizoid, schizotypal and schizophrenia.",
      "Calling serotonin syndrome neuroleptic malignant syndrome (clonus and fast onset point to serotonin).",
      "Forgetting that lithium has a narrow therapeutic window and interacts with thiazides and NSAIDs.",
      "Mixing up displacement and projection.",
    ],
    references: [R.dsm, R.statpearls],
    related: ["step1-neurology", "step1-ethics", "step1-pharmacology", "step2ck-psychiatry"],
  },
  {
    key: "step1-ethics",
    path: "/usmle-step-1-ethics-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["social-sciences"] },
    label: "Medical ethics",
    nav: "Step 1 ethics",
    subject: "medical ethics",
    title: "USMLE Step 1 Ethics Questions: Ethics and Communication",
    h1: "USMLE Step 1 medical ethics questions",
    description:
      "USMLE Step 1 ethics and communication questions with every answer explained: consent, capacity, confidentiality, disclosure and patient safety. Free samples.",
    outline: { line: "Social Sciences: Communication and Interpersonal Skills", share: "6–9%" },
    definition:
      "Step 1 ethics questions put you in a conversation with a patient, family member or colleague and ask what to say or do next. They test informed consent, decision-making capacity, confidentiality, disclosure of errors and professional behavior.",
    lead: "Argonaut has {n} Step 1 social science questions on ethics, communication and patient safety.",
    asks: [
      "Informed consent, including its exceptions.",
      "Decision-making capacity, surrogates and advance directives.",
      "Confidentiality and when it can be broken.",
      "Disclosing medical errors and breaking bad news.",
      "Minors, reproductive decisions and parental consent.",
      "Gifts, conflicts of interest and impaired colleagues.",
    ],
    strategies: [
      "Choose the answer that keeps talking with the patient: open questions and exploring concerns usually beat a direct order.",
      "Respect autonomy when the patient has capacity, even when you disagree with the choice.",
      "Avoid answers that hand the problem to someone else (an ethics committee, a lawyer) when you can address it yourself.",
      "Read for capacity first: a decision is only the patient's to make if they understand, appreciate, reason and choose.",
    ],
    mistakes: [
      "Picking the paternalistic answer because it seems safest for the patient.",
      "Breaking confidentiality to tell a relative without the patient's permission.",
      "Assuming a family member can consent for a patient who still has capacity.",
      "Avoiding disclosure of an error because no harm resulted.",
    ],
    references: [R.amaEthics, R.psnet],
    related: ["step1-behavioral-science", "step1-biostatistics", "step2ck-ethics", "step2ck-patient-safety"],
  },
  // ------------------------------------------------------------------ Step 1: disciplines
  {
    key: "step1-anatomy",
    path: "/usmle-step-1-anatomy-questions",
    exam: "step1",
    kind: "discipline",
    filter: { exam: "step1", disciplines: ["anatomy"] },
    label: "Anatomy",
    nav: "Step 1 anatomy",
    subject: "anatomy",
    title: "USMLE Step 1 Anatomy Questions: Gross Anatomy and Embryology",
    h1: "USMLE Step 1 anatomy questions",
    description:
      "USMLE Step 1 anatomy and embryology questions with every answer explained: nerve injuries, vascular supply, hernias and developmental anomalies. Free samples.",
    outline: { line: "Gross Anatomy & Embryology", share: "10–20%" },
    definition:
      "Step 1 anatomy is clinical anatomy: a stab wound, a fracture or a surgical complication, and the structure that was damaged. Embryology appears as the developmental error behind a congenital anomaly.",
    lead: "Argonaut has {n} Step 1 gross anatomy and embryology questions.",
    asks: [
      "Peripheral nerve injuries in the arm, hand and leg, and the deficits they cause.",
      "Arterial supply and venous drainage, including collateral circulation.",
      "Inguinal and femoral hernias, and the anatomy of the abdominal wall.",
      "Embryology: pharyngeal arches, heart development, gut rotation and neural tube defects.",
      "Neuroanatomy: brainstem, cranial nerves and spinal cord tracts.",
      "Imaging anatomy on chest and abdominal images.",
    ],
    strategies: [
      "Learn anatomy through injuries: each fracture or wound is a question about the structure that runs next to it.",
      "For the brachial plexus, memorize the roots of each terminal nerve and test yourself with deficit-first questions.",
      "Learn embryology as a timeline and ask what goes wrong if each step fails.",
      "Use blood supply to predict ischemia: the watershed areas are where infarcts appear.",
    ],
    mistakes: [
      "Mixing up direct and indirect inguinal hernias relative to the inferior epigastric vessels.",
      "Forgetting that the recurrent laryngeal nerve can be injured in thyroid surgery.",
      "Confusing an ulnar nerve claw with the median nerve 'hand of benediction'.",
      "Placing the pharyngeal arch derivatives in the wrong arch.",
    ],
    references: [R.statpearls, R.nbme],
    related: ["step1-neurology", "step1-musculoskeletal", "step1-physiology", "step1-reproductive"],
  },
  {
    key: "step1-physiology",
    path: "/usmle-step-1-physiology-questions",
    exam: "step1",
    kind: "discipline",
    filter: { exam: "step1", disciplines: ["physiology"] },
    label: "Physiology",
    nav: "Step 1 physiology",
    subject: "physiology",
    title: "USMLE Step 1 Physiology Questions",
    h1: "USMLE Step 1 physiology questions",
    description:
      "USMLE Step 1 physiology questions with every answer explained: cardiac, renal, respiratory, endocrine and GI physiology, worked from the numbers. Free samples.",
    outline: { line: "Physiology", share: "30–40%" },
    definition:
      "Physiology is the second-largest discipline on Step 1. Questions give you a change (a drug, a disease, altitude, exercise) and ask what happens next to a pressure, a flow, a hormone or a lab value.",
    lead: "Argonaut has {n} Step 1 physiology questions across every organ system.",
    asks: [
      "Cardiovascular physiology: cardiac output, pressure–volume loops and autoregulation.",
      "Renal physiology: filtration, clearance, transport along the nephron and acid-base.",
      "Respiratory physiology: compliance, ventilation–perfusion and oxygen transport.",
      "Endocrine physiology: feedback loops and hormone actions.",
      "GI physiology: secretion, digestion and absorption.",
      "Cell physiology: membrane potentials and muscle contraction.",
    ],
    strategies: [
      "Predict the answer before you read the choices: decide which way each variable moves.",
      "Use simple equations you can reason with (Fick, clearance, the alveolar gas equation) rather than memorized results.",
      "Draw graphs from memory: pressure–volume loops, oxygen dissociation curves, Starling curves.",
      "Connect each physiology fact to a disease that breaks it; the exam usually asks both ways.",
    ],
    mistakes: [
      "Changing two variables at once when the question isolates one.",
      "Forgetting compensation: the body responds to most changes, and the question may ask about the response.",
      "Mixing up venous return curves and cardiac function curves.",
      "Reading a clearance question without checking the units.",
    ],
    references: [R.statpearls, R.nbme],
    related: ["step1-pathophysiology", "step1-cardiology", "step1-renal", "step1-respiratory", "step1-endocrine"],
  },
  {
    key: "step1-pathology",
    path: "/usmle-step-1-pathology-questions",
    exam: "step1",
    kind: "discipline",
    filter: { exam: "step1", disciplines: ["pathology"] },
    label: "Pathology",
    nav: "Step 1 pathology",
    subject: "pathology",
    title: "USMLE Step 1 Pathology Questions",
    h1: "USMLE Step 1 pathology questions",
    description:
      "USMLE Step 1 pathology questions with every answer explained: cell injury, inflammation, neoplasia and the diseases of every organ system. Free samples.",
    outline: { line: "Pathology", share: "45–55%" },
    definition:
      "Pathology is the largest discipline on Step 1: roughly half of all questions. It covers general principles (cell injury, inflammation, healing, neoplasia) and the diseases of each organ system, often shown through a biopsy or autopsy finding.",
    lead: "Argonaut has {n} Step 1 pathology questions across every organ system.",
    asks: [
      "Cell injury and death: reversible versus irreversible injury, necrosis versus apoptosis.",
      "Acute and chronic inflammation, and tissue repair.",
      "Neoplasia: dysplasia, invasion, metastasis and grading.",
      "Hemodynamic disorders: edema, thrombosis, embolism and infarction.",
      "Systemic pathology: the classic diseases of each organ and their microscopic findings.",
      "Genetic and pediatric disease.",
    ],
    strategies: [
      "Learn each disease by its microscopic picture plus one clinical clue; questions often show you one and ask for the other.",
      "Group necrosis by type and organ: coagulative in the heart, liquefactive in the brain, caseous in tuberculosis.",
      "Work from the gross finding (a cut surface, a color) to the microscopic one and back.",
      "Keep a list of the eponymous bodies and inclusions (Mallory, Lewy, Negri) with their diseases.",
    ],
    mistakes: [
      "Calling apoptosis necrosis because the cells are dead (apoptosis has no inflammation).",
      "Forgetting that dystrophic calcification occurs with normal serum calcium.",
      "Confusing metaplasia with dysplasia.",
      "Missing the organ when a question shows only a microscopic description.",
    ],
    references: [R.statpearls, R.pdq],
    related: ["step1-pathophysiology", "step1-oncology", "step1-physiology", "step1-hematology"],
  },
  {
    key: "step1-pathophysiology",
    path: "/usmle-step-1-pathophysiology-questions",
    exam: "step1",
    kind: "question-type",
    filter: { exam: "step1", leadIn: "mechanism|mediat|pathogenesis|underl|responsible for|caused by|due to|most likely cause" },
    label: "Pathophysiology",
    nav: "Step 1 pathophysiology",
    subject: "pathophysiology",
    title: "USMLE Step 1 Pathophysiology Questions: Mechanism of Disease",
    h1: "USMLE Step 1 pathophysiology questions",
    description:
      "USMLE Step 1 mechanism questions with every answer explained: why each finding appears, what causes it and how drugs fix it. Free samples.",
    outline: { line: "Medical Knowledge: Applying Foundational Science Concepts", share: "60–70%" },
    definition:
      "Pathophysiology questions ask why: the mechanism behind a sign, a lab result or a drug effect. On Step 1, 60–70% of items test applied foundational science, so this is the core skill the exam measures. This page gathers the questions whose lead-in asks for a mechanism, cause or mediator.",
    lead: "Argonaut has {n} Step 1 questions that ask for the mechanism or cause, from every organ system.",
    asks: [
      "The mechanism behind a classic sign: why edema, why a murmur, why a rash.",
      "The mediator of a process: which cytokine, enzyme, hormone or cell is responsible.",
      "The cause of a lab abnormality, such as a high anion gap or a low sodium.",
      "How a drug produces its therapeutic effect and its adverse effect.",
      "How a genetic mutation leads to the clinical picture.",
      "How compensation changes the picture over time.",
    ],
    strategies: [
      "Name the diagnosis first, then ask which step in its mechanism the lead-in points to.",
      "Watch for choices that are true but describe a different step in the same pathway.",
      "Write the chain out: cause, mechanism, finding. The answer is usually the missing link.",
      "Review explanations for the mechanism of each wrong choice too; they become future right answers.",
    ],
    mistakes: [
      "Choosing the diagnosis when the lead-in asks for the mechanism.",
      "Choosing a downstream effect when the question asks for the initiating cause.",
      "Stopping at 'inflammation' when the question wants the specific mediator.",
      "Ignoring time course: early and late mechanisms differ in shock, MI and acid-base disorders.",
    ],
    references: [R.statpearls, R.nbme],
    related: ["step1-pathology", "step1-physiology", "step1-pharmacology", "step1-biochemistry"],
  },
  {
    key: "step1-pharmacology",
    path: "/usmle-step-1-pharmacology-questions",
    exam: "step1",
    kind: "discipline",
    filter: {
      exam: "step1",
      disciplines: ["pharmacology"],
      categories: "adverse effects of drugs",
      leadIn: "\\bdrugs?\\b|medication|pharmacother|mechanism of action|adverse effect|side effect",
    },
    label: "Pharmacology",
    nav: "Step 1 pharmacology",
    subject: "pharmacology",
    title: "USMLE Step 1 Pharmacology Questions",
    h1: "USMLE Step 1 pharmacology questions",
    description:
      "USMLE Step 1 pharmacology questions with every answer explained: mechanisms of action, adverse effects, interactions and pharmacokinetics. Free samples.",
    outline: { line: "Pharmacology", share: "10–20%" },
    definition:
      "Step 1 pharmacology tests how drugs work and how they cause harm: mechanism of action, adverse effects, interactions and pharmacokinetics. Drug questions sit inside every organ system, usually as a patient who starts a drug and develops a new problem.",
    lead: "Argonaut has {n} Step 1 questions on drugs, their mechanisms and their adverse effects.",
    asks: [
      "Pharmacokinetics: absorption, distribution, half-life, clearance and dosing.",
      "Autonomic drugs and their effects on heart rate, blood pressure and pupils.",
      "Antimicrobials: mechanisms, spectrum, resistance and toxicity.",
      "Cardiovascular, renal and endocrine drugs.",
      "Drug interactions through cytochrome P450 induction and inhibition.",
      "Toxicology and antidotes.",
    ],
    strategies: [
      "Learn drugs by class: one mechanism and a short list of adverse effects covers most of the class.",
      "Keep a single list of P450 inducers and inhibitors; interaction questions draw on the same few drugs.",
      "For autonomic questions, track receptors (α1, β1, β2, M) and predict the vital signs.",
      "Pair every toxicity with its antidote.",
    ],
    mistakes: [
      "Confusing zero-order and first-order elimination.",
      "Forgetting that an inducer lowers the level of the other drug, and an inhibitor raises it.",
      "Mixing up the aminoglycoside toxicities (nephrotoxicity, ototoxicity) with vancomycin's.",
      "Missing a drug as the cause of a new symptom in the stem.",
    ],
    references: [R.dailymed, R.statpearls],
    related: ["step1-microbiology", "step1-cardiology", "step1-pathophysiology", "step1-behavioral-science"],
  },
  {
    key: "step1-microbiology",
    path: "/usmle-step-1-microbiology-questions",
    exam: "step1",
    kind: "discipline",
    filter: { exam: "step1", disciplines: ["microbiology"], categories: "infect" },
    label: "Microbiology",
    nav: "Step 1 microbiology",
    subject: "microbiology",
    title: "USMLE Step 1 Microbiology Questions: Infectious Disease",
    h1: "USMLE Step 1 microbiology and infectious disease questions",
    description:
      "USMLE Step 1 microbiology and infectious disease questions with every answer explained: bacteria, viruses, fungi, parasites and antimicrobials. Free samples.",
    outline: { line: "Microbiology", share: "10–20%" },
    definition:
      "Step 1 microbiology asks you to identify an organism from a clinical picture and a lab clue (a Gram stain, a culture, a virulence factor), then name its mechanism of disease or the drug that treats it. Infectious disease questions from every organ system are gathered here too.",
    lead: "Argonaut has {n} Step 1 microbiology and infectious disease questions.",
    asks: [
      "Bacteria by Gram stain and shape, with their virulence factors and toxins.",
      "Viruses: structure, replication and the diseases they cause.",
      "Fungi and parasites, including opportunistic infections in immunodeficiency.",
      "Infections by site: meningitis, pneumonia, urinary tract infection and diarrhea.",
      "Hepatitis viruses and HIV, with their serology.",
      "Antimicrobial mechanisms and resistance.",
    ],
    strategies: [
      "Build a decision tree from the lab clue: Gram stain, shape, oxygen use, then special tests.",
      "Learn toxins by mechanism: ADP-ribosylation, superantigens and neurotoxins appear repeatedly.",
      "Link opportunistic infections to the CD4 count at which they appear.",
      "Attach each antibiotic class to the bacterial structure it targets.",
    ],
    mistakes: [
      "Mixing up the pertussis and cholera toxins (both raise cAMP, by different G proteins).",
      "Forgetting that Listeria causes meningitis in newborns, older adults and the immunocompromised.",
      "Confusing the serologic markers of acute and chronic hepatitis B.",
      "Treating a viral illness with antibiotics in a management-style answer.",
    ],
    references: [R.idsa, R.statpearls],
    related: ["step1-immunology", "step1-pharmacology", "step2ck-infectious-disease", "step1-respiratory"],
    faq: [
      {
        q: "Is infectious disease part of Step 1 microbiology?",
        a: "Yes. Step 1 tests infectious disease through microbiology: the organism, how it causes disease and how drugs kill it. That is why this page combines microbiology questions with infectious disease questions from every organ system. Clinical management of infections is a Step 2 CK topic.",
      },
    ],
  },
  {
    key: "step1-immunology",
    path: "/usmle-step-1-immunology-questions",
    exam: "step1",
    kind: "discipline",
    filter: { exam: "step1", disciplines: ["immunology"], systems: ["immune"] },
    label: "Immunology",
    nav: "Step 1 immunology",
    subject: "immunology",
    title: "USMLE Step 1 Immunology Questions",
    h1: "USMLE Step 1 immunology questions",
    description:
      "USMLE Step 1 immunology questions with every answer explained: immunodeficiencies, hypersensitivity, transplant rejection and immunosuppressants. Free samples.",
    outline: { line: "Immunology", share: "5–15%" },
    definition:
      "Step 1 immunology covers how the immune system recognizes and removes threats, and what happens when it fails or overreacts. Expect immunodeficiencies in children with recurrent infections, hypersensitivity reactions, transplant rejection and the drugs that suppress immunity.",
    lead: "Argonaut has {n} Step 1 immunology and immune system questions.",
    asks: [
      "Innate and adaptive immunity: cells, cytokines and antibodies.",
      "Primary immunodeficiencies and the infections that reveal them.",
      "Hypersensitivity types I to IV, with an example of each.",
      "Transplant rejection by timing and mechanism.",
      "Autoantibodies and autoimmune disease.",
      "Immunosuppressants and biologic drugs.",
    ],
    strategies: [
      "Sort immunodeficiencies by the cell that fails (B cell, T cell, phagocyte, complement) and match the infection pattern.",
      "Learn one classic disease for each hypersensitivity type.",
      "Split transplant rejection into hyperacute, acute and chronic, with the mechanism of each.",
      "Know the target of each biologic drug (TNF-α, CD20, IL-17) and its key risk.",
    ],
    mistakes: [
      "Mixing up Bruton agammaglobulinemia (no B cells) with common variable immunodeficiency (B cells present).",
      "Forgetting that terminal complement deficiency predisposes to Neisseria infection.",
      "Calling contact dermatitis type I hypersensitivity (it is type IV).",
      "Missing latent tuberculosis screening before starting a TNF-α inhibitor.",
    ],
    references: [R.niaid, R.statpearls],
    related: ["step1-microbiology", "step1-hematology", "step1-musculoskeletal", "step1-pharmacology"],
  },
  {
    key: "step1-biochemistry",
    path: "/usmle-step-1-biochemistry-questions",
    exam: "step1",
    kind: "discipline",
    filter: { exam: "step1", disciplines: ["biochemistry"], systems: ["general-principles"] },
    label: "Biochemistry",
    nav: "Step 1 biochemistry",
    subject: "biochemistry",
    title: "USMLE Step 1 Biochemistry Questions",
    h1: "USMLE Step 1 biochemistry questions",
    description:
      "USMLE Step 1 biochemistry questions with every answer explained: metabolism, enzyme deficiencies, vitamins, lysosomal storage disease and cell biology. Free samples.",
    outline: { line: "Biochemistry", share: "5–15%" },
    definition:
      "Step 1 biochemistry is metabolism made clinical: a child with an enzyme deficiency, a patient with a vitamin deficiency, a drug that blocks a pathway. You need the pathways well enough to predict what builds up and what runs out when one step fails.",
    lead: "Argonaut has {n} Step 1 biochemistry and general principles questions.",
    asks: [
      "Glycolysis, gluconeogenesis, glycogen storage and the fed and fasting states.",
      "Lipid and amino acid metabolism, and urea cycle disorders.",
      "Vitamins and their deficiency syndromes.",
      "Lysosomal storage diseases and their inheritance.",
      "DNA replication, repair and protein synthesis.",
      "Laboratory techniques such as PCR and blotting.",
    ],
    strategies: [
      "Learn each pathway's rate-limiting enzyme and what regulates it.",
      "For enzyme deficiencies, ask two questions: what accumulates upstream, and what is missing downstream?",
      "Group vitamins by what they do (cofactors in which reaction) rather than by number.",
      "Tie each storage disease to its enzyme, substrate and one physical finding.",
    ],
    mistakes: [
      "Forgetting that the fasting state switches the liver to gluconeogenesis and ketone production.",
      "Mixing up Tay-Sachs and Niemann-Pick (both have a cherry-red spot; only Niemann-Pick has a big liver and spleen).",
      "Confusing the thiamine-dependent enzymes.",
      "Missing B12 deficiency as the cause of neurological symptoms.",
    ],
    references: [R.statpearls, R.omim],
    related: ["step1-genetics", "step1-physiology", "step1-pathophysiology", "step1-endocrine"],
  },
  {
    key: "step1-genetics",
    path: "/usmle-step-1-genetics-questions",
    exam: "step1",
    kind: "discipline",
    filter: { exam: "step1", disciplines: ["genetics"], categories: "genetic" },
    label: "Genetics",
    nav: "Step 1 genetics",
    subject: "genetics",
    title: "USMLE Step 1 Genetics Questions",
    h1: "USMLE Step 1 genetics questions",
    description:
      "USMLE Step 1 genetics questions with every answer explained: inheritance patterns, pedigrees, trisomies, trinucleotide repeats and imprinting. Free samples.",
    outline: { line: "Genetics", share: "5–10%" },
    definition:
      "Step 1 genetics tests inheritance (reading a pedigree, working a risk), chromosomal disorders and the molecular causes of inherited disease. Many questions combine a syndrome's physical findings with its genetic mechanism.",
    lead: "Argonaut has {n} Step 1 genetics questions.",
    asks: [
      "Inheritance patterns from a pedigree, and recurrence risk.",
      "Hardy-Weinberg calculations.",
      "Trisomies and sex chromosome disorders.",
      "Trinucleotide repeat disorders and anticipation.",
      "Imprinting, mosaicism and mitochondrial inheritance.",
      "Microdeletion syndromes.",
    ],
    strategies: [
      "In a pedigree, check first whether affected people appear in every generation and whether men and women are affected equally.",
      "For Hardy-Weinberg, write p² + 2pq + q² = 1 and solve for q from the disease frequency.",
      "Learn trinucleotide repeat disorders with their repeat and inheritance pattern.",
      "Link microdeletions to their chromosome and one clinical sign.",
    ],
    mistakes: [
      "Forgetting that X-linked recessive disease is never passed from father to son.",
      "Using q instead of 2pq for the carrier frequency.",
      "Confusing Prader-Willi and Angelman syndromes (which parent's copy is missing).",
      "Calling mitochondrial inheritance X-linked because only mothers transmit it.",
    ],
    references: [R.geneReviews, R.omim],
    related: ["step1-biochemistry", "step1-reproductive", "step1-oncology", "step1-pathology"],
  },
  {
    key: "step1-biostatistics",
    path: "/usmle-step-1-biostatistics-questions",
    exam: "step1",
    kind: "system",
    filter: { exam: "step1", systems: ["biostatistics"] },
    label: "Biostatistics",
    nav: "Step 1 biostatistics",
    subject: "biostatistics",
    title: "USMLE Step 1 Biostatistics & Epidemiology Questions",
    h1: "USMLE Step 1 biostatistics and epidemiology questions",
    description:
      "USMLE Step 1 biostatistics and epidemiology questions with worked explanations: study design, sensitivity and specificity, bias and measures of risk. Free samples.",
    outline: { line: "Biostatistics & Epidemiology/Population Health", share: "4–6%" },
    definition:
      "Biostatistics and epidemiology questions test whether you can read medical evidence: build a 2×2 table, pick the right study design, spot bias and calculate risk. They are some of the most learnable points on Step 1 because the same formulas recur.",
    lead: "These are some of the most learnable points on the exam. Argonaut has {n} Step 1 biostatistics and epidemiology questions.",
    asks: [
      "Test characteristics: sensitivity, specificity, predictive values and likelihood ratios, often from a 2×2 table you build yourself.",
      "Study designs, and what each one can and can't show.",
      "Bias and confounding: naming the type from a short description.",
      "Measures of risk: relative risk, odds ratio, attributable risk, number needed to treat and to harm.",
      "Hypothesis testing: p-values, confidence intervals, power and error types.",
      "Reading a study abstract or figure and drawing the right conclusion.",
    ],
    strategies: [
      "Draw the 2×2 table every time, with disease in columns and test result in rows.",
      "Know which values change with prevalence (predictive values) and which don't (sensitivity, specificity).",
      "Name the study design before calculating: cohort studies give relative risk, case-control studies give odds ratios.",
      "Read confidence intervals for 1 (ratios) or 0 (differences): crossing it means not significant.",
    ],
    mistakes: [
      "Calculating relative risk from a case-control study.",
      "Mixing up incidence and prevalence.",
      "Calling lead-time bias a real survival benefit from screening.",
      "Swapping type I and type II errors.",
    ],
    references: [R.cebm, R.statpearls],
    related: ["step1-ethics", "step1-pathophysiology", "step2ck-preventive-medicine", "step2ck-screening"],
    faq: [
      {
        q: "Is epidemiology tested separately from biostatistics on Step 1?",
        a: "No. The official outline lists them together as Biostatistics & Epidemiology/Population Health, at 4–6% of the exam, so this page covers both: study design, bias and measures of risk alongside test characteristics and hypothesis testing.",
      },
    ],
  },
  // ------------------------------------------------------------------ Step 2 CK: clinical sciences
  {
    key: "step2ck-internal-medicine",
    path: "/usmle-step-2-ck-internal-medicine-questions",
    exam: "step2ck",
    kind: "discipline",
    filter: {
      exam: "step2ck",
      systems: ["cardiovascular", "respiratory", "gastrointestinal", "renal", "endocrine", "blood-lymph", "immune", "multisystem"],
    },
    label: "Internal medicine",
    nav: "Step 2 CK internal medicine",
    subject: "internal medicine",
    title: "USMLE Step 2 CK Internal Medicine Questions",
    h1: "USMLE Step 2 CK internal medicine questions",
    description:
      "Step 2 CK internal medicine questions on the next step in diagnosis and management, across cardiology, pulmonology, GI, renal and more. Free samples.",
    outline: { line: "Medicine (clinical science)", share: "55–65%" },
    definition:
      "Internal medicine is the largest clinical science on Step 2 CK, at more than half the exam. Questions present an adult patient and ask for the most likely diagnosis, the next test, or the next step in management across every organ system.",
    lead: "Medicine is the largest clinical science on Step 2 CK. Argonaut groups {n} Step 2 CK questions from the core internal medicine systems here.",
    asks: [
      "The next best step: which test to order, and in what order.",
      "Management: first-line treatment, when to escalate, and when to stop.",
      "Pharmacotherapy choices and the adverse effects that change them.",
      "Reading labs, ECG findings and imaging descriptions in context.",
      "Prevention: screening, vaccination and risk-factor control.",
      "Prognosis, and the complications you need to anticipate.",
    ],
    strategies: [
      "Decide first whether the patient is stable; unstable patients get treatment before tests.",
      "Learn the diagnostic ladder for common problems: best initial test, then most accurate test.",
      "Know first-line treatments cold, then the reason to deviate (allergy, pregnancy, kidney function).",
      "Read the vital signs and the last line of the stem before the history.",
    ],
    mistakes: [
      "Choosing the most accurate test when the question asks for the best initial one.",
      "Ordering imaging for a stable patient who needs a history detail or a cheap test first.",
      "Missing contraindications buried in the medication list.",
      "Treating a lab number instead of the patient in front of you.",
    ],
    references: [R.acc, R.kdigo, R.idsa],
    related: ["step2ck-next-best-step", "step2ck-management", "step2ck-diagnostic-tests", "step2ck-infectious-disease"],
  },
  {
    key: "step2ck-pediatrics",
    path: "/usmle-step-2-ck-pediatrics-questions",
    exam: "step2ck",
    kind: "discipline",
    filter: { exam: "step2ck", disciplines: ["pediatrics"], categories: "newborn" },
    label: "Pediatrics",
    nav: "Step 2 CK pediatrics",
    subject: "pediatrics",
    title: "USMLE Step 2 CK Pediatrics Questions",
    h1: "USMLE Step 2 CK pediatrics questions",
    description:
      "Step 2 CK pediatrics questions with every answer explained: newborn care, development, infections, congenital disease and pediatric emergencies. Free samples.",
    outline: { line: "Pediatrics (clinical science)", share: "17–27%" },
    definition:
      "Pediatrics is the second-largest clinical science on Step 2 CK. Questions cover newborns through adolescents: normal growth and development, well-child care, congenital and genetic disease, infections and pediatric emergencies, with management that differs from adults.",
    lead: "Argonaut has {n} Step 2 CK questions tagged to pediatrics and newborn care.",
    asks: [
      "Newborn care: jaundice, respiratory distress, screening and feeding.",
      "Developmental milestones and when to worry.",
      "Common infections by age, including fever without a source.",
      "Congenital heart disease and genetic syndromes.",
      "Child abuse: recognizing it and what to do next.",
      "Vaccination schedules and catch-up.",
    ],
    strategies: [
      "Note the age to the month: the differential and the normal values change fast.",
      "Learn milestones in a few anchor ages and check which domain is delayed.",
      "For a sick infant, decide on sepsis workup before anything else.",
      "When the injuries don't match the story, report suspected abuse.",
    ],
    mistakes: [
      "Using adult normal ranges for heart rate, breathing rate or blood pressure.",
      "Missing pyloric stenosis behind projectile vomiting in a young infant.",
      "Calling every newborn jaundice physiologic without checking the timing and bilirubin type.",
      "Delaying vaccination for a mild illness.",
    ],
    references: [R.brightFutures, R.vaccines, R.statpearls],
    related: ["step2ck-preventive-medicine", "step2ck-infectious-disease", "step2ck-obgyn", "step2ck-internal-medicine"],
    faq: [
      {
        q: "How much pediatrics is on Step 2 CK?",
        a: "The official outline puts pediatrics at 17–27% of Step 2 CK, second only to internal medicine. Items can count toward more than one clinical science, so the shares add up to more than 100%.",
      },
    ],
  },
  {
    key: "step2ck-obgyn",
    path: "/usmle-step-2-ck-obgyn-questions",
    exam: "step2ck",
    kind: "discipline",
    filter: { exam: "step2ck", systems: ["pregnancy", "female-reproductive"], disciplines: ["obgyn"] },
    label: "OB/GYN",
    nav: "Step 2 CK OB/GYN",
    subject: "OB/GYN",
    title: "USMLE Step 2 CK OB/GYN Questions",
    h1: "USMLE Step 2 CK OB/GYN questions",
    description:
      "Step 2 CK OB/GYN questions with every answer explained: prenatal care, pregnancy complications, labor, postpartum and gynecologic cancers. Free samples.",
    outline: { line: "Obstetrics & Gynecology (clinical science)", share: "10–20%" },
    definition:
      "Step 2 CK OB/GYN covers pregnancy from prenatal care to the postpartum period, plus gynecology: bleeding, contraception, infertility, menopause and cancer screening. Many questions ask for the next step when a pregnant patient develops a complication.",
    lead: "Argonaut has {n} Step 2 CK obstetrics, gynecology and breast questions.",
    asks: [
      "Prenatal care: what to screen for, and when in pregnancy.",
      "Complications of pregnancy: hypertensive disorders, diabetes, bleeding and preterm labor.",
      "Labor and delivery decisions, and postpartum problems such as hemorrhage and mastitis.",
      "Contraception, menopause and abnormal uterine bleeding.",
      "Cervical and breast cancer screening, and gynecologic and breast cancers.",
      "The infertility workup.",
    ],
    strategies: [
      "Note the gestational age first; it changes the diagnosis and the management.",
      "In any woman of reproductive age with abdominal pain or bleeding, check pregnancy first.",
      "Sort third-trimester bleeding into painless (placenta previa) and painful (abruption) before examining.",
      "Know the drugs that are safe and unsafe in pregnancy for common conditions.",
    ],
    mistakes: [
      "Doing a digital cervical exam before ruling out placenta previa.",
      "Missing preeclampsia when blood pressure rises after 20 weeks with headache or abnormal labs.",
      "Using an ACE inhibitor in pregnancy.",
      "Forgetting Rh immune globulin for an Rh-negative mother when it is indicated.",
    ],
    references: [R.acog, R.uspstf],
    related: ["step2ck-pediatrics", "step2ck-preventive-medicine", "step1-reproductive", "step2ck-internal-medicine"],
  },
  {
    key: "step2ck-psychiatry",
    path: "/usmle-step-2-ck-psychiatry-questions",
    exam: "step2ck",
    kind: "discipline",
    filter: { exam: "step2ck", systems: ["behavioral-health"] },
    label: "Psychiatry",
    nav: "Step 2 CK psychiatry",
    subject: "psychiatry",
    title: "USMLE Step 2 CK Psychiatry Questions",
    h1: "USMLE Step 2 CK psychiatry questions",
    description:
      "Step 2 CK psychiatry questions with every answer explained: mood, anxiety, somatic and personality disorders, substance use, drugs. Free samples.",
    outline: { line: "Psychiatry (clinical science)", share: "10–15%" },
    definition:
      "Step 2 CK psychiatry asks you to diagnose from the history and then manage: first-line treatment, what to do when it fails, and how to keep the patient and others safe. Drug adverse effects and psychiatric emergencies are frequent.",
    lead: "Argonaut has {n} Step 2 CK behavioral health questions.",
    asks: [
      "Diagnosis from the history: mood, anxiety, psychotic, somatic symptom and personality disorders.",
      "First-line treatment, and what to do when it fails.",
      "Adverse effects of psychiatric drugs, including emergencies such as neuroleptic malignant syndrome.",
      "Substance use, intoxication and withdrawal.",
      "Safety: suicide risk, decision-making capacity and involuntary treatment.",
      "Psychiatry in pregnancy and after delivery.",
    ],
    strategies: [
      "Rule out medical and substance causes before settling on a primary psychiatric diagnosis.",
      "Assess safety first: suicide or homicide risk changes the next step.",
      "Combine psychotherapy and medication where the guideline recommends both.",
      "Know which drugs need monitoring (lithium, clozapine, valproate) and what to monitor.",
    ],
    mistakes: [
      "Starting an antidepressant alone in a patient with a history of mania.",
      "Missing alcohol withdrawal in a hospitalized patient two days after admission.",
      "Forgetting clozapine's risk of agranulocytosis.",
      "Discharging a patient with active suicidal intent.",
    ],
    references: [R.dsm, R.statpearls],
    related: ["step1-behavioral-science", "step2ck-ethics", "step2ck-management", "step2ck-internal-medicine"],
  },
  {
    key: "step2ck-surgery",
    path: "/usmle-step-2-ck-surgery-questions",
    exam: "step2ck",
    kind: "discipline",
    filter: { exam: "step2ck", disciplines: ["surgery"], categories: "traumatic", leadIn: "surg|operat|laparotom|laparoscop" },
    label: "Surgery",
    nav: "Step 2 CK surgery",
    subject: "surgery",
    title: "USMLE Step 2 CK Surgery Questions",
    h1: "USMLE Step 2 CK surgery questions",
    description:
      "Step 2 CK surgery questions with every answer explained: trauma, the acute abdomen, perioperative care and surgical complications. Free samples.",
    outline: { line: "Surgery (clinical science)", share: "5–15%" },
    definition:
      "Step 2 CK surgery questions test when a patient needs an operation, how to stabilize them first, and how to recognize complications afterwards. Trauma follows ATLS priorities; the acute abdomen and postoperative fever are frequent themes.",
    lead: "Argonaut has {n} Step 2 CK questions on trauma, surgical disease and perioperative care.",
    asks: [
      "Trauma: the primary survey and the order of priorities.",
      "The acute abdomen: appendicitis, cholecystitis, bowel obstruction and perforation.",
      "Perioperative care: risk assessment, anticoagulation and fluids.",
      "Postoperative complications by timing.",
      "Vascular surgery: aneurysms and limb ischemia.",
      "Surgical oncology: breast, colon and thyroid masses.",
    ],
    strategies: [
      "Follow ABCDE in trauma questions: the next step is the first unaddressed letter.",
      "Unstable patients with a clear source go to the operating room, not to imaging.",
      "Sort postoperative fever by day.",
      "Know the classic imaging choice for each acute abdomen.",
    ],
    mistakes: [
      "Sending an unstable trauma patient for CT.",
      "Missing mesenteric ischemia when pain is out of proportion to the examination.",
      "Forgetting to hold anticoagulants before an operation.",
      "Ignoring compartment syndrome after a crush injury or fracture.",
    ],
    references: [R.atls, R.statpearls],
    related: ["step2ck-emergency-medicine", "step2ck-next-best-step", "step2ck-internal-medicine"],
    // Few questions carry a surgery discipline tag yet; keyword grouping is too loose to publish.
    ready: false,
  },
  {
    key: "step2ck-emergency-medicine",
    path: "/usmle-step-2-ck-emergency-medicine-questions",
    exam: "step2ck",
    kind: "discipline",
    filter: { exam: "step2ck", disciplines: ["emergency-medicine"], categories: "toxin|environmental", leadIn: "emergen|resuscitat" },
    label: "Emergency medicine",
    nav: "Step 2 CK emergency medicine",
    subject: "emergency medicine",
    title: "USMLE Step 2 CK Emergency Medicine Questions",
    h1: "USMLE Step 2 CK emergency medicine questions",
    description:
      "Step 2 CK emergency medicine questions with every answer explained: resuscitation, toxicology, shock, trauma and time-critical diagnoses. Free samples.",
    outline: null,
    definition:
      "Emergency medicine questions on Step 2 CK test what to do first for an unstable or time-critical patient: resuscitation, toxicology, shock and the diagnoses you cannot afford to miss.",
    lead: "Argonaut has {n} Step 2 CK questions on emergencies, toxicology and resuscitation.",
    asks: [
      "Shock: recognizing the type and starting treatment.",
      "Toxicology: toxidromes, antidotes and decontamination.",
      "Chest pain, stroke and sepsis pathways.",
      "Anaphylaxis and airway emergencies.",
      "Environmental injury: burns, heat and cold.",
      "Trauma priorities.",
    ],
    strategies: [
      "Stabilize first: airway, breathing, circulation.",
      "Learn toxidromes by vital signs and pupils.",
      "Give the antidote when the toxidrome is clear; don't wait for a level.",
      "Know the time windows for stroke and STEMI treatment.",
    ],
    mistakes: [
      "Ordering tests before securing the airway.",
      "Giving activated charcoal when it is contraindicated.",
      "Missing aortic dissection before giving anticoagulants for chest pain.",
      "Delaying epinephrine in anaphylaxis.",
    ],
    references: [R.acep, R.sepsis],
    related: ["step2ck-surgery", "step2ck-next-best-step", "step2ck-internal-medicine"],
    // No emergency medicine discipline tags yet; withheld until classification is clean.
    ready: false,
  },
  {
    key: "step2ck-family-medicine",
    path: "/usmle-step-2-ck-family-medicine-questions",
    exam: "step2ck",
    kind: "discipline",
    filter: { exam: "step2ck", disciplines: ["family-medicine"], categories: "well patient" },
    label: "Family medicine",
    nav: "Step 2 CK family medicine",
    subject: "family medicine",
    title: "USMLE Step 2 CK Family Medicine Questions",
    h1: "USMLE Step 2 CK family medicine questions",
    description:
      "Step 2 CK family medicine questions with every answer explained: primary care, chronic disease, well visits and common outpatient problems. Free samples.",
    outline: null,
    definition:
      "Family medicine questions cover primary care across all ages: well visits, chronic disease management and the common problems seen in clinic.",
    lead: "Argonaut has {n} Step 2 CK primary care questions.",
    asks: [
      "Well visits across the lifespan.",
      "Chronic disease: hypertension, diabetes and lipids.",
      "Common outpatient complaints.",
      "Counseling and behavior change.",
      "Screening and vaccination.",
      "When to refer.",
    ],
    strategies: [
      "Start with the least invasive reasonable step in a stable outpatient.",
      "Address risk factors at every visit.",
      "Know the screening schedule by age and risk.",
      "Use shared decision-making where evidence is balanced.",
    ],
    mistakes: [
      "Over-investigating a stable, well patient.",
      "Missing a red flag in a common complaint.",
      "Forgetting vaccination catch-up.",
      "Ignoring social history.",
    ],
    references: [R.uspstf, R.vaccines],
    related: ["step2ck-preventive-medicine", "step2ck-screening", "step2ck-internal-medicine"],
    // Overlaps the preventive medicine page; withheld so the two don't compete.
    ready: false,
  },
  {
    key: "step2ck-preventive-medicine",
    path: "/usmle-step-2-ck-preventive-medicine-questions",
    exam: "step2ck",
    kind: "question-type",
    filter: { exam: "step2ck", categories: "well patient|prevent|screen|immuniz|vaccin", leadIn: "screen|vaccin|immuniz|prevent|counsel|recommend" },
    label: "Preventive medicine",
    nav: "Step 2 CK preventive medicine",
    subject: "preventive medicine",
    title: "USMLE Step 2 CK Preventive Medicine Questions",
    h1: "USMLE Step 2 CK preventive medicine questions",
    description:
      "Step 2 CK preventive medicine questions with every answer explained: vaccination, screening, well visits, counseling and risk reduction. Free samples.",
    outline: { line: "Patient Care: Health Maintenance/Disease Prevention", share: "5–10%" },
    definition:
      "Preventive medicine questions ask what a healthy or stable patient needs to stay healthy: which vaccine, which screening test, which counseling. Step 2 CK emphasizes health promotion and disease prevention in its official description.",
    lead: "Argonaut has {n} Step 2 CK questions on prevention, vaccination, screening and well care.",
    asks: [
      "Vaccination by age, pregnancy and immune status.",
      "Screening: who, when and with which test.",
      "Well-patient care and normal age-related findings.",
      "Counseling: smoking, alcohol, diet, exercise and safety.",
      "Chemoprevention, such as aspirin or statins where guidelines support it.",
      "Prophylaxis after exposure.",
    ],
    strategies: [
      "Check the patient's age, sex and risk factors, then apply the guideline; don't add tests the guideline doesn't support.",
      "Know which vaccines are live and who must not get them.",
      "Counseling answers should be specific and actionable.",
      "Read guideline recommendations by grade: A and B recommendations are what the exam expects.",
    ],
    mistakes: [
      "Giving a live vaccine in pregnancy or to an immunocompromised patient.",
      "Screening outside the recommended age range.",
      "Choosing a test with no proven benefit because it seems thorough.",
      "Forgetting catch-up vaccination for adults with missed doses.",
    ],
    references: [R.uspstf, R.vaccines, R.brightFutures],
    related: ["step2ck-screening", "step2ck-pediatrics", "step2ck-obgyn", "step1-biostatistics"],
  },
  {
    key: "step2ck-screening",
    path: "/usmle-step-2-ck-screening-questions",
    exam: "step2ck",
    kind: "question-type",
    filter: { exam: "step2ck", categories: "screen", leadIn: "screen" },
    label: "Screening",
    nav: "Step 2 CK screening",
    subject: "screening",
    title: "USMLE Step 2 CK Screening Questions: Guidelines in Practice",
    h1: "USMLE Step 2 CK screening questions",
    description:
      "Step 2 CK screening questions with every answer explained: cancer, cardiovascular, infectious and prenatal screening, applied to real patients. Free samples.",
    outline: { line: "Patient Care: Health Maintenance/Disease Prevention", share: "5–10%" },
    definition:
      "Screening questions give you an asymptomatic patient and ask which test is recommended now, if any. They test whether you can apply screening guidelines to age, sex and risk, and whether you know when not to screen.",
    lead: "Argonaut has {n} Step 2 CK questions that ask about screening.",
    asks: [
      "Cancer screening: breast, cervical, colorectal and lung.",
      "Cardiovascular risk: blood pressure, lipids and abdominal aortic aneurysm.",
      "Infectious disease screening: HIV, hepatitis and sexually transmitted infections.",
      "Prenatal screening.",
      "Screening for depression, unhealthy alcohol use and intimate partner violence.",
      "Bone density and fall risk in older adults.",
    ],
    strategies: [
      "First decide whether the patient is asymptomatic; a symptomatic patient needs a diagnostic test, not screening.",
      "Apply age, sex, risk and prior results, in that order.",
      "Know when to stop screening, not only when to start.",
      "Remember that a positive screen leads to a diagnostic test, not straight to treatment.",
    ],
    mistakes: [
      "Treating a screening question as a diagnostic one.",
      "Continuing screening past the age where guidelines stop it.",
      "Ordering tumor markers as screening tests.",
      "Ignoring a family history that moves screening earlier.",
    ],
    references: [R.uspstf, R.acog],
    related: ["step2ck-preventive-medicine", "step1-biostatistics", "step2ck-obgyn"],
  },
  {
    key: "step2ck-infectious-disease",
    path: "/usmle-step-2-ck-infectious-disease-questions",
    exam: "step2ck",
    kind: "system",
    filter: { exam: "step2ck", categories: "infect" },
    label: "Infectious disease",
    nav: "Step 2 CK infectious disease",
    subject: "infectious disease",
    title: "USMLE Step 2 CK Infectious Disease Questions",
    h1: "USMLE Step 2 CK infectious disease questions",
    description:
      "Step 2 CK infectious disease questions with every answer explained: empiric antibiotics, sepsis, HIV, STIs, tuberculosis and infection control. Free samples.",
    outline: null,
    definition:
      "Infectious disease runs through every organ system on Step 2 CK. Questions ask you to recognize the infection, choose empiric treatment before culture results, and know when to isolate, test contacts or give prophylaxis.",
    lead: "Argonaut has {n} Step 2 CK questions on infectious and inflammatory disorders, from every organ system.",
    asks: [
      "Empiric treatment of pneumonia, meningitis, urinary tract and skin infections.",
      "Sepsis: recognition and the first hour of treatment.",
      "HIV: diagnosis, treatment and prophylaxis against opportunistic infections.",
      "Sexually transmitted infections and their partner management.",
      "Tuberculosis: latent versus active disease and their treatment.",
      "Infection control, isolation and post-exposure prophylaxis.",
    ],
    strategies: [
      "Choose empiric therapy by site, setting (community or hospital) and host.",
      "In sepsis, cultures and antibiotics come early; don't wait for imaging.",
      "Narrow antibiotics once cultures return.",
      "Remember to treat partners and test for other STIs.",
    ],
    mistakes: [
      "Delaying antibiotics in suspected bacterial meningitis to get a CT when it isn't indicated.",
      "Treating asymptomatic bacteriuria outside pregnancy.",
      "Treating latent tuberculosis with a full four-drug regimen.",
      "Forgetting HIV testing in a patient with any sexually transmitted infection.",
    ],
    references: [R.idsa, R.sti, R.sepsis],
    related: ["step1-microbiology", "step2ck-internal-medicine", "step2ck-preventive-medicine", "step2ck-pediatrics"],
  },
  {
    key: "step2ck-ethics",
    path: "/usmle-step-2-ck-ethics-questions",
    exam: "step2ck",
    kind: "system",
    filter: { exam: "step2ck", categories: "ethic|jurisprudence|communication|professional|policy" },
    label: "Medical ethics",
    nav: "Step 2 CK ethics",
    subject: "medical ethics",
    title: "USMLE Step 2 CK Ethics Questions: Ethics and Professionalism",
    h1: "USMLE Step 2 CK medical ethics questions",
    description:
      "Step 2 CK ethics questions with every answer explained: consent, capacity, confidentiality, end-of-life care and professionalism. Free samples.",
    outline: { line: "Social Sciences: Legal/Ethical Issues, Professionalism, Systems-based Practice & Patient Safety", share: "10–15%" },
    definition:
      "Step 2 CK ethics questions test what a supervised doctor should do in a hard conversation or a legal grey area: consent, capacity, confidentiality, end-of-life decisions and professional conduct. They reward patient-centered, honest answers.",
    lead: "Argonaut has {n} Step 2 CK questions on medical ethics, law, communication and professionalism.",
    asks: [
      "Informed consent and its exceptions in emergencies.",
      "Decision-making capacity and surrogate decision-makers.",
      "Advance directives, DNR orders and withdrawing treatment.",
      "Confidentiality, mandatory reporting and duty to warn.",
      "Minors and emancipation.",
      "Professional boundaries, impaired colleagues and conflicts of interest.",
    ],
    strategies: [
      "Find out what the patient wants and understands before acting.",
      "Follow the patient's own wishes, then an advance directive, then a surrogate, in that order.",
      "Answer honestly and directly; avoid deception even when it seems kind.",
      "Know the reportable situations: certain infections, abuse and specific threats of harm.",
    ],
    mistakes: [
      "Letting family override a competent patient.",
      "Reporting or disclosing without a legal duty to do so.",
      "Refusing an emergency treatment because consent couldn't be obtained.",
      "Treating capacity as all-or-nothing rather than decision-specific.",
    ],
    references: [R.amaEthics, R.psnet],
    related: ["step2ck-patient-safety", "step1-ethics", "step2ck-psychiatry"],
  },
  {
    key: "step2ck-patient-safety",
    path: "/usmle-step-2-ck-patient-safety-questions",
    exam: "step2ck",
    kind: "system",
    filter: { exam: "step2ck", categories: "patient safety|quality" },
    label: "Patient safety",
    nav: "Step 2 CK patient safety",
    subject: "patient safety",
    title: "USMLE Step 2 CK Patient Safety Questions: Quality Improvement",
    h1: "USMLE Step 2 CK patient safety questions",
    description:
      "Step 2 CK patient safety and quality improvement questions with every answer explained: errors, root cause analysis, handoffs and systems fixes. Free samples.",
    outline: { line: "Systems-based Practice & Patient Safety", share: "5–7%" },
    definition:
      "Patient safety questions describe an error, a near miss or a broken process and ask for the best response: disclose it, report it, or fix the system that allowed it. Step 2 CK expects system-level answers rather than blaming one person.",
    lead: "Argonaut has {n} Step 2 CK questions on patient safety and quality improvement.",
    asks: [
      "Types of medical error: active versus latent, near misses and adverse events.",
      "Disclosure of errors to patients.",
      "Root cause analysis and failure mode and effects analysis.",
      "Handoffs, checklists and communication tools.",
      "Quality improvement cycles and measures.",
      "Medication safety and alarm fatigue.",
    ],
    strategies: [
      "Pick the answer that fixes the system, not the one that punishes an individual.",
      "Disclose errors to the patient promptly and honestly.",
      "Know the steps of a plan–do–study–act cycle.",
      "Separate outcome, process and balancing measures.",
    ],
    mistakes: [
      "Choosing retraining one person when the error came from a process.",
      "Not reporting a near miss because nobody was harmed.",
      "Confusing root cause analysis (after an event) with FMEA (before one).",
      "Picking a measure that doesn't match the change being tested.",
    ],
    references: [R.psnet, R.whoSafety],
    related: ["step2ck-ethics", "step1-ethics", "step1-biostatistics"],
  },
  // ------------------------------------------------------------------ Step 2 CK: question types
  {
    key: "step2ck-clinical-reasoning",
    path: "/usmle-step-2-ck-clinical-reasoning-questions",
    exam: "step2ck",
    kind: "question-type",
    filter: { exam: "step2ck", leadIn: "most likely diagnosis" },
    label: "Clinical reasoning",
    nav: "Step 2 CK clinical reasoning",
    subject: "clinical reasoning",
    title: "USMLE Step 2 CK Clinical Reasoning Questions: Most Likely Diagnosis",
    h1: "USMLE Step 2 CK clinical reasoning questions",
    description:
      "Step 2 CK 'most likely diagnosis' questions with every answer explained: how to reason from history, exam and labs to one answer. Free samples.",
    outline: { line: "Patient Care: Diagnosis", share: "16–20%" },
    definition:
      "Clinical reasoning questions give you a patient and ask for the most likely diagnosis. Diagnosis is the largest physician task on Step 2 CK, and the same reasoning (pick the key findings, build a short differential, find the discriminator) underlies every other question type.",
    lead: "Argonaut has {n} Step 2 CK questions that ask for the most likely diagnosis.",
    asks: [
      "Picking out the key findings in a long vignette.",
      "Building a short differential from the chief complaint.",
      "Finding the one finding that separates two close diagnoses.",
      "Reading labs, ECGs and imaging descriptions as clues.",
      "Recognizing atypical presentations in older adults, children and pregnancy.",
      "Avoiding anchoring on the first clue.",
    ],
    strategies: [
      "Summarize the vignette in one line (age, sex, tempo, key findings) before reading the choices.",
      "Name two or three candidates, then hunt for the discriminating clue.",
      "Weight objective findings over the patient's own interpretation.",
      "Check that your answer explains every major finding.",
    ],
    mistakes: [
      "Anchoring on the first abnormal finding and ignoring the rest.",
      "Choosing a rare diagnosis when a common one explains everything.",
      "Missing the time course (acute, subacute, chronic) as a clue.",
      "Ignoring a medication or exposure listed in the history.",
    ],
    references: [R.nbme, R.statpearls],
    related: ["step2ck-diagnostic-tests", "step2ck-next-best-step", "step2ck-management", "step2ck-internal-medicine"],
  },
  {
    key: "step2ck-diagnostic-tests",
    path: "/usmle-step-2-ck-diagnostic-test-questions",
    exam: "step2ck",
    kind: "question-type",
    filter: {
      exam: "step2ck",
      leadIn:
        "(next|initial|best|most appropriate|most accurate|confirm).{0,40}(test|study|investigation|diagnostic|imaging|evaluation|workup)|diagnostic test|confirm the diagnosis",
    },
    label: "Diagnostic tests",
    nav: "Step 2 CK diagnostic tests",
    subject: "diagnostic investigation",
    title: "USMLE Step 2 CK Diagnostic Test Questions: Best Initial and Most Accurate",
    h1: "USMLE Step 2 CK diagnostic test questions",
    description:
      "Step 2 CK diagnostic investigation questions with every answer explained: best initial test, most accurate test and the right imaging. Free samples.",
    outline: { line: "Patient Care: Laboratory/Diagnostic Studies", share: "13–17%" },
    definition:
      "Diagnostic investigation questions ask which test to order: the best initial test, the most accurate test, or the study that confirms a suspected diagnosis. Laboratory and diagnostic studies are the second-largest physician task on Step 2 CK.",
    lead: "Argonaut has {n} Step 2 CK questions that ask which test or study to order.",
    asks: [
      "Best initial test versus most accurate test for common conditions.",
      "Choosing imaging: ultrasound, CT, MRI or none.",
      "Interpreting a first test and choosing the confirmatory one.",
      "When a test will not change management.",
      "Tests that are unsafe for this patient (contrast, radiation in pregnancy).",
      "Labs that monitor a drug or a disease.",
    ],
    strategies: [
      "Read the lead-in closely: 'initial', 'most accurate' and 'next' each want a different answer.",
      "Pick the cheapest, safest test that will change management.",
      "Know the imaging choice for common presentations (ultrasound for gallbladder disease, non-contrast CT for stroke).",
      "Check pregnancy and kidney function before choosing contrast or radiation.",
    ],
    mistakes: [
      "Choosing the gold-standard test when a simpler initial test is expected.",
      "Ordering imaging for an unstable patient who needs treatment.",
      "Forgetting that a negative test with low sensitivity doesn't rule a disease out.",
      "Picking a test whose result won't change what you do next.",
    ],
    references: [R.acrAppropriateness, R.statpearls],
    related: ["step2ck-clinical-reasoning", "step2ck-next-best-step", "step2ck-management", "step1-biostatistics"],
  },
  {
    key: "step2ck-next-best-step",
    path: "/usmle-step-2-ck-next-best-step-questions",
    exam: "step2ck",
    kind: "question-type",
    filter: { exam: "step2ck", leadIn: "next (best )?step|most appropriate next" },
    label: "Next best step",
    nav: "Step 2 CK next best step",
    subject: "next-best-step",
    title: "USMLE Step 2 CK Next Best Step Questions",
    h1: "USMLE Step 2 CK next best step questions",
    description:
      "Step 2 CK 'next best step' questions with every answer explained: how to choose between testing, treating and waiting. Free samples.",
    outline: { line: "Patient Care: Mixed Management", share: "12–16%" },
    definition:
      "Next-best-step questions ask what to do now: test, treat, refer, counsel or wait. They are the signature Step 2 CK format and test whether you can put good options in the right order for this patient at this moment.",
    lead: "Argonaut has {n} Step 2 CK questions that ask for the most appropriate next step.",
    asks: [
      "Stabilization before diagnosis in unstable patients.",
      "Ordering the workup: what comes before what.",
      "Treat now versus confirm first.",
      "Escalation when first-line treatment fails.",
      "Disposition: admit, discharge, refer or observe.",
      "Communication steps such as obtaining consent or disclosing results.",
    ],
    strategies: [
      "Ask what this patient needs right now, not what they'll need eventually.",
      "Several answers may be correct eventually; the right one is the next one.",
      "Unstable means treat; stable means confirm.",
      "Prefer non-invasive before invasive unless the stem pushes you further.",
    ],
    mistakes: [
      "Choosing the definitive treatment when a diagnostic step must come first.",
      "Choosing a test when the patient is unstable and needs treatment.",
      "Skipping a simple bedside step (a history detail, a pregnancy test).",
      "Repeating a test that has already been done.",
    ],
    references: [R.nbme, R.acrAppropriateness],
    related: ["step2ck-management", "step2ck-diagnostic-tests", "step2ck-clinical-reasoning", "step2ck-internal-medicine"],
    faq: [
      {
        q: "How do I get better at next best step questions?",
        a: "Practice them in timed blocks and review why each wrong choice is wrong now (even if it would be right later). Most misses come from choosing a correct action in the wrong order. Argonaut's explanations cover every choice, and ARGO tracks which systems you miss these questions in.",
      },
    ],
  },
  {
    key: "step2ck-management",
    path: "/usmle-step-2-ck-management-questions",
    exam: "step2ck",
    kind: "question-type",
    filter: { exam: "step2ck", leadIn: "management|treatment|therapy|pharmacotherap|manage", notLeadIn: "next (best )?step|most appropriate next" },
    label: "Clinical management",
    nav: "Step 2 CK management",
    subject: "clinical management",
    title: "USMLE Step 2 CK Management Questions: Treatment and Pharmacotherapy",
    h1: "USMLE Step 2 CK clinical management questions",
    description:
      "Step 2 CK management questions with every answer explained: first-line treatment, pharmacotherapy choices and when to escalate. Free samples.",
    outline: { line: "Patient Care: Pharmacotherapy and Clinical Interventions", share: "14–22%" },
    definition:
      "Management questions ask for the best treatment: the first-line drug, the right procedure, or the regimen that fits this patient's other conditions. Pharmacotherapy (8–12%) and clinical interventions (6–10%) together make up a large part of Step 2 CK.",
    lead: "Argonaut has {n} Step 2 CK questions that ask for the most appropriate treatment or management.",
    asks: [
      "First-line treatment for common conditions.",
      "Adjusting treatment for kidney disease, liver disease, pregnancy or age.",
      "Drug adverse effects that force a change.",
      "Procedures and when they are indicated.",
      "Long-term management and monitoring.",
      "Stopping or de-escalating treatment.",
    ],
    strategies: [
      "Know first-line treatment, then the specific reason you would choose something else.",
      "Scan the stem for comorbidities, allergies and pregnancy before choosing a drug.",
      "Match the intensity of treatment to the severity of disease.",
      "Remember non-drug management: lifestyle, physical therapy, counseling.",
    ],
    mistakes: [
      "Choosing a second-line drug without a reason in the stem.",
      "Missing a drug interaction with the current medication list.",
      "Escalating to surgery before conservative management has been tried.",
      "Forgetting to stop the drug that caused the problem.",
    ],
    references: [R.dailymed, R.acc, R.idsa],
    related: ["step2ck-next-best-step", "step2ck-diagnostic-tests", "step2ck-internal-medicine", "step1-pharmacology"],
  },
];

export function hubByKey(key: string) {
  const hub = HUBS.find((h) => h.key === key);
  if (!hub) throw new Error(`Unknown hub ${key}`);
  return hub;
}

export function hubByPath(path: string) {
  return HUBS.find((h) => h.path === path) ?? null;
}

export function hubsFor(exam: ExamKey) {
  return HUBS.filter((h) => h.exam === exam);
}

export function hubExamName(hub: Hub) {
  return EXAMS[hub.exam].name;
}

/** The URL segment a hub lives at: "usmle-step-1-cardiology-questions". */
export function hubSlug(hub: Hub) {
  return hub.path.slice(1);
}

/** Whether a hub meets the publication rule, from its live counts. */
export function hubIndexable(hub: Hub, counts: { total: number; free: number }) {
  return hub.ready !== false && counts.total >= HUB_MIN_QUESTIONS && counts.free >= HUB_MIN_FREE;
}
