import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { PageTitle } from '../components/PageTitle';
import { useQuery } from '../data/useQuery';
import { workTypeLabel } from '../domain/labels';
import type { WorkType } from '../domain/types';
import { scopeInFarm } from '../domain/works';
import { formatDate, formatMoney } from '../lib/format';

const filters: { value: 'all' | WorkType; label: string }[] = [
  { value: 'all', label: 'Todas' },
  ...(['pruning', 'fertilizing', 'treatment'] as const).map((t) => ({ value: t, label: workTypeLabel[t] })),
];

export function FarmWorks() {
  const { farmId = '' } = useParams();
  const data = useQuery(
    async (r) => {
      const [farm, works] = await Promise.all([r.farms.get(farmId), r.works.list({ farmId })]);
      return { farm, works };
    },
    [farmId],
  );
  const [type, setType] = useState<'all' | WorkType>('all');
  if (!data) return null;
  const { farm, works } = data;
  if (!farm) return <Navigate to="/fincas" replace />;

  const visible = works.filter((w) => type === 'all' || w.type === type);

  return (
    <>
      <PageTitle back={{ to: `/fincas/${farm.id}`, label: `Finca ${farm.name}` }} title="Labores" />
      <ChipGroup label="Filtrar por tipo" options={filters} value={type} onChange={setType} className="toolbar" />
      <div className="stack stack--tight" style={{ paddingTop: 12 }}>
        {visible.map((w) => (
          <Card key={w.id} compact>
            <div className="row-between strong">
              <span>{w.title}</span>
              <span className="muted" style={{ fontWeight: 500 }}>
                {formatDate(w.date)}
              </span>
            </div>
            <div className="muted">
              {scopeInFarm([farm], w.scope)} · {formatMoney(w.costCents)}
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
