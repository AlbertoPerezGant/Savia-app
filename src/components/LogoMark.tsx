type LogoMarkProps = {
  size: number;
  /** Fill of the sap drop. */
  drop: string;
  /** Fill of the olive leaf cut out of the drop — usually the surface behind it. */
  leaf: string;
  label?: string;
};

/** Savia's symbol: a drop of sap with an olive leaf and an amber vein. */
export function LogoMark({ size, drop, leaf, label }: LogoMarkProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" {...a11y}>
      <path d="M60 8 C60 8 100 50 100 76 A40 40 0 0 1 20 76 C20 50 60 8 60 8 Z" fill={drop} />
      <path d="M60 102 C46 90 44 66 60 46 C76 66 74 90 60 102 Z" fill={leaf} />
      <path d="M60 98 L60 60" stroke="var(--amber-500)" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}
