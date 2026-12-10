export type Option<T extends string> = { value: T; label: string };

/** Puts a «Todas» choice, value 'all', before a filter's options. */
export const withAll = <T extends string>(options: readonly Option<T>[]): Option<'all' | T>[] => [
  { value: 'all', label: 'Todas' },
  ...options,
];
