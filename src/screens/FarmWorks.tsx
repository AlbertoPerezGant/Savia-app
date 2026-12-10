import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { PageTitle } from '../components/PageTitle';
import { findFarm, works, type WorkType } from '../data/sample';

const filters: { value: 'all' | WorkType; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'Poda', label: 'Poda' },
  { value: 'Abonado', label: 'Abonado' },
  { value: 'Tratamiento', label: 'Tratamiento' },
];

export function FarmWorks() {
  const farm = findFarm(useParams().farmId);
  const [type, setType] = useState<'all' | WorkType>('all');
  if (!farm) return <Navigate to="/fincas" replace />;

  const visible = works.filter((w) => w.farmId === farm.id && (type === 'all' || w.type === type));

  return (
    <>
      <PageTitle back={{ to: `/fincas/${farm.id}`, label: `Finca ${farm.name}` }} title="Labores" />
      <ChipGroup label="Filtrar por tipo" options={filters} value={type} onChange={setType} className="toolbar" />
      <div className="stack stack--tight" style={{ paddingTop: 12 }}>
        {visible.map((w) => (
          <Card key={`${w.title}-${w.date}`} style={{ padding: '10px 14px' }}>
            <div className="row-between strong">
              <span>{w.title}</span>
              <span className="muted" style={{ fontWeight: 500 }}>
                {w.date}
              </span>
            </div>
            <div className="muted">
              {w.scope} · {w.cost}
            </div>
          </Card>
        ))}
        {visible.length === 0 && <p className="muted">No hay labores de este tipo.</p>}
        <p className="muted">Datos de ejemplo</p>
      </div>
      <div className="footer-actions">
        <ButtonLink to="/campana/labor">Registrar labor en {farm.name}</ButtonLink>
      </div>
    </>
  );
}
