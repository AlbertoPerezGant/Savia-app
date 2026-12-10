import { useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';

const interpreted = [
  ['Finca', 'El Collado'],
  ['Parcela', 'Parcela Norte'],
  ['Labor', 'Poda'],
  ['Alcance', 'Filas 1 a 8 · 96 olivos'],
  ['Fecha', '07/12/2026'],
];

export function DictateWork() {
  const [recording, setRecording] = useState(false);

  return (
    <>
      <PageTitle eyebrow="Reconocido en el móvil" title="Dictar labor" />
      <div className="stack">
        <Card style={{ padding: 16 }}>
          <div className="muted">Has dicho</div>
          <p style={{ fontSize: 17, fontWeight: 500, marginTop: 4 }}>“Poda hecha en la parcela Norte, filas 1 a 8”</p>
        </Card>
        <Card>
          <div className="muted" style={{ marginBottom: 8 }}>
            Interpretado como
          </div>
          <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {interpreted.map(([label, value]) => (
              <div key={label} className="row-between">
                <dt className="muted">{label}</dt>
                <dd className="strong" style={{ margin: 0 }}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
        <button
          type="button"
          className="record-button"
          aria-pressed={recording}
          onClick={() => setRecording((r) => !r)}
        >
          {recording ? 'Parar' : 'Grabar'}
        </button>
      </div>

      <div className="footer-actions">
        <Button>Confirmar y guardar</Button>
      </div>
    </>
  );
}
