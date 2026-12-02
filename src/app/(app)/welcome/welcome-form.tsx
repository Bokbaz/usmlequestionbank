"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight } from "lucide-react";
import { updateProfile } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";

export function WelcomeForm({ next }: { next: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      const exam = new FormData(event.currentTarget).get("exam");
      if (exam !== "step1" && exam !== "step2ck") return;
      setError(undefined);
      start(async () => {
        const result = await updateProfile({ target_exam: exam, onboarded: true });
        if (result.error) setError(result.error);
        else router.replace(next);
      });
    }}>
      <fieldset disabled={pending}>
        <legend className="mb-3 text-[15px] font-semibold">Your exam</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {([["step1", "Step 1", "Foundational sciences"], ["step2ck", "Step 2 CK", "Clinical knowledge"]] as const).map(([exam, name, description]) => (
            <label key={exam} className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-border bg-surface p-4 has-checked:border-brand-strong has-checked:bg-brand-soft">
              <input type="radio" name="exam" value={exam} required className="mt-1 size-4 accent-brand" />
              <span>
                <span className="block font-semibold">{name}</span>
                <span className="text-sm text-muted">{description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p role="alert" className="mt-4 text-sm text-incorrect">{error}</p>}
      <Button type="submit" size="lg" loading={pending} className="mt-6">
        Continue <ArrowRight className="size-4" aria-hidden />
      </Button>
    </form>
  );
}
