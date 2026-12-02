import Link from "next/link";
import { DR_JAN, fmtLongDate, reviewLine, type MedicalReview } from "@/lib/public/authors";

// The review line for a page Dr Jan has signed off. Pass a review only for pages Dr Jan has
// actually read; nothing gets one by default.
export function ReviewedBy({ review }: { review: MedicalReview }) {
  return (
    <>
      <Link href={DR_JAN.path} className="underline underline-offset-4 hover:text-text">
        {reviewLine("general")}
      </Link>
      , {fmtLongDate(review.on)}.
    </>
  );
}
