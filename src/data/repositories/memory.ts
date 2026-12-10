import { sampleData, type SampleData } from '../sample';
import type { Repositories } from './types';

/** Copies on every read, so no caller can change the shared data by accident. */
const read = async <T>(value: T): Promise<T> => structuredClone(value);

export type SampleRepositories = Omit<Repositories, 'farms' | 'parcels' | 'works' | 'sampleData' | 'backup'>;

/**
 * The data that is still sample data, served from memory until its version of the
 * roadmap moves it to the phone's database: trees (v0.5), work logs and supplies
 * (v0.6), harvests and shares (v0.7) and documents (v0.8).
 */
export function createSampleRepositories(data: SampleData = sampleData): SampleRepositories {
  return {
    campaigns: { current: () => read(data.campaign) },
    trees: {
      listByFarm: (farmId) => read(data.trees.filter((t) => t.farmId === farmId)),
      get: (id) => read(data.trees.find((t) => t.id === id)),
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
