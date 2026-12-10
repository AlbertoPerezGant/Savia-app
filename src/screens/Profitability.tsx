import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { CAMPAIGN, profitability, seriesColors } from '../data/sample';

export function Profitability() {
  return (
    <>
      <PageTitle eyebrow={`${CAMPAIGN} · datos de ejemplo`} title="Rentabilidad" />
      <div className="stack">
        <Card tone="highlight">
          <div className="row-between strong">
            <span>Media de la explotación</span>
            <span style={{ color: 'var(--olive-800)' }}>{profitability.average}</span>
          </div>
          <div className="muted">{profitability.averageDetail}</div>
        </Card>
        <p className="muted" style={{ padding: '2px 2px 0' }}>
          Ordenadas por margen por hectárea
        </p>
        {profitability.parcels.map((p, i) => (
          <Card key={p.parcel}>
            <div className="muted" style={{ marginBottom: 2 }}>
              {p.farm}
            </div>
            <div className="row-between strong">
              <span>{p.parcel}</span>
              <span style={{ color: 'var(--olive-800)' }}>{p.perHa}</span>
            </div>
            <ProgressBar value={p.pct} color={seriesColors[i]} />
            <div className="muted" style={{ marginTop: 6 }}>
              {p.detail}
            </div>
          </Card>
        ))}
      </div>
      <div className="footer-actions">
        <Button>Exportar informe</Button>
      </div>
    </>
  );
}
