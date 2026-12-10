// Savia's domain model. Plain data only: amounts are integers (cents, kg, m²),
// dates are ISO strings and ids are UUIDs created on the client. Formatting for
// the UI lives in src/lib/format.ts.

export type Id = string;
/** "YYYY-MM-DD" */
export type IsoDate = string;
/** "YYYY-MM" */
export type IsoMonth = string;
/** Money in euro cents. */
export type Cents = number;

/** An olive campaign runs from 1 October to 30 September. */
export type Campaign = {
  id: Id;
  startYear: number;
};

export type Irrigation = 'dry' | 'irrigated';

/** In a household, admins invite people and manage roles; members use the app. */
export type Role = 'admin' | 'member';

export type Parcel = {
  id: Id;
  farmId: Id;
  name: string;
  areaM2: number;
  treeCount: number;
  variety?: string;
  irrigation?: Irrigation;
  /** Part of the sample data, which can be cleared from Ajustes. */
  sample?: boolean;
};

export type TreeStatus = 'productive' | 'young' | 'sick';

export type Farm = {
  id: Id;
  name: string;
  parcels: Parcel[];
  /** Trees per status across the farm, when they have been counted. */
  treeStatusCounts?: Record<TreeStatus, number>;
  sample?: boolean;
};

export type TreeEventKind = 'harvest' | 'treatment' | 'pruning' | 'incident';

export type TreeEvent = {
  id: Id;
  title: string;
  date: IsoDate;
  kind: TreeEventKind;
  /** Harvested weight, for harvest events. */
  kg?: number;
  note?: string;
};

export type Tree = {
  id: Id;
  farmId: Id;
  parcelId: Id;
  number: number;
  row: number;
  status: TreeStatus;
  plantedYear?: number;
  trunkCm?: number;
  code?: string;
  history?: TreeEvent[];
};

export type WorkType = 'pruning' | 'fertilizing' | 'treatment' | 'irrigation' | 'harvest';

/** Where a work was done: a whole parcel, or a range of its rows. */
export type WorkScope = {
  farmId: Id;
  parcelId: Id;
  rows?: { from: number; to: number };
};

export type Work = {
  id: Id;
  title: string;
  type: WorkType;
  date: IsoDate;
  scope: WorkScope;
  costCents: Cents;
  notes?: string;
  sample?: boolean;
};

/** Hours one worker spent on a work. */
export type WorkLog = {
  id: Id;
  worker: string;
  date: IsoDate;
  hours: number;
  amountCents: Cents;
  workType: WorkType;
  scope: WorkScope;
};

export type WorkWeek = {
  start: IsoDate;
  end: IsoDate;
  logs: WorkLog[];
};

export type Supply = {
  id: Id;
  name: string;
  unit: 'kg' | 'L';
  stock: number;
  minimum: number;
  /** Size of the store or tank, used to draw the stock level. */
  capacity: number;
  expires?: IsoMonth;
};

/** A parcel's results in one campaign. */
export type ParcelHarvest = {
  id: Id;
  campaignId: Id;
  parcelId: Id;
  harvestKg: number;
  incomeCents: Cents;
  expenseCents: Cents;
};

export type CampaignHarvest = {
  campaignId: Id;
  oilLitres: number;
  parcels: ParcelHarvest[];
};

/** A family member's share of the margin, in percent. */
export type Share = {
  id: Id;
  campaignId: Id;
  member: string;
  percent: number;
};

export type FarmDocument = {
  id: Id;
  name: string;
  /** null when the document never expires. */
  expires: IsoDate | null;
  /** No farm means every farm. */
  scope: { farmId?: Id; parcelId?: Id };
  file: 'pdf' | 'photo';
};
