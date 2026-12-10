import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { supplies } from '../data/sample';

export function Supplies() {
  const low = supplies.filter((s) => s.low);

  return (
    <>
      <PageTitle eyebrow="Datos de ejemplo" title="Insumos" />
      <div className="stack">
        {low.map((s) => (
          <Card key={s.name} tone="warning">
            {s.name} por debajo del mínimo
          </Card>
        ))}
        {supplies.map((s) => (
          <Card key={s.name}>
            <div className="row-between strong">
              <span>{s.name}</span>
              <span style={s.low ? { color: 'var(--brown-600)' } : undefined}>{s.stock}</span>
            </div>
            <div className="muted">{s.detail}</div>
            <ProgressBar value={s.level} color={s.low ? 'var(--brown-600)' : undefined} />
          </Card>
        ))}
        <p className="muted" style={{ padding: '4px 2px' }}>
          El stock se descuenta al registrar una labor.
        </p>
      </div>
      <div className="footer-actions">
        <Button>Añadir entrada de stock</Button>
      </div>
    </>
  );
}
