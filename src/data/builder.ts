import type {
  AssemblyConstituency,
  LokSabhaConstituency,
  RegionType,
  StateOrUT,
} from '../types/campaign';

export type RawLokSabha = readonly [string, readonly string[]];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/\((sc|st)\)/gi, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseNameAndReservation(raw: string): {
  name: string;
  reservedCategory?: 'SC' | 'ST';
} {
  const scMatch = /\s*\(SC\)\s*$/i.test(raw);
  const stMatch = /\s*\(ST\)\s*$/i.test(raw);
  const cleanName = raw.replace(/\s*\((SC|ST)\)\s*$/i, '').trim();
  if (scMatch) return { name: cleanName, reservedCategory: 'SC' };
  if (stMatch) return { name: cleanName, reservedCategory: 'ST' };
  return { name: cleanName };
}

export function buildState(
  code: string,
  name: string,
  type: RegionType,
  capital: string,
  rawLokSabhas: readonly RawLokSabha[]
): StateOrUT {
  const stateId = slugify(name);
  const seenLsIds = new Set<string>();

  const lokSabhas: LokSabhaConstituency[] = rawLokSabhas.map(([rawLsName, rawVsList]) => {
    const parsedLs = parseNameAndReservation(rawLsName);
    let lsId = `${stateId}__${slugify(parsedLs.name)}`;
    let counter = 2;
    while (seenLsIds.has(lsId)) {
      lsId = `${stateId}__${slugify(parsedLs.name)}-${counter++}`;
    }
    seenLsIds.add(lsId);

    const seenVsIds = new Set<string>();
    const vidhanSabhas: AssemblyConstituency[] = rawVsList.map((rawVsName) => {
      const parsedVs = parseNameAndReservation(rawVsName);
      let vsId = `${lsId}__${slugify(parsedVs.name)}`;
      let vCounter = 2;
      while (seenVsIds.has(vsId)) {
        vsId = `${lsId}__${slugify(parsedVs.name)}-${vCounter++}`;
      }
      seenVsIds.add(vsId);

      return {
        id: vsId,
        name: parsedVs.name,
        reservedCategory: parsedVs.reservedCategory,
      };
    });

    return {
      id: lsId,
      name: parsedLs.name,
      reservedCategory: parsedLs.reservedCategory,
      vidhanSabhas,
    };
  });

  return {
    id: stateId,
    name,
    code,
    type,
    capital,
    lokSabhas,
  };
}
