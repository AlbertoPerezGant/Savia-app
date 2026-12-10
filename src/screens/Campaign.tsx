import { Card } from '../components/Card';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { CAMPAIGN, recentWorks } from '../data/sample';

export function Campaign() {
  return (
    <>
      <PageTitle eyebrow={CAMPAIGN} title="Campaña" dense />

      <h2 className="section-title">Registrar</h2>
      <div className="stack stack--tight" style={{ paddingTop: 0, paddingBottom: 0 }}>
        <NavRow to="/campana/labor" title="Registrar labor" subtitle="Poda, abonado, riego…" />
        <NavRow to="/campana/dictar" title="Dictar labor" subtitle="Por voz, sin teclear" />
        <NavRow to="/campana/vale" title="Vale de báscula" subtitle="Foto del vale de entrega" />
      </div>

      <h2 className="section-title">Gestionar</h2>
      <div className="stack stack--tight" style={{ paddingTop: 0, paddingBottom: 0 }}>
        <NavRow to="/campana/partes" title="Partes de trabajo" subtitle="Jornales y horas" />
        <NavRow to="/campana/insumos" title="Insumos" subtitle="Stock y alertas" />
      </div>

      <h2 className="section-title">Últimas labores · datos de ejemplo</h2>
      <div className="stack stack--tight" style={{ paddingTop: 0 }}>
        {recentWorks.map((w) => (
          <Card key={`${w.title}-${w.date}`} style={{ padding: '10px 14px' }}>
            <div className="row-between">
              <span className="strong">{w.title}</span>
              <span className="muted">{w.date}</span>
            </div>
            <div className="muted">{w.where}</div>
          </Card>
        ))}
      </div>
    </>
  );
}
