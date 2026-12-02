import { PracticeLanding, practiceMetadata } from "@/components/marketing/practice-landing";

export const revalidate = 3600;

export const metadata = practiceMetadata("all");

export default function FreePracticeTestPage() {
  return <PracticeLanding variant="all" />;
}
