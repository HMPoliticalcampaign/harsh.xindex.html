export type RegionType = 'State' | 'Union Territory';

export interface AssemblyConstituency {
  id: string;
  name: string;
  reservedCategory?: 'SC' | 'ST';
  isCustom?: boolean;
}

export interface LokSabhaConstituency {
  id: string;
  name: string;
  reservedCategory?: 'SC' | 'ST';
  vidhanSabhas: AssemblyConstituency[];
}

export interface StateOrUT {
  id: string;
  name: string;
  code: string;
  type: RegionType;
  capital: string;
  lokSabhas: LokSabhaConstituency[];
}

export type UrbanBodyType = 'Nagarpalika' | 'Mahanagarpalika';

export interface UrbanLocalBody {
  id: string;
  name: string;
  type: UrbanBodyType;
  wardsCount: number;
}

export interface VillageEntry {
  id: string;
  name: string;
  taluka?: string;
  gramPanchayat?: string;
  boothsCount?: number;
  notes?: string;
  updatedAt: string;
}

export interface VidhanSabhaData {
  unitId: string;
  talukasCount: number;
  zillaPanchayatSeats: number;
  talukaPanchayatSeats: number;
  totalVillagesCount: number;
  nagarpalikasCount: number;
  mahanagarpalikasCount: number;
  urbanWardsCount: number;
  urbanBodies: UrbanLocalBody[];
  villages: VillageEntry[];
  coordinatorName?: string;
  coordinatorPhone?: string;
  updatedAt: string;
}

export interface CustomAssemblyAddition {
  id: string;
  stateId: string;
  lokSabhaId: string;
  name: string;
  reservedCategory?: 'SC' | 'ST';
}

export interface CampaignStorePayload {
  version: 1;
  updatedAt: string;
  vidhanSabhaData: Record<string, VidhanSabhaData>;
  customAssemblies: CustomAssemblyAddition[];
}

export interface AggregatedSummary {
  lokSabhaCount: number;
  vidhanSabhaCount: number;
  talukasCount: number;
  zillaPanchayatSeats: number;
  talukaPanchayatSeats: number;
  totalVillagesCount: number;
  loggedVillagesCount: number;
  nagarpalikasCount: number;
  mahanagarpalikasCount: number;
  urbanWardsCount: number;
  configuredUnitsCount: number;
}
