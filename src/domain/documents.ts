import { daysBetween } from '../lib/dates';
import type { FarmDocument, IsoDate } from './types';

/** Days of notice before a document expires. */
export const EXPIRY_NOTICE_DAYS = 60;

/** True when the document expires today or within the notice period. */
export function isExpiringSoon(document: FarmDocument, today: IsoDate, noticeDays = EXPIRY_NOTICE_DAYS): boolean {
  if (!document.expires) return false;
  const days = daysBetween(today, document.expires);
  return days >= 0 && days < noticeDays;
}
