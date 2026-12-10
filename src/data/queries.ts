import { findParcel } from '../domain/farms';
import type { Repositories } from './repositories/types';

/**
 * The current campaign's harvest, with the farms to name its parcels. For useQuery.
 * Only parcels that still exist count: once the sample farms are cleared, their
 * sample harvest no longer shows up in dashboards, profitability or shares.
 */
export async function currentHarvest(r: Repositories) {
  const [campaign, farms] = await Promise.all([r.campaigns.current(), r.farms.list()]);
  const harvest = await r.harvests.byCampaign(campaign.id);
  const parcels = harvest.parcels.filter((h) => findParcel(farms, h.parcelId));
  return { campaign, farms, harvest: { ...harvest, parcels } };
}
