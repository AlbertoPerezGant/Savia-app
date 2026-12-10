import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { useQuery } from '../data/useQuery';
import { isBelowMinimum, stockLevel } from '../domain/supplies';
import type { Supply } from '../domain/types';
import { formatMonth, formatNumber } from '../lib/format';

const quantity = (value: number, s: Supply) => `${formatNumber(value)} ${s.unit}`;

export function Supplies() {
  const supplies = useQuery((r) => r.supplies.list(), []);
  if (!supplies) return null;
  const low = supplies.filter(isBelowMinimum);

  return (
    <>
      <PageTitle eyebrow="Datos de ejemplo" title="Insumos" />
      <div className="stack">
        {low.map((s) => (
          <Card key={s.id} tone="warning">
            {s.name} por debajo del mínimo
          </Card>
        ))}
        {supplies.map((s) => {
          const isLow = isBelowMinimum(s);
          return (
            <Card key={s.id}>
              <div className="row-between strong">
                <span>{s.name}</span>
                <span style={isLow ? { color: 'var(--brown-600)' } : undefined}>{quantity(s.stock, s)}</span>
              </div>
              <div className="muted">
                Mínimo {quantity(s.minimum, s)}
                {s.expires && ` · caduca ${formatMonth(s.expires)}`}
              </div>
              <ProgressBar value={stockLevel(s)} color={isLow ? 'var(--brown-600)' : undefined} />
            </Card>
          );
        })}
        <p className="muted note">El stock se descuenta al registrar una labor.</p>
      </div>
      <div className="footer-actions">
        <Button>Añadir entrada de stock</Button>
      </div>
    </>
  );
}
