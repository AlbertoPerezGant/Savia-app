import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { CAMPAIGN, familyShare, seriesColors } from '../data/sample';

export function FamilyShare() {
  return (
    <>
      <PageTitle eyebrow={`${CAMPAIGN} · datos de ejemplo`} title="Reparto familiar" />
      <div className="stack">
        <Card>
          <div className="row-between strong">
            <span>Margen total</span>
            <span style={{ color: 'var(--olive-800)' }}>{familyShare.total}</span>
          </div>
        </Card>
        {familyShare.members.map((m, i) => (
          <Card key={m.name}>
            <div className="row-between strong">
              <span>{m.name}</span>
              <span>{m.share}</span>
            </div>
            <ProgressBar value={m.pct} color={seriesColors[i]} />
          </Card>
        ))}
        <p className="muted" style={{ padding: '4px 2px' }}>
          Porcentajes por finca, editables. Gastos e ingresos se reparten según ellos.
        </p>
      </div>
      <div className="footer-actions">
        <Button>Generar liquidación</Button>
      </div>
    </>
  );
}
