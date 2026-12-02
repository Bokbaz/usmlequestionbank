import "server-only";
import { getHubData } from "./content";
import { HUBS, hubIndexable, type Hub } from "./hubs";

export type HubStatus = { hub: Hub; total: number; free: number; indexable: boolean };

// Live counts and the publication decision for every subject page. Used by the sitemap, the
// footer, llms.txt and the subject index so they only ever link to pages that pass the rule.
export async function getHubStatuses(): Promise<HubStatus[]> {
  return Promise.all(
    HUBS.map(async (hub) => {
      const d = await getHubData(hub.filter);
      return { hub, total: d.total, free: d.free, indexable: hubIndexable(hub, d) };
    }),
  );
}

export async function indexableHubs(): Promise<HubStatus[]> {
  return (await getHubStatuses()).filter((s) => s.indexable);
}
