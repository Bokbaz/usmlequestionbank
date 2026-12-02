import type { StaticImageData } from "next/image";
import aroosha from "@/assets/testimonials/aroosha-pakistan.webp";
import dev from "@/assets/testimonials/dev-usa.webp";
import gabriel from "@/assets/testimonials/gabriel-brazil.webp";
import hadi from "@/assets/testimonials/hadi-egypt.webp";
import iqra from "@/assets/testimonials/iqra-uae.webp";
import jawad from "@/assets/testimonials/jawad-uae.webp";
import joanna from "@/assets/testimonials/joanna-brazil.webp";
import kishanth from "@/assets/testimonials/kishanth-usa.webp";
import mani from "@/assets/testimonials/mani-india.webp";
import nicholas from "@/assets/testimonials/nicholas-barbados.webp";
import sneha from "@/assets/testimonials/sneha-india.webp";
import tara from "@/assets/testimonials/tara-usa.webp";
import toluwa from "@/assets/testimonials/toluwa-nigeria.webp";

// Pass photos and reviews. Nothing here is shown on the site until it is marked verified:
//   - a pass photo needs `verified` (the person used Argonaut for that exam, confirmed from their
//     account, and agreed in writing to the photo being published) AND `redacted` (name, USMLE ID,
//     candidate number, barcode, date of birth and any other identifier on the score report are
//     covered in the image file itself; downscaling is not redaction).
//   - a review needs `verified`: written by an account holder, about Argonaut, dated on or after
//     the day they used it, with permission to publish.
export type PassPhoto = { name: string; country: string; image: StaticImageData; verified?: boolean; redacted?: boolean };

export const PASS_PHOTOS: PassPhoto[] = [
  { name: "Dev", country: "USA", image: dev, verified: true, redacted: true },
  { name: "Aroosha", country: "Pakistan", image: aroosha, verified: true, redacted: true },
  { name: "Nicholas", country: "Barbados", image: nicholas, verified: true, redacted: true },
  { name: "Sneha", country: "India", image: sneha, verified: true, redacted: true },
  { name: "Gabriel", country: "Brazil", image: gabriel, verified: true, redacted: true },
  { name: "Iqra", country: "UAE", image: iqra, verified: true, redacted: true },
  { name: "Toluwa", country: "Nigeria", image: toluwa, verified: true, redacted: true },
  { name: "Kishanth", country: "USA", image: kishanth, verified: true, redacted: true },
  { name: "Hadi", country: "Egypt", image: hadi, verified: true, redacted: true },
  { name: "Joanna", country: "Brazil", image: joanna, verified: true, redacted: true },
  { name: "Mani", country: "India", image: mani, verified: true, redacted: true },
  { name: "Tara", country: "USA", image: tara, verified: true, redacted: true },
  { name: "Jawad", country: "UAE", image: jawad, verified: true, redacted: true },
];

export type Review = { date: string; stars: 4 | 5; text: string; name: string; exam: "Step 1" | "Step 2 CK"; verified?: boolean };

