"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { claimGuestPractice } from "@/lib/practice/guest";
import { createClient } from "@/lib/supabase/client";

// Saves free practice blocks finished before signing up (Google sign-in and email confirmation
// land here without passing through the login form). Does nothing when none are waiting.
export function ClaimPractice() {
  useEffect(() => {
    void claimGuestPractice(createClient()).then((r) => {
      if (r.saved) toast.success(r.saved === 1 ? "Your free practice test is saved to your account." : `${r.saved} free practice tests are saved to your account.`);
    });
  }, []);
  return null;
}
