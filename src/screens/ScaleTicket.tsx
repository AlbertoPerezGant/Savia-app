import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Field, Select, TextInput } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { farms } from '../data/sample';

const parcelOptions = farms.flatMap((f) => f.parcels.map((p) => `${f.name} · ${p.name}`));

/** Placeholder for the camera view of the ticket; the highlighted line is the recognised weight. */
function TicketScan() {
  return (
    <div className="scanner" role="img" aria-label="Foto del vale de báscula">
      <div className="scanner__ticket">
        <div className="scanner__line" style={{ width: 120 }} />
        <div className="scanner__line" style={{ width: 170 }} />
        <div className="scanner__line scanner__line--key" style={{ width: 150 }} />
        <div className="scanner__line" style={{ width: 100 }} />
        <div className="scanner__line" style={{ width: 140 }} />
      </div>
    </div>
  );
}

export function ScaleTicket() {
  return (
    <form style={{ display: 'contents' }} onSubmit={(e) => e.preventDefault()}>
      <PageTitle eyebrow="Datos de ejemplo" title="Vale de báscula" />
      <TicketScan />

      <div className="stack" style={{ gap: 12 }}>
        <div className="row-between">
          <h2 className="strong">Datos reconocidos</h2>
          <Badge large>Revisa antes de guardar</Badge>
        </div>
        <div className="field-row">
          <Field id="ticket-date" label="Fecha">
            <TextInput id="ticket-date" defaultValue="12/11/2026" inputMode="numeric" />
          </Field>
          <Field id="ticket-kg" label="Peso neto (kg)">
            <TextInput id="ticket-kg" defaultValue="3.250" inputMode="decimal" />
          </Field>
        </div>
        <Field id="ticket-mill" label="Almacén o almazara">
          <TextInput id="ticket-mill" defaultValue="Almazara [nombre]" />
        </Field>
        <Field id="ticket-parcel" label="Finca · Parcela">
          <Select id="ticket-parcel" defaultValue={parcelOptions[0]}>
            {parcelOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="footer-actions">
        <Button type="submit">Guardar entrega</Button>
      </div>
    </form>
  );
}
