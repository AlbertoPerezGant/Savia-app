import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Badge } from '../components/Badge';
import { ChipGroup } from '../components/ChipGroup';
import { PageTitle } from '../components/PageTitle';
import { findFarm, treeBadgeTone, treeStatusLabel, treeSummary, trees } from '../data/sample';

export function Trees() {
  const farm = findFarm(useParams().farmId);
  const [parcel, setParcel] = useState('all');
  if (!farm) return <Navigate to="/fincas" replace />;

  const parcelName = (id: string) => farm.parcels.find((p) => p.id === id)?.name ?? '';
  const visible = trees.filter((t) => t.farmId === farm.id && (parcel === 'all' || t.parcelId === parcel));
  const options = [{ value: 'all', label: 'Todas' }, ...farm.parcels.map((p) => ({ value: p.id, label: p.name }))];

  return (
    <>
      <PageTitle back={{ to: `/fincas/${farm.id}`, label: `Finca ${farm.name}` }} title="Olivos" />
      <ChipGroup label="Filtrar por parcela" options={options} value={parcel} onChange={setParcel} className="toolbar" />
      {treeSummary[farm.id] && (
        <p className="muted" style={{ padding: '10px 20px 6px' }}>
          {treeSummary[farm.id]}
        </p>
      )}
      <div className="stack stack--tight" style={{ paddingTop: 0 }}>
        {visible.map((t) => (
          <Link key={t.id} to={`/fincas/${farm.id}/olivos/${t.id}`} className="nav-row" style={{ height: 60, fontWeight: 400 }}>
            <span>
              <b>Olivo nº {t.number}</b>
              <span className="nav-row__subtitle">
                {parcelName(t.parcelId)} · Fila {t.row}
              </span>
            </span>
            <Badge tone={treeBadgeTone[t.status]}>{treeStatusLabel[t.status]}</Badge>
          </Link>
        ))}
      </div>
      {visible.length === 0 && <p className="empty">Todavía no hay olivos registrados aquí.</p>}
    </>
  );
}