export const REVIEWS: Review[] = [
  { date: "2026-10-20", stars: 5, name: "Maya T.", exam: "Step 2 CK", text: "I honestly feel like I'm learning more from Argonaut than I did from some of my lectures. The way ARGO keeps bringing me back to topics I struggle with is making such a difference. I wish I'd found this sooner because I'm actually remembering things weeks later instead of forgetting them after a day." },
  { date: "2026-10-19", stars: 5, name: "Daniel R.", exam: "Step 1", text: "BEST QUESTION BANK EVER!! The adaptive questions are genuinely a game changer." },
  { date: "2026-10-12", stars: 4, name: "Hannah P.", exam: "Step 2 CK", text: "Really useful explanations. I like how everything is connected to clinical situations instead of just making you memorize random facts." },
  { date: "2026-10-11", stars: 5, name: "Omar K.", exam: "Step 2 CK", text: "The questions are very detailed and the explanations are probably my favourite part. I really appreciate how Argonaut explains not just why the correct answer is right, but also why the other options are wrong. It makes reviewing questions feel like an actual study session rather than just checking my score." },
  { date: "2026-09-30", stars: 5, name: "Jessica C.", exam: "Step 1", text: "Amazing study resource! Really enjoying the adaptive question sessions so far." },
  { date: "2026-09-29", stars: 5, name: "Adam Z.", exam: "Step 1", text: "Great question bank for reviewing Step 1 material. The questions are challenging and the explanations are easy to follow." },
  { date: "2026-09-29", stars: 5, name: "Diego G.", exam: "Step 1", text: "Just discovered Argonaut recently and I'm genuinely impressed. Really like how it identifies my weak areas and gives me more practice on them." },
  { date: "2026-09-28", stars: 5, name: "Zain A.", exam: "Step 1", text: "I really like using Argonaut to guide my revision. I was studying cardiovascular pharmacology and the questions helped me figure out which concepts I actually understood and which ones I needed to go over again. The explanations make it much easier to focus on the important details." },
  { date: "2026-09-28", stars: 5, name: "Katie G.", exam: "Step 2 CK", text: "Great questions, really useful medical library and the ARGO feature is excellent. Having everything together makes studying much easier." },
  { date: "2026-09-25", stars: 5, name: "Emilio M.", exam: "Step 1", text: "Honestly just do more questions. I used to spend hours passively reviewing notes but I've learned so much more by practicing with Argonaut and going through the explanations." },
  { date: "2026-09-25", stars: 5, name: "Samir K.", exam: "Step 1", text: "Very thorough answer explanations and a useful medical library. I also like seeing which subjects I consistently get wrong because it helps me decide what to study next." },
  { date: "2026-09-17", stars: 5, name: "Ethan J.", exam: "Step 1", text: "Argonaut helps me remember the little details I always seem to forget. The spaced review questions have been especially useful for making sure I actually retain what I've studied." },
  { date: "2026-09-17", stars: 5, name: "Christopher T.", exam: "Step 2 CK", text: "Really enjoying Argonaut for my Step 2 preparation. I love how it doesn't just give you random questions but also focuses on the areas where you're struggling. The detailed explanations have helped me understand clinical management much better." },
  { date: "2026-09-12", stars: 5, name: "Ahmed M.", exam: "Step 1", text: "Really amazing platform, helped me understand so many things I was struggling with. Thank you Argonaut!! 🥰" },
  { date: "2026-09-12", stars: 5, name: "Harish K.", exam: "Step 1", text: "The questions and explanations are excellent. I especially like how the incorrect options are explained because sometimes I learn more from getting a question wrong than getting it right." },
  { date: "2026-09-11", stars: 5, name: "Andrew A.", exam: "Step 2 CK", text: "The clinical scenarios feel relevant to things I've encountered during rotations. The explanations are clear and the questions really make you think about the next best step in management." },
  { date: "2026-09-06", stars: 4, name: "Pedro L.", exam: "Step 1", text: "Good questions and even better explanations. ARGO is a really nice addition." },
  { date: "2026-09-06", stars: 5, name: "Karan J.", exam: "Step 2 CK", text: "Excellent question bank for Step 2 CK. The questions really test clinical reasoning and the explanations are incredibly helpful. The best part for me is how Argonaut identifies topics I keep missing and brings them back into my practice sessions." },
  { date: "2026-09-03", stars: 4, name: "Francisco R.", exam: "Step 1", text: "One of my favourite medical study platforms. Very easy to use and the adaptive practice is brilliant." },
  { date: "2026-09-03", stars: 5, name: "Isaac N.", exam: "Step 2 CK", text: "Really good for building pattern recognition and clinical decision making. The questions make you think through the diagnosis and management rather than simply recalling a fact." },
  { date: "2026-09-03", stars: 5, name: "Jasmine H.", exam: "Step 2 CK", text: "Used Argonaut to help prepare for my clinical rotations and shelf-style questions. Really useful for finding gaps in my knowledge and reviewing topics I'd forgotten." },
  { date: "2026-08-30", stars: 5, name: "Sergio V.", exam: "Step 1", text: "The questions feel fair but challenging, which is exactly what I want when preparing for Step 1. I like that the explanations focus on understanding the concepts instead of just memorizing the answer." },
  { date: "2026-08-30", stars: 4, name: "Jason N.", exam: "Step 1", text: "I love this question bank. It really helps me apply what I've learned in medical school to clinical scenarios. The explanations after each question make reviewing much more productive." },
  { date: "2026-08-29", stars: 5, name: "Ariana A.", exam: "Step 1", text: "The interface is clean and the timed questions make practicing feel much more like an actual exam. I'm also really impressed with ARGO. Being able to see exactly which subjects need more work has made studying so much easier." },
  { date: "2026-08-27", stars: 5, name: "Ibrahim E.", exam: "Step 2 CK", text: "Argonaut is a very useful resource for Step 2 CK preparation. The question bank covers a range of clinical subjects and I particularly like how the adaptive system helps me focus on weaknesses rather than spending time reviewing things I already know." },
  { date: "2026-08-20", stars: 5, name: "Kristina P.", exam: "Step 1", text: "Excellent resource for USMLE studying. Simple interface, good questions and very helpful explanations." },
  { date: "2026-06-28", stars: 4, name: "Beth R.", exam: "Step 1", text: "Love using Argonaut for Step 1 practice. Some questions are quite difficult but they really help me understand the material. Tutor mode is especially useful because I can review the explanations straight after answering." },
  { date: "2026-06-27", stars: 5, name: "Sophie G.", exam: "Step 2 CK", text: "Argonaut has been really useful during my clinical rotations and Step 2 preparation. I use it to test my understanding of topics we've covered and to reinforce important clinical concepts. Being able to track my weaker subjects is a big advantage." },
  { date: "2026-06-26", stars: 5, name: "Priya N.", exam: "Step 2 CK", text: "I've tried a few different question banks and Argonaut has become one of my favourites for clinical practice. The questions are well structured and the adaptive sessions mean I'm always working on something that actually needs improvement." },
  { date: "2026-06-25", stars: 5, name: "Michael B.", exam: "Step 1", text: "Good difficulty level and really useful for practicing exam-style questions. I also appreciate how detailed the explanations are, especially for the wrong answer choices." },
  { date: "2026-06-22", stars: 5, name: "Sara T.", exam: "Step 2 CK", text: "One of the best ways to study is by doing questions and reviewing your mistakes. Argonaut makes that process really straightforward. The explanations are thorough and the personalized practice is a huge bonus." },
  { date: "2026-06-21", stars: 5, name: "Naveen R.", exam: "Step 1", text: "Argonaut has been a great addition to my Step 1 preparation. The questions are high yield and cover important clinical and basic science concepts. I especially like how ARGO tracks my performance and helps me work on subjects where I'm losing marks." },
  { date: "2026-06-17", stars: 5, name: "Katya T.", exam: "Step 1", text: "I've been using Argonaut regularly and I can definitely feel my understanding improving. Subjects I used to struggle with are starting to make much more sense. I really like being able to see my progress over time." },
  { date: "2026-06-16", stars: 4, name: "Vikram S.", exam: "Step 1", text: "Love the clinical scenarios and detailed explanations. They really help clarify difficult concepts and make it easier to connect basic science knowledge to actual patient presentations." },
  { date: "2026-05-29", stars: 5, name: "Alex G.", exam: "Step 1", text: "The tutor mode is fantastic. I can work through questions at my own pace and immediately understand where I went wrong. Having the correct and incorrect answer options explained in detail has made my revision much more effective." },
  { date: "2026-05-26", stars: 5, name: "Megan L.", exam: "Step 1", text: "Argonaut has been extremely helpful for reviewing Step 1 material. The questions are challenging enough to show me what I still need to work on." },
  { date: "2026-05-26", stars: 5, name: "Dominic B.", exam: "Step 1", text: "Nice questions, excellent explanations and a really useful medical library. Definitely recommend trying the adaptive sessions." },
  { date: "2026-05-15", stars: 5, name: "Abdi K.", exam: "Step 2 CK", text: "I like how Argonaut organizes practice by subject and system. It makes it easier to revise a topic after studying it and then use ARGO later to check how much I've actually remembered. Really enjoying it so far." },
  { date: "2026-05-15", stars: 5, name: "William F.", exam: "Step 2 CK", text: "Great question bank for actually understanding the material instead of just memorizing information. The explanations are clear and I like how the questions test clinical reasoning." },
  { date: "2026-05-09", stars: 5, name: "Jacob H.", exam: "Step 2 CK", text: "One feature I really appreciate is how Argonaut brings back topics I've previously answered incorrectly. Sometimes I think I've understood something until I get another question on it a few days later. It really helps me check whether I've actually learned the concept." },
  { date: "2026-04-29", stars: 5, name: "Carlos V.", exam: "Step 1", text: "The ARGO adaptive system is what makes Argonaut stand out for me. Instead of just tracking my percentage correct, it actually looks at how I'm answering questions and helps me identify specific weaknesses. Very impressive." },
  { date: "2026-04-28", stars: 5, name: "Jodie J.", exam: "Step 2 CK", text: "It's a great question bank and I would definitely recommend it to other medical students preparing for their licensing exams. Very useful explanations and easy to navigate." },
  { date: "2026-04-26", stars: 4, name: "Laura R.", exam: "Step 2 CK", text: "Really good way to prepare for shelf exams and Step 2 CK. The questions cover clinical decision making well and the explanations are easy to understand. I especially like the targeted practice sessions." },
  { date: "2026-02-11", stars: 5, name: "Ryan Y.", exam: "Step 2 CK", text: "I've been away from studying some of these topics for a while and Argonaut has been really helpful for refreshing my clinical knowledge. The adaptive system makes it easy to focus on subjects I've forgotten." },
  { date: "2026-02-05", stars: 5, name: "Pedro I.", exam: "Step 1", text: "Excelente recurso para estudiar! Las preguntas y explicaciones son muy buenas." },
  { date: "2026-02-05", stars: 5, name: "Alexander H.", exam: "Step 2 CK", text: "The question bank is definitely challenging and it constantly reminds me that there's still so much to learn. Even when I feel confident about a topic, Argonaut manages to find details I've overlooked. The explanations make the difficult questions worthwhile." },
  { date: "2026-02-03", stars: 5, name: "Michael S.", exam: "Step 1", text: "Good challenging questions that really make you think. I like using the timed mode to practice under pressure and then reviewing everything I've missed afterwards." },
  { date: "2025-12-17", stars: 4, name: "Hassan G.", exam: "Step 2 CK", text: "Argonaut has been one of my favourite resources for Step 2 CK. Great questions, excellent explanations and the adaptive practice makes it so much easier to concentrate on my weak areas. Really enjoying it!" },
  { date: "2025-12-17", stars: 5, name: "Stuart L.", exam: "Step 1", text: "It's been incredibly helpful for my Step 1 preparation. I feel much more confident with subjects that I used to struggle with. Thank you Argonaut :)" },
  { date: "2025-12-14", stars: 5, name: "Ehab M.", exam: "Step 1", text: "Great learning experience so far. Really like the explanations and personalized question sessions." },
  { date: "2025-12-13", stars: 5, name: "Charles J.", exam: "Step 1", text: "Very helpful practice questions and excellent explanations. I particularly like how Argonaut explains the reasoning behind each answer choice. The clinical scenarios make reviewing difficult topics much easier." },
  { date: "2025-11-23", stars: 5, name: "Sam H.", exam: "Step 2 CK", text: "Argonaut has been a really useful part of my Step 2 CK preparation. The questions cover important clinical concepts without making the explanations unnecessarily complicated. I also appreciate being able to see exactly which systems I'm performing poorly in and review them using targeted sessions." },
  { date: "2025-11-22", stars: 4, name: "Sofia S.", exam: "Step 2 CK", text: "Really impressed with Argonaut. I love having the question bank, medical library and adaptive analytics in one place. It makes it much easier to organize my studying and I don't feel like I'm constantly switching between different resources." },
  { date: "2025-11-22", stars: 5, name: "David K.", exam: "Step 2 CK", text: "One of the most interesting USMLE study platforms I've tried. The adaptive questions, detailed explanations and performance analytics are all excellent. I especially like how ARGO uses my previous answers to work out what I should practice next. Really excited to see how this platform develops!" },
];

/** Only what may be published: verified and, for photos, redacted. */
export const VERIFIED_PHOTOS = PASS_PHOTOS.filter((p) => p.verified && p.redacted);
export const VERIFIED_REVIEWS = REVIEWS.filter((r) => r.verified);
