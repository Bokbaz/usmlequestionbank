"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

// The player reads the in-progress block from sessionStorage on its first render, so it runs in
// the browser only; the server sends this loading state.
export const GuestPracticeLoader = dynamic(() => import("./guest-practice").then((m) => m.GuestPractice), {
  ssr: false,
  loading: () => (
    <div className="grid min-h-svh place-items-center bg-bg">
      <p className="flex items-center gap-2 text-[15px] text-muted">
        <Loader2 className="size-5 animate-spin" aria-hidden /> Picking your questions…
      </p>
    </div>
  ),
});
