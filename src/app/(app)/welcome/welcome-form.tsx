import { ArrowRight } from "lucide-react";
import { SubmitButton } from "@/components/ui/submit-button";
import { completeWelcome } from "./actions";

export function WelcomeForm({ next, error }: { next: string; error?: string }) {
  return (
    <form action={completeWelcome}>
      <input type="hidden" name="next" value={next} />
      <fieldset>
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
      <SubmitButton size="lg" className="mt-6">
        Continue <ArrowRight className="size-4" aria-hidden />
      </SubmitButton>
    </form>
  );
}
