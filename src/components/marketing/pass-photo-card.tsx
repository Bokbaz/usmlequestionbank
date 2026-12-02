import Image from "next/image";
import type { PassPhoto } from "@/lib/public/testimonials";
import { cn } from "@/lib/utils";

export function PhotoCard({ photo, compact = false }: { photo: PassPhoto; compact?: boolean }) {
  return (
    <figure className={cn(
      "relative aspect-[3/4] shrink-0 select-none overflow-hidden rounded-md",
      compact ? "w-[140px] bg-ink sm:w-[174px] xl:w-[198px]" : "w-[210px] bg-sunken md:w-[250px]",
    )}>
      <Image
        src={photo.image}
        alt={`${photo.name} from ${photo.country} holding a USMLE pass report`}
        sizes={compact ? "(min-width: 1280px) 198px, (min-width: 640px) 174px, 140px" : "(min-width: 768px) 250px, 210px"}
        placeholder="blur"
        draggable={false}
        className="pointer-events-none size-full object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/10 via-45% to-transparent [-webkit-touch-callout:none]" />
      <figcaption className={cn("absolute inset-x-0 bottom-0 text-on-ink", compact ? "p-3" : "p-4")}>
        <p className={cn("font-bold leading-tight", compact ? "text-[15px]" : "text-[17px]")}>{photo.name}</p>
        <p className={cn("eyebrow text-signal", compact ? "mt-1" : "mt-1.5")}>{photo.country}</p>
      </figcaption>
    </figure>
  );
}
