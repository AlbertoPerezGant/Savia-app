import type { Supply } from './types';

/** Stock as a percentage of the store's capacity, 0–100. */
export const stockLevel = (supply: Supply) =>
  supply.capacity > 0 ? Math.min(100, Math.max(0, Math.round((supply.stock / supply.capacity) * 100))) : 0;

export const isBelowMinimum = (supply: Supply) => supply.stock < supply.minimum;
