import type { SupabaseClient } from "@supabase/supabase-js";

// Finished free practice blocks waiting to be saved to an account. The browser keeps each block's
// id and secret token; after sign-in or sign-up practice_claim() copies the block into the
// student's history as a completed test (see supabase/migrations/20261202190000_free_practice.sql).

const KEY = "argonaut.practicePending";
const MAX = 5;

type Pending = { id: string; token: string; at: number };

function read(): Pending[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
    return Array.isArray(raw) ? raw.filter((p): p is Pending => typeof p?.id === "string" && typeof p?.token === "string") : [];
  } catch {
    return [];
  }
}

function write(list: Pending[]) {
  try {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX)));
    else localStorage.removeItem(KEY);
  } catch {}
}

export function rememberPractice(id: string, token: string) {
  write([...read().filter((p) => p.id !== id), { id, token, at: Date.now() }]);
}

export function hasPendingPractice() {
  return read().length > 0;
}

/** Save every finished guest block to the signed-in account. Returns how many were saved. */
export async function claimGuestPractice(supabase: SupabaseClient): Promise<{ saved: number; testId: string | null }> {
  const pending = read();
  if (!pending.length) return { saved: 0, testId: null };
  let saved = 0;
  let testId: string | null = null;
  const keep: Pending[] = [];
  for (const p of pending) {
    const { data, error } = await supabase.rpc("practice_claim", { p_session: p.id, p_token: p.token });
    if (error) {
      // Network or auth hiccup: try again next time.
      keep.push(p);
      continue;
    }
    const r = data as { claimed?: boolean; test_id?: string | null; reason?: string } | null;
    if (r?.claimed) {
      saved += 1;
      testId = r.test_id ?? testId;
    } else if (r?.reason === "not_completed") {
      keep.push(p);
    }
  }
  write(keep);
  return { saved, testId };
}
