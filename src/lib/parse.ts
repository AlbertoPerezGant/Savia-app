// Reads what people type in Spanish format back into numbers and ISO dates.
// The inverse of format.ts. Invalid input gives NaN or '', for zod to reject
// with a message.

import type { IsoDate } from '../domain/types';

/** "4,2" → 4.2; "1.234,5" → 1234.5; "" → undefined; "abc" → NaN. */
export function parseDecimal(text: string): number | undefined {
  const clean = text.trim().replace(/\s/g, '');
  if (!clean) return undefined;
  if (!/^-?[\d.]*,?\d*$/.test(clean)) return NaN;
  const [whole, fraction = ''] = clean.split(',');
  // Dots are thousands separators only in groups of three ("1.234"); a lone "4.2" means 4,2.
  const wholeDigits = /^-?\d{1,3}(\.\d{3})+$/.test(whole) ? whole.replace(/\./g, '') : whole;
  const value = Number(`${wholeDigits}${fraction ? `.${fraction}` : ''}`);
  return clean === ',' || clean === '-' ? NaN : value;
}

/** "180" or "96,50" € → cents (18000, 9650). */
export function parseMoney(text: string): number | undefined {
  const euros = parseDecimal(text);
  return euros === undefined ? undefined : Math.round(euros * 100);
}

/** "4,2" ha → m² (42000). */
export function parseHectares(text: string): number | undefined {
  const ha = parseDecimal(text);
  return ha === undefined ? undefined : Math.round(ha * 10_000);
}

/** "310" → 310; decimals and text → NaN. */
export function parseInteger(text: string): number | undefined {
  const value = parseDecimal(text);
  return value === undefined || Number.isInteger(value) ? value : NaN;
}

/** "07/12/2026" or "7/12/2026" → "2026-12-07"; '' when it is not a real date. */
export function parseDate(text: string): IsoDate {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return '';
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return '';
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
