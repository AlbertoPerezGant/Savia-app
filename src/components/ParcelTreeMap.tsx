import type { TreeStatus } from '../domain/types';

type ParcelTreeMapProps = {
  base: 'ortho' | 'topo';
  showBoundary: boolean;
  showTrees: boolean;
};

const COLS = [60, 105, 150, 195, 240, 285];
const ROWS = [60, 110, 160, 210];

// Tree status by grid position (column,row); anything not listed is productive.
const exceptions: Record<string, TreeStatus> = {
  '2,1': 'young',
  '3,2': 'young',
  '1,3': 'sick',
};

const fill: Record<TreeStatus, string> = {
  productive: 'var(--olive-800)',
  young: 'var(--status-young-bg)',
  sick: 'var(--brown-600)',
};

/** One parcel with every olive tree drawn as a dot coloured by its status. */
export function ParcelTreeMap({ base, showBoundary, showTrees }: ParcelTreeMapProps) {
  return (
    <div className="map" style={{ background: base === 'ortho' ? 'var(--map-parcel)' : 'var(--map-topo)' }}>
      <svg viewBox="0 0 350 290" role="img" aria-label="Parcela con olivos coloreados por estado">
        <polygon
          points="20,20 330,30 320,270 30,260"
          fill={base === 'ortho' ? 'var(--map-parcel-fill)' : 'var(--cream)'}
          stroke={showBoundary ? 'var(--amber-500)' : 'none'}
          strokeWidth="3"
          strokeDasharray="8 5"
        />
        {showTrees && (
          <>
            {ROWS.map((cy, r) =>
              COLS.map((cx, c) => {
                const status = exceptions[`${c},${r}`] ?? 'productive';
                return (
                  <circle
                    key={`${c},${r}`}
                    cx={cx}
                    cy={cy}
                    r="9"
                    fill={fill[status]}
                    stroke={status === 'young' ? 'var(--olive-800)' : undefined}
                    strokeWidth={status === 'young' ? 2 : undefined}
                  />
                );
              }),
            )}
            {/* Selected tree */}
            <circle cx="195" cy="160" r="15" fill="none" stroke="var(--ink)" strokeWidth="3" />
          </>
        )}
      </svg>
    </div>
  );
}
