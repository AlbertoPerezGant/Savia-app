import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Badge } from '../components/Badge';
import { ChipGroup } from '../components/ChipGroup';
import { PageTitle } from '../components/PageTitle';
import { useQuery } from '../data/useQuery';
import { farmTreeCount } from '../domain/farms';
import { treeStatusCountLabel, treeStatusLabel, treeStatusTone } from '../domain/labels';
import type { Farm, TreeStatus } from '../domain/types';
import { formatCount } from '../lib/format';

const statuses: TreeStatus[] = ['productive', 'young', 'sick'];

/** "530 olivos · 480 productivos · 30 jóvenes · 20 enfermos" */
function treeSummary(farm: Farm): string | undefined {
  const counts = farm.treeStatusCounts;
  if (!counts) return undefined;
  return [
    formatCount(farmTreeCount(farm), 'olivo', 'olivos'),
    ...statuses.map((s) => formatCount(counts[s], ...treeStatusCountLabel[s])),
  ].join(' · ');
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
  const options = [{ value: 'all', label: 'Todas' }, ...farm.parcels.map((p) => ({ value: p.id, label: p.name }))];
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
          <Link
            key={t.id}
            to={`/fincas/${farm.id}/olivos/${t.id}`}
            className="nav-row"
            style={{ height: 60, fontWeight: 400 }}
          >
            <span>
              <b>Olivo nº {t.number}</b>
              <span className="nav-row__subtitle">
                {parcelName(t.parcelId)} · Fila {t.row}
              </span>
            </span>
            <Badge tone={treeStatusTone[t.status]}>{treeStatusLabel[t.status]}</Badge>
          </Link>
        ))}
      </div>
      {visible.length === 0 && <p className="empty">Todavía no hay olivos registrados aquí.</p>}
    </>
  );
}
