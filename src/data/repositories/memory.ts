import { sampleData, type SampleData } from '../sample';
import type { Repositories } from './types';

/** Copies on every read, so no caller can change the shared data by accident. */
const read = async <T>(value: T): Promise<T> => structuredClone(value);

/** Repositories backed by plain objects: the sample data by default, or test fixtures. */
export function createMemoryRepositories(data: SampleData = sampleData): Repositories {
  return {
    campaigns: { current: () => read(data.campaign) },
    farms: {
      list: () => read(data.farms),
      get: (id) => read(data.farms.find((f) => f.id === id)),
    },
    trees: {
      listByFarm: (farmId) => read(data.trees.filter((t) => t.farmId === farmId)),
      get: (id) => read(data.trees.find((t) => t.id === id)),
    },
    works: {
      list: (filter = {}) =>
        read(
          data.works
            .filter((w) => !filter.farmId || w.scope.farmId === filter.farmId)
            .sort((a, b) => b.date.localeCompare(a.date)),
        ),
    },
    workLogs: { currentWeek: () => read(data.workWeek) },
    supplies: { list: () => read(data.supplies) },
    harvests: {
      byCampaign: (campaignId) =>
        read(data.harvest.campaignId === campaignId ? data.harvest : { campaignId, oilLitres: 0, parcels: [] }),
    },
    shares: { byCampaign: (campaignId) => read(data.shares.filter((s) => s.campaignId === campaignId)) },
    documents: { list: () => read(data.documents) },
  };
}
