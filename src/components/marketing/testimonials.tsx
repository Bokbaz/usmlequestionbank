import Image from "next/image";
import { Star } from "lucide-react";
import { Marquee, MarqueeGroup } from "@/components/marketing/marquee";
import { VERIFIED_PHOTOS, VERIFIED_REVIEWS, type PassPhoto, type Review } from "@/lib/public/testimonials";
import { cn } from "@/lib/utils";

const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// Photos are display only: no link, no zoom, and a shield over the image so right-click,
// drag and long-press hit the card instead of the file.
function PhotoCard({ photo }: { photo: PassPhoto }) {
  return (
    <figure className="relative aspect-[3/4] w-[210px] shrink-0 select-none overflow-hidden rounded-md bg-sunken md:w-[250px]">
      <Image
        src={photo.image}
        alt={`${photo.name} from ${photo.country} holding a USMLE pass report`}
        sizes="(min-width: 768px) 250px, 210px"
        placeholder="blur"
        draggable={false}
        className="pointer-events-none size-full object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/10 via-45% to-transparent [-webkit-touch-callout:none]" />
      <figcaption className="absolute inset-x-0 bottom-0 p-4 text-on-ink">
        <p className="text-[17px] font-bold leading-tight">{photo.name}</p>
        <p className="eyebrow mt-1.5 text-signal">{photo.country}</p>
      </figcaption>
    </figure>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="flex w-[290px] shrink-0 flex-col rounded-md border border-border bg-surface p-5 md:w-[340px] md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-0.5" role="img" aria-label={`${review.stars} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} aria-hidden className={cn("size-4", i < review.stars ? "fill-gold text-gold" : "text-border-strong")} />
          ))}
        </div>
        <time dateTime={review.date} className="readout text-[12px] text-faint">
          {fmtDate(review.date)}
        </time>
      </div>
      <blockquote className="mb-5 mt-4 text-[15px] leading-relaxed text-text">{review.text}</blockquote>
      <figcaption className="mt-auto flex items-baseline justify-between gap-3 border-t border-border pt-4">
        <span className="text-[15px] font-bold">{review.name}</span>
        <span className="readout text-[12px] text-brand-strong">{review.exam} QBank</span>
      </figcaption>
    </figure>
  );
}

// Renders nothing until at least one photo or review is verified (lib/public/testimonials.ts).
export function Testimonials() {
  if (!VERIFIED_PHOTOS.length && !VERIFIED_REVIEWS.length) return null;
  return (
    <section className="border-b border-border bg-bg py-16 md:py-20">
      <MarqueeGroup
        header={
          <>
            <p className="eyebrow text-brand-strong">Passed with Argonaut</p>
            <h2 className="display mt-4 text-[clamp(30px,3.6vw,52px)] font-bold">
              {VERIFIED_REVIEWS.length > 0 ? "What students say" : "Student pass stories"}
            </h2>
          </>
        }
      >
        {VERIFIED_PHOTOS.length > 0 && (
          <Marquee label="Pass photos from Argonaut users" seconds={VERIFIED_PHOTOS.length * 6} className="mt-10 md:mt-12">
            {VERIFIED_PHOTOS.map((p) => (
              <PhotoCard key={p.name + p.country} photo={p} />
            ))}
          </Marquee>
        )}
        {VERIFIED_REVIEWS.length > 0 && (
          <Marquee label="Reviews from Argonaut users" seconds={VERIFIED_REVIEWS.length * 7} reverse className="mt-4">
            {VERIFIED_REVIEWS.map((r) => (
              <ReviewCard key={r.name + r.date} review={r} />
            ))}
          </Marquee>
        )}
      </MarqueeGroup>
    </section>
  );
}
