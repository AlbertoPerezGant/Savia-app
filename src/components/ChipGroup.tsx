import { cx } from '../lib/cx';
import type { Option } from '../lib/options';

type ChipGroupProps<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  wrap?: boolean;
  className?: string;
};

/** Single-choice pill buttons, used for filters and quick pickers. */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'sm',
  wrap,
  className,
}: ChipGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className={cx('chip-group', wrap && 'chip-group--wrap', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={cx('chip', size === 'md' && 'chip--md')}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
