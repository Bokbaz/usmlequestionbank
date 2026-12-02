"use client";

import { useEffect } from "react";
import { claimGuestDaily } from "@/lib/daily/guest";
import { createClient } from "@/lib/supabase/client";

export function ClaimResult() {
  useEffect(() => { void claimGuestDaily(createClient()); }, []);
  return null;
}
