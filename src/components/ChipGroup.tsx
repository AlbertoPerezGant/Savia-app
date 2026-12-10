type ChipGroupProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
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
    <div
      role="group"
      aria-label={label}
      className={['chip-group', wrap && 'chip-group--wrap', className].filter(Boolean).join(' ')}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`chip${size === 'md' ? ' chip--md' : ''}`}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
