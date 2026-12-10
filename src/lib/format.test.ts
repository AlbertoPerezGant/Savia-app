import { describe, expect, it } from 'vitest';
import {
  formatArea,
  formatCampaign,
  formatCampaignName,
  formatCount,
  formatDate,
  formatHours,
  formatKg,
  formatLitres,
  formatMoney,
  formatMonth,
  formatNumber,
  formatPercent,
  formatRate,
  formatWeek,
} from './format';

describe('formatNumber', () => {
  it('groups thousands with a dot, four-digit numbers included', () => {
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(4200)).toBe('4.200');
    expect(formatNumber(1234567)).toBe('1.234.567');
  });

  it('uses a decimal comma', () => {
    expect(formatNumber(4.2, 1)).toBe('4,2');
    expect(formatNumber(1500.5, 2)).toBe('1.500,50');
  });

  it('keeps the sign, but not on a value that rounds to zero', () => {
    expect(formatNumber(-1500)).toBe('-1.500');
    expect(formatNumber(-0.004, 2)).toBe('0,00');
  });
});

describe('units', () => {
  it('formats areas in hectares from m²', () => {
    expect(formatArea(42_000)).toBe('4,2 ha');
    expect(formatArea(73_000)).toBe('7,3 ha');
  });

  it('formats weight, volume, hours and percentages', () => {
    expect(formatKg(18_400)).toBe('18.400 kg');
    expect(formatLitres(3600)).toBe('3.600 L');
    expect(formatHours(8)).toBe('8 h');
    expect(formatHours(7.5)).toBe('7,5 h');
    expect(formatPercent(40)).toBe('40 %');
  });
});

describe('money', () => {
  it('drops decimals for whole euros', () => {
    expect(formatMoney(18_000)).toBe('180 €');
    expect(formatMoney(383_500)).toBe('3.835 €');
  });

  it('shows cents otherwise', () => {
    expect(formatMoney(9650)).toBe('96,50 €');
  });

  it('formats rates per unit', () => {
    expect(formatRate(97_292, 'ha')).toBe('973 €/ha');
    expect(formatRate(20.8, 'kg', 2)).toBe('0,21 €/kg');
  });
});

describe('dates', () => {
  it('formats ISO dates and months', () => {
    expect(formatDate('2026-12-07')).toBe('07/12/2026');
    expect(formatMonth('2028-03')).toBe('03/2028');
  });

  it('formats campaigns', () => {
    expect(formatCampaign(2026)).toBe('2026/27');
    expect(formatCampaign(2099)).toBe('2099/00');
    expect(formatCampaignName(2026)).toBe('Campaña 2026/27');
  });

  it('formats weeks within and across months', () => {
    expect(formatWeek('2026-12-01', '2026-12-07')).toBe('Semana del 1 al 7 de diciembre');
    expect(formatWeek('2026-11-29', '2026-12-05')).toBe('Semana del 29 de noviembre al 5 de diciembre');
  });
});

describe('formatCount', () => {
  it('picks singular or plural', () => {
    expect(formatCount(1, 'parcela', 'parcelas')).toBe('1 parcela');
    expect(formatCount(2, 'parcela', 'parcelas')).toBe('2 parcelas');
    expect(formatCount(1200, 'olivo', 'olivos')).toBe('1.200 olivos');
  });
});
