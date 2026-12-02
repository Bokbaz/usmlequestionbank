import type { ExamKey } from "@/lib/exams";

export function dailyPracticePath({ exam, system, reference, harder = false }: {
  exam: ExamKey; system: string; reference: string; harder?: boolean;
}) {
  const params = new URLSearchParams({ exam, system, reference });
  if (harder) params.set("harder", "1");
  return `/study/daily-practice?${params}`;
}

export function welcomeDestination(requested: unknown) {
  return typeof requested === "string" && requested.startsWith("/study/daily-practice?")
    ? requested
    : "/dashboard";
}
