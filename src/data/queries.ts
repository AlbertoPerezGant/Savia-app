import type { Repositories } from './repositories/types';

/** The current campaign's harvest, with the farms to name its parcels. For useQuery. */
export async function currentHarvest(r: Repositories) {
  const [campaign, farms] = await Promise.all([r.campaigns.current(), r.farms.list()]);
  const harvest = await r.harvests.byCampaign(campaign.id);
  return { campaign, farms, harvest };
}
