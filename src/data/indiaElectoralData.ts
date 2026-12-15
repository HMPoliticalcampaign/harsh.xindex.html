import type { StateOrUT } from '../types/campaign';
import { centralStatesData } from './regions/central';
import { eastStatesData } from './regions/east';
import { maharashtraData } from './regions/maharashtra';
import { northStatesData } from './regions/north';
import { northeastStatesData } from './regions/northeast';
import { southApTgData } from './regions/south_ap_tg';
import { southKaKlTnData } from './regions/south_ka_kl_tn';
import { unionTerritoriesData } from './regions/uts';
import { uttarPradeshData } from './regions/uttar_pradesh';
import { westStatesData } from './regions/west';
import { westBengalData } from './regions/west_bengal';

const rawAllRegions: StateOrUT[] = [
  ...southApTgData,
  ...northeastStatesData,
  ...eastStatesData,
  ...centralStatesData,
  ...westStatesData,
  ...northStatesData,
  ...southKaKlTnData,
  maharashtraData,
  uttarPradeshData,
  westBengalData,
  ...unionTerritoriesData,
];

const statesList = rawAllRegions
  .filter((r) => r.type === 'State')
  .sort((a, b) => a.name.localeCompare(b.name));

const utsList = rawAllRegions
  .filter((r) => r.type === 'Union Territory')
  .sort((a, b) => a.name.localeCompare(b.name));

export const INDIA_ELECTORAL_DATA: StateOrUT[] = [...statesList, ...utsList];

export const INDIA_STATES: StateOrUT[] = statesList;
export const INDIA_UTS: StateOrUT[] = utsList;
