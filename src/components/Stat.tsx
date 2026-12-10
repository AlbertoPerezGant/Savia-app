import type { ReactNode } from 'react';

type StatProps = {
  label: string;
  value: ReactNode;
  color?: string;
  size?: number;
  /** Label above the value (dashboards) rather than below it (farm summary). */
  labelFirst?: boolean;
};

export function Stat({ label, value, color, size, labelFirst }: StatProps) {
  const valueEl = (
    <div className="stat__value" style={{ color, fontSize: size }}>
      {value}
    </div>
  );
  const labelEl = <div className={labelFirst ? 'muted' : 'stat__label'}>{label}</div>;
  return (
    <div>
      {labelFirst ? labelEl : valueEl}
      {labelFirst ? valueEl : labelEl}
    </div>
  );
}
