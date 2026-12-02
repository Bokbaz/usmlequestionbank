import { PracticeLanding, practiceMetadata } from "@/components/marketing/practice-landing";

export const revalidate = 3600;

export const metadata = practiceMetadata("step1");

export default function FreeStep1PracticeTestPage() {
  return <PracticeLanding variant="step1" />;
}
