import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Badge } from '../components/Badge';
import { ChipGroup } from '../components/ChipGroup';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { useQuery } from '../data/useQuery';
import { farmTreeCount } from '../domain/farms';
import { treeStatusCountLabel, treeStatusLabel, treeStatusTone } from '../domain/labels';
import type { Farm, TreeStatus } from '../domain/types';
import { formatCount, formatDetails } from '../lib/format';
import { withAll } from '../lib/options';

const statuses: TreeStatus[] = ['productive', 'young', 'sick'];

/** "530 olivos · 480 productivos · 30 jóvenes · 20 enfermos" */
function treeSummary(farm: Farm): string | undefined {
  const counts = farm.treeStatusCounts;
  if (!counts) return undefined;
  return formatDetails([
    formatCount(farmTreeCount(farm), 'olivo', 'olivos'),
    ...statuses.map((s) => formatCount(counts[s], ...treeStatusCountLabel[s])),
  ]);
}

export function Trees() {
  const { farmId = '' } = useParams();
  const data = useQuery(
    async (r) => {
      const [farm, trees] = await Promise.all([r.farms.get(farmId), r.trees.listByFarm(farmId)]);
      return { farm, trees };
    },
    [farmId],
  );
  const [parcel, setParcel] = useState('all');
  if (!data) return null;
  const { farm, trees } = data;
  if (!farm) return <Navigate to="/fincas" replace />;

  const parcelName = (id: string) => farm.parcels.find((p) => p.id === id)?.name ?? '';
  const visible = trees.filter((t) => parcel === 'all' || t.parcelId === parcel);
  const options = withAll(farm.parcels.map((p) => ({ value: p.id, label: p.name })));
  const summary = treeSummary(farm);

  return (
    <>
      <PageTitle back={{ to: `/fincas/${farm.id}`, label: `Finca ${farm.name}` }} title="Olivos" />
      <ChipGroup
        label="Filtrar por parcela"
        options={options}
        value={parcel}
        onChange={setParcel}
        className="toolbar"
      />
      {summary && (
        <p className="muted" style={{ padding: '10px 20px 6px' }}>
          {summary} (datos de ejemplo)
        </p>
      )}
      <div className="stack stack--tight stack--flush-top">
        {visible.map((t) => (
          <NavRow
            key={t.id}
            to={`/fincas/${farm.id}/olivos/${t.id}`}
            title={<b>Olivo nº {t.number}</b>}
            subtitle={`${parcelName(t.parcelId)} · Fila ${t.row}`}
            aside={<Badge tone={treeStatusTone[t.status]}>{treeStatusLabel[t.status]}</Badge>}
          />
        ))}
      </div>
      {visible.length === 0 && <p className="empty">Todavía no hay olivos registrados aquí.</p>}
    </>
  );
}
