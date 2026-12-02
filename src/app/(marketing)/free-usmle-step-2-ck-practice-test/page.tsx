import { PracticeLanding, practiceMetadata } from "@/components/marketing/practice-landing";

export const revalidate = 3600;

export const metadata = practiceMetadata("step2ck");

export default function FreeStep2PracticeTestPage() {
  return <PracticeLanding variant="step2ck" />;
}
