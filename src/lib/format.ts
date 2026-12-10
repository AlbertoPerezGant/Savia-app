// Spanish (Spain) formatting for everything the UI shows. Data stays numeric
// (cents, kg, m², ISO dates); these helpers turn it into text at render time.
//
// Thousands are always grouped ("4.200 €"), as in the design. Intl's es-ES
// locale leaves four-digit numbers ungrouped, so grouping is done by hand.

import type { Cents, IsoDate, IsoMonth } from '../domain/types';

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** 18400 → "18.400"; formatNumber(4.2, 1) → "4,2". */
export function formatNumber(value: number, decimals = 0): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const [whole, fraction] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = value < 0 && Number(fixed) !== 0 ? '-' : '';
  return sign + (fraction ? `${grouped},${fraction}` : grouped);
}

/** 42000 m² → "4,2 ha". */
export const formatArea = (m2: number) => `${formatNumber(m2 / 10_000, 1)} ha`;

/** 18400 → "18.400 kg". */
export const formatKg = (kg: number) => `${formatNumber(kg)} kg`;

/** 3600 → "3.600 L". */
export const formatLitres = (litres: number) => `${formatNumber(litres)} L`;

/** Whole euros without decimals ("180 €"), otherwise two ("96,50 €"). */
export const formatMoney = (cents: Cents) => `${formatNumber(cents / 100, cents % 100 === 0 ? 0 : 2)} €`;

/** A price per unit: formatRate(97292, 'ha') → "973 €/ha"; formatRate(21, 'kg', 2) → "0,21 €/kg". */
export const formatRate = (cents: number, unit: string, decimals = 0) =>
  `${formatNumber(cents / 100, decimals)} €/${unit}`;

/** 40 → "40 %". */
export const formatPercent = (value: number) => `${formatNumber(value)} %`;

/** 8 → "8 h"; 7.5 → "7,5 h". */
export const formatHours = (hours: number) => `${formatNumber(hours, Number.isInteger(hours) ? 0 : 1)} h`;

/** "2026-12-07" → "07/12/2026". */
export function formatDate(date: IsoDate): string {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

/** "2028-03" → "03/2028". */
export function formatMonth(month: IsoMonth): string {
  const [year, mm] = month.split('-');
  return `${mm}/${year}`;
}

/** 2026 → "2026/27". */
export const formatCampaign = (startYear: number) => `${startYear}/${String((startYear + 1) % 100).padStart(2, '0')}`;

/** "Semana del 1 al 7 de diciembre", or "…del 29 de noviembre al 5 de diciembre" across months. */
export function formatWeek(start: IsoDate, end: IsoDate): string {
  const [, startMonth, startDay] = start.split('-').map(Number);
  const [, endMonth, endDay] = end.split('-').map(Number);
  const from = startMonth === endMonth ? `${startDay}` : `${startDay} de ${MONTHS[startMonth - 1]}`;
  return `Semana del ${from} al ${endDay} de ${MONTHS[endMonth - 1]}`;
}

/** formatCount(2, 'parcela', 'parcelas') → "2 parcelas". */
export const formatCount = (n: number, singular: string, plural: string) =>
  `${formatNumber(n)} ${n === 1 ? singular : plural}`;

/** 2026 → "Campaña 2026/27". */
export const formatCampaignName = (startYear: number) => `Campaña ${formatCampaign(startYear)}`;

/** Joins the parts that are set with « · »: formatDetails(['4,2 ha', undefined, 'Picual']) → "4,2 ha · Picual". */
export const formatDetails = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' · ');

/** Up to `decimals` decimals, without trailing zeros, for editing: 4.2 → "4,2"; 10 → "10". */
export function formatDecimal(value: number, decimals: number): string {
  const text = formatNumber(value, decimals);
  return text.includes(',') ? text.replace(/,?0+$/, '') : text;
}
