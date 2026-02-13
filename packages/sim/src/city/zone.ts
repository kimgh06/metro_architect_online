import type { ZoneType } from '../core/types';

/** Zone display names */
export const ZONE_NAMES: Record<ZoneType, string> = {
  R: 'Residential',
  C: 'Commercial',
  I: 'Industrial',
  empty: 'Empty',
};

/** Whether a zone generates outbound commuters */
export function isOriginZone(zone: ZoneType): boolean {
  return zone === 'R';
}

/** Whether a zone attracts commuters */
export function isDestinationZone(zone: ZoneType): boolean {
  return zone === 'C' || zone === 'I';
}
