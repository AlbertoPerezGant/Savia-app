import { Card } from '../components/Card';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { useQuery } from '../data/useQuery';
import { scopeLabel } from '../domain/works';
import { formatCampaignName, formatDate, formatDetails } from '../lib/format';

export function Campaign() {
  const data = useQuery(async (r) => {
    const [campaign, farms, works] = await Promise.all([r.campaigns.current(), r.farms.list(), r.works.list()]);
    return { campaign, farms, recent: works.slice(0, 2) };
  }, []);
  if (!data) return null;
  const { campaign, farms, recent } = data;

  return (
    <>
      <PageTitle eyebrow={formatCampaignName(campaign.startYear)} title="Campaña" dense />

      <h2 className="section-title">Registrar</h2>
      <div className="stack stack--tight stack--flush">
        <NavRow to="/campana/labor" title="Registrar labor" subtitle="Poda, abonado, riego…" />
        <NavRow to="/campana/dictar" title="Dictar labor" subtitle="Por voz, sin teclear" />
        <NavRow to="/campana/vale" title="Vale de báscula" subtitle="Foto del vale de entrega" />
      </div>

      <h2 className="section-title">Gestionar</h2>
      <div className="stack stack--tight stack--flush">
        <NavRow to="/campana/partes" title="Partes de trabajo" subtitle="Jornales y horas" />
        <NavRow to="/campana/insumos" title="Insumos" subtitle="Stock y alertas" />
      </div>

      <h2 className="section-title">
        {formatDetails(['Últimas labores', recent.some((w) => w.sample) && 'datos de ejemplo'])}
      </h2>
      <div className="stack stack--tight stack--flush-top">
        {recent.map((w) => (
          <Card key={w.id} compact>
            <div className="row-between">
              <span className="strong">{w.title}</span>
              <span className="muted">{formatDate(w.date)}</span>
            </div>
            <div className="muted">{scopeLabel(farms, w.scope)}</div>
          </Card>
        ))}
        {recent.length === 0 && <p className="muted">Todavía no hay labores registradas.</p>}
      </div>
    </>
  );
}
