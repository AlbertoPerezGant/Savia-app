import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { useQuery } from '../data/useQuery';
import { isExpiringSoon } from '../domain/documents';
import { findParcel } from '../domain/farms';
import { documentFileLabel } from '../domain/labels';
import type { Farm, FarmDocument } from '../domain/types';
import { today } from '../lib/dates';
import { formatDate } from '../lib/format';

/** "Todas las fincas", "La Solana" or "El Collado · Parcela Norte". */
function scopeText(farms: Farm[], { farmId, parcelId }: FarmDocument['scope']): string {
  if (parcelId) {
    const found = findParcel(farms, parcelId);
    if (found) return `${found.farm.name} · ${found.parcel.name}`;
  }
  return farms.find((f) => f.id === farmId)?.name ?? 'Todas las fincas';
}

export function Documents() {
  const data = useQuery(async (r) => {
    const [farms, documents] = await Promise.all([r.farms.list(), r.documents.list()]);
    return { farms, documents };
  }, []);
  if (!data) return null;
  const { farms, documents } = data;

  const now = today();
  const expiring = documents.filter((d) => isExpiringSoon(d, now)).length;

  return (
    <>
      <PageTitle eyebrow="Datos de ejemplo" title="Documentos" />
      <div className="stack">
        {expiring > 0 && (
          <Card tone="warning">
            {expiring === 1 ? '1 documento vence' : `${expiring} documentos vencen`} en menos de 60 días
          </Card>
        )}
        {documents.map((d) => (
          <Card key={d.id}>
            <div className="row-between">
              <span className="strong">{d.name}</span>
              <span
                className="muted"
                style={isExpiringSoon(d, now) ? { color: 'var(--brown-600)', fontWeight: 600 } : undefined}
              >
                {d.expires ? `Vence ${formatDate(d.expires)}` : 'Sin vencimiento'}
              </span>
            </div>
            <div className="muted">
              {scopeText(farms, d.scope)} · {documentFileLabel[d.file]}
            </div>
          </Card>
        ))}
      </div>
      <div className="footer-actions">
        <Button>Escanear documento</Button>
      </div>
    </>
  );
}
