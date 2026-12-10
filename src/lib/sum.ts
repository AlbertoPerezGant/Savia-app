/** Adds up one numeric field of a list: sumBy(logs, (l) => l.hours). */
export const sumBy = <T>(items: readonly T[], pick: (item: T) => number) =>
  items.reduce((total, item) => total + pick(item), 0);
