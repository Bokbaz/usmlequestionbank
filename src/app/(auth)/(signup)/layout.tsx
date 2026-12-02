import Link from "next/link";
import { BookOpenCheck, CreditCard, ShieldCheck, Stethoscope } from "lucide-react";
import { SignupCarousel } from "@/components/auth/signup-carousel";
import { Logo } from "@/components/brand/logo";
import { DR_JAN, reviewLine } from "@/lib/public/authors";
import { PUBLISHABLE_UNIVERSITIES } from "@/lib/public/universities";

// Signup: the form first (45% on desktop, top on mobile), then why students sign up (55%).
// The right side shows product previews and checkable facts. Student pass stories and university
// names appear only once verified (lib/public/testimonials.ts, lib/public/universities.ts).

const FACTS = [
  { icon: CreditCard, text: "No credit card to start. Free practice questions and a free practice test." },
  { icon: Stethoscope, text: "Questions written to the NBME Item-Writing Guide and approved by a clinician before they go live." },
  { icon: BookOpenCheck, text: `Library chapters ${reviewLine().replace(/^Medically reviewed/, "medically reviewed")}.`, href: DR_JAN.path },
  { icon: ShieldCheck, text: "$48 once for lifetime access to Step 1 and Step 2 CK. Not affiliated with the FSMB or NBME." },
];

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[45fr_55fr]">
      <main className="flex flex-col bg-surface">
        <div className="flex h-16 items-center px-6 lg:h-20 lg:px-12">
          <Link href="/" aria-label="Argonaut USMLE home">
            <Logo />
          </Link>
        </div>
        <div className="flex flex-1 items-start justify-center px-6 pb-14 pt-4 lg:items-center lg:py-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </main>

      <aside className="on-signal relative overflow-hidden bg-brand text-on-brand" aria-label="About Argonaut">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px)] [background-size:calc(100%/6)_100%]"
        />
        <div className="relative mx-auto flex h-full max-w-[640px] flex-col justify-center gap-10 px-6 py-14 lg:px-12 lg:py-16">
          <div>
            <p className="eyebrow text-on-brand-muted">Inside Argonaut</p>
            <h2 className="display mt-4 text-[clamp(30px,3.2vw,46px)] font-bold">
              A question bank that <span className="text-signal">adapts to you.</span>
            </h2>
          </div>

          <SignupCarousel />

          <ul className="grid gap-3 border-t border-on-brand/25 pt-8">
            {FACTS.map(({ icon: Icon, text, href }) => (
              <li key={text} className="flex gap-3 text-[15px] leading-relaxed">
                <Icon className="mt-0.5 size-[18px] shrink-0 text-signal" aria-hidden />
                {href ? (
                  <Link href={href} className="underline decoration-on-brand/40 underline-offset-4 hover:decoration-on-brand">
                    {text}
                  </Link>
                ) : (
                  <span>{text}</span>
                )}
              </li>
            ))}
          </ul>

          {PUBLISHABLE_UNIVERSITIES.length > 0 && (
            <section aria-labelledby="universities">
              <h2 id="universities" className="text-[15px] font-bold">
                Trusted by students from top universities
              </h2>
              <ul className="mt-4 grid grid-cols-2 items-center gap-x-8 gap-y-5 sm:grid-cols-3">
                {PUBLISHABLE_UNIVERSITIES.map((u) => (
                  <li key={u.name} className="flex flex-col items-start gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u.logo!} alt="" className="h-9 w-auto max-w-[140px] object-contain" loading="lazy" />
                    <span className="text-[12.5px] leading-snug text-on-brand-muted">{u.name}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[12px] text-on-brand-muted">Universities named with permission. Not an endorsement or partnership.</p>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
