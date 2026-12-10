type ProgressBarProps = { value: number; color?: string; label?: string };

export function ProgressBar({ value, color, label }: ProgressBarProps) {
  return (
    <div
      className="progress"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <i className="progress__fill" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}
