// The only way screens reach data. Today an in-memory implementation serves the
// sample data; from v0.3 a Dexie (IndexedDB) one will, with the same interface.
// Every method is async so that swap does not touch the screens.

import type {
  Campaign,
  CampaignHarvest,
  Farm,
  FarmDocument,
  Id,
  Share,
  Supply,
  Tree,
  Work,
  WorkWeek,
} from '../../domain/types';

export interface CampaignsRepo {
  current(): Promise<Campaign>;
}

export interface FarmsRepo {
  list(): Promise<Farm[]>;
  get(id: Id): Promise<Farm | undefined>;
}

export interface TreesRepo {
  listByFarm(farmId: Id): Promise<Tree[]>;
  get(id: Id): Promise<Tree | undefined>;
}

export interface WorksRepo {
  /** Newest first. */
  list(filter?: { farmId?: Id }): Promise<Work[]>;
}

export interface WorkLogsRepo {
  /** The week shown in "Partes de trabajo". */
  currentWeek(): Promise<WorkWeek>;
}

export interface SuppliesRepo {
  list(): Promise<Supply[]>;
}

export interface HarvestsRepo {
  byCampaign(campaignId: Id): Promise<CampaignHarvest>;
}

export interface SharesRepo {
  byCampaign(campaignId: Id): Promise<Share[]>;
}

export interface DocumentsRepo {
  list(): Promise<FarmDocument[]>;
}

export interface Repositories {
  campaigns: CampaignsRepo;
  farms: FarmsRepo;
  trees: TreesRepo;
  works: WorksRepo;
  workLogs: WorkLogsRepo;
  supplies: SuppliesRepo;
  harvests: HarvestsRepo;
  shares: SharesRepo;
  documents: DocumentsRepo;
}
