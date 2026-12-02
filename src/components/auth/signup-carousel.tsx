import Image from "next/image";
import { Marquee, MarqueeGroup } from "@/components/marketing/marquee";
import { PhotoCard } from "@/components/marketing/pass-photo-card";
import { VERIFIED_PHOTOS } from "@/lib/public/testimonials";
import { PUBLISHABLE_UNIVERSITIES } from "@/lib/public/universities";
import { cn } from "@/lib/utils";

export function SignupCarousel() {
  return (
    <MarqueeGroup
      tone="brand"
      header={<h2 className="heading pb-1 text-xl font-bold sm:text-2xl">Trusted by thousands of students from top universities</h2>}
    >
      <Marquee
        label="Universities"
        seconds={PUBLISHABLE_UNIVERSITIES.length * 5}
        className="mt-3 py-3"
      >
        {PUBLISHABLE_UNIVERSITIES.map((university) => (
          <figure key={university.name} className="w-36 shrink-0 text-center sm:w-40">
            {university.logoPermission === "granted" && university.logo && (
              <div className="grid h-[76px] place-items-center px-2">
                <Image
                  src={university.logo}
                  alt=""
                  width={136}
                  height={76}
                  unoptimized
                  draggable={false}
                  className={cn("h-full max-h-[76px] w-full object-contain", university.monochromeLogo && "brightness-0 invert")}
                />
              </div>
            )}
            <figcaption className="mt-2 px-1 text-[12px] font-semibold leading-snug">
              {university.name}
            </figcaption>
          </figure>
        ))}
      </Marquee>

      {VERIFIED_PHOTOS.length > 0 && (
        <div className="mt-6 sm:mt-8">
          <h2 className="heading mb-3 px-5 text-xl font-bold sm:text-2xl md:px-8">
            Student pass stories
          </h2>
          <Marquee label="Pass photos from Argonaut users" seconds={VERIFIED_PHOTOS.length * 6} reverse>
            {VERIFIED_PHOTOS.map((photo) => <PhotoCard key={photo.name + photo.country} photo={photo} compact />)}
          </Marquee>
        </div>
      )}
    </MarqueeGroup>
  );
}
