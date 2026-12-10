import { useState } from 'react';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { Stat } from '../components/Stat';
import { CAMPAIGN, dashboard, farms, seriesColors } from '../data/sample';

const farmOptions = [{ value: 'all', label: 'Todas' }, ...farms.map((f) => ({ value: f.id, label: f.name }))];

export function Dashboards() {
  const [farm, setFarm] = useState('all');
  const production = dashboard.production
    .map((p, i) => ({ ...p, color: seriesColors[i] }))
    .filter((p) => farm === 'all' || p.farmId === farm);

  return (
    <>
      <PageTitle eyebrow={`${CAMPAIGN} · datos de ejemplo`} title="Dashboards" dense />
      <ChipGroup label="Filtrar por finca" options={farmOptions} value={farm} onChange={setFarm} className="toolbar" />

      <div style={{ padding: '10px 20px 0', display: 'flex', gap: 10 }}>
        <Card style={{ flex: 1 }}>
          <Stat labelFirst label="Aceituna" value={dashboard.olives} size={22} />
        </Card>
        <Card style={{ flex: 1 }}>
          <Stat labelFirst label="Aceite" value={dashboard.oil} size={22} />
        </Card>
      </div>

      <Card style={{ margin: '10px 20px 0', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="strong" style={{ fontSize: 14 }}>
          Producción por parcela
        </h2>
        {production.map((p) => (
          <div key={p.label}>
            <div className="row-between" style={{ fontSize: 13 }}>
              <span>{p.label}</span>
              <span>{p.value}</span>
            </div>
            <ProgressBar value={p.pct} color={p.color} />
          </div>
        ))}
      </Card>

      <Card className="stat-group stat-group--spread" style={{ margin: '10px 20px 0' }}>
        <Stat labelFirst label="Gastos" value={dashboard.expenses} />
        <Stat labelFirst label="Ingresos" value={dashboard.income} />
        <Stat labelFirst label="Margen" value={dashboard.margin} color="var(--olive-800)" />
      </Card>

      <div className="stack stack--tight" style={{ paddingTop: 10 }}>
        <NavRow to="/dashboards/rentabilidad" title="Rentabilidad por parcela" height={52} />
        <NavRow to="/dashboards/reparto" title="Reparto familiar" height={52} />
      </div>
    </>
  );
}
