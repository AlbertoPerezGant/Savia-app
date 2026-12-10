import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { documents } from '../data/sample';

export function Documents() {
  const expiring = documents.filter((d) => d.expiringSoon).length;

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
          <Card key={d.name}>
            <div className="row-between">
              <span className="strong">{d.name}</span>
              <span
                className="muted"
                style={d.expiringSoon ? { color: 'var(--brown-600)', fontWeight: 600 } : undefined}
              >
                {d.expiry}
              </span>
            </div>
            <div className="muted">{d.detail}</div>
          </Card>
        ))}
      </div>
      <div className="footer-actions">
        <Button>Escanear documento</Button>
      </div>
    </>
  );
}
