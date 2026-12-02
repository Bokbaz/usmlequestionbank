import Link from "next/link";
import { SignupCarousel } from "@/components/auth/signup-carousel";
import { Logo } from "@/components/brand/logo";

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh grid-rows-[minmax(min-content,1fr)_auto] lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:grid-rows-1">
      <main className="flex min-w-0 flex-col bg-surface">
        <div className="flex h-14 shrink-0 items-center px-5 lg:px-10">
          <Link href="/" aria-label="Argonaut USMLE home">
            <Logo />
          </Link>
        </div>
        <div className="flex flex-1 justify-center px-5 pb-7 pt-2 lg:items-center lg:pb-6">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </main>

      <aside className="on-signal flex min-w-0 flex-col justify-center overflow-hidden bg-brand py-8 text-on-brand sm:py-10" aria-label="Argonaut students">
        <SignupCarousel />
      </aside>
    </div>
  );
}
