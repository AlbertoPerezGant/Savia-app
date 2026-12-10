// The only way screens reach data. Farms, parcels and works live in the phone's
// database (local.ts); the rest is still sample data served from memory
// (memory.ts) until its version of the roadmap. Every method is async, so a screen
// does not care which one answers.

import type { FarmInput, ParcelInput, WorkInput } from '../../domain/schemas';
import type {
  Campaign,
  CampaignHarvest,
  Farm,
  FarmDocument,
  Id,
  Parcel,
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
  /** In the order they were added, each with its parcels. */
  list(): Promise<Farm[]>;
  get(id: Id): Promise<Farm | undefined>;
  /** Returns the new farm's id. */
  create(input: FarmInput): Promise<Id>;
  update(id: Id, input: FarmInput): Promise<void>;
}

export interface ParcelsRepo {
  get(id: Id): Promise<Parcel | undefined>;
  /** Returns the new parcel's id. */
  create(farmId: Id, input: ParcelInput): Promise<Id>;
  update(id: Id, input: ParcelInput): Promise<void>;
}

export interface TreesRepo {
  listByFarm(farmId: Id): Promise<Tree[]>;
  get(id: Id): Promise<Tree | undefined>;
}

export interface WorksRepo {
  /** Newest first. */
  list(filter?: { farmId?: Id }): Promise<Work[]>;
  /** Saves the work and its photos; returns the new work's id. */
  create(input: WorkInput): Promise<Id>;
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

export interface SampleDataRepo {
  /** Whether any sample farm is still in the database. */
  exists(): Promise<boolean>;
  /** Deletes the sample farms, their parcels and every work done on them. */
  clear(): Promise<void>;
}

export type BackupCounts = { farms: number; parcels: number; works: number; photos: number };

export interface BackupRepo {
  /** Everything in the phone's database, as JSON-ready data (photos as data URLs). */
  export(): Promise<unknown>;
  /** Adds or replaces rows by id; deletes nothing. Throws if the file is not a Savia copy. */
  import(backup: unknown): Promise<BackupCounts>;
}

export interface Repositories {
  campaigns: CampaignsRepo;
  farms: FarmsRepo;
  parcels: ParcelsRepo;
  trees: TreesRepo;
  works: WorksRepo;
  workLogs: WorkLogsRepo;
  supplies: SuppliesRepo;
  harvests: HarvestsRepo;
  shares: SharesRepo;
  documents: DocumentsRepo;
  sampleData: SampleDataRepo;
  backup: BackupRepo;
}
