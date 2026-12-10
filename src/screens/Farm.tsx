import { Link, Navigate, useParams } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { Stat } from '../components/Stat';
import { useQuery } from '../data/useQuery';
import { farmAreaM2, farmTreeCount } from '../domain/farms';
import { irrigationLabel } from '../domain/labels';
import { formatArea, formatCount, formatDetails } from '../lib/format';

export function Farm() {
  const { farmId = '' } = useParams();
  const data = useQuery(async (r) => ({ farm: await r.farms.get(farmId) }), [farmId]);
  if (!data) return null;
  const { farm } = data;
  if (!farm) return <Navigate to="/fincas" replace />;
  const base = `/fincas/${farm.id}`;

  return (
    <>
      <PageTitle
        back={{ to: '/fincas', label: 'Mis fincas' }}
        title={`Finca ${farm.name}`}
        aside={
          <Link to={`${base}/editar`} className="text-link page-title__action">
            Editar
          </Link>
        }
      />
      <Card className="stat-group" style={{ margin: '8px 20px 0' }}>
        <Stat value={formatArea(farmAreaM2(farm))} label="Superficie" />
        <Stat value={farm.parcels.length} label="Parcelas" />
        <Stat value={farmTreeCount(farm)} label="Olivos" />
      </Card>

      <h2 className="section-title">Parcelas</h2>
      <div className="stack stack--tight stack--flush-top">
        {farm.parcels.map((p) => (
          <Link key={p.id} to={`${base}/parcelas/${p.id}`} className="parcel-link">
            <Card compact>
              <div className="strong">{p.name}</div>
              <div className="muted">
                {formatDetails([
                  formatArea(p.areaM2),
                  formatCount(p.treeCount, 'olivo', 'olivos'),
                  p.variety,
                  p.irrigation && irrigationLabel[p.irrigation],
                ])}
              </div>
            </Card>
          </Link>
        ))}
        {farm.parcels.length === 0 && <p className="muted">Todavía no hay parcelas en esta finca.</p>}
        <ButtonLink to={`${base}/parcelas/nueva`} variant="dashed">
          Añadir parcela
        </ButtonLink>
      </div>

      <h2 className="section-title" style={{ paddingTop: 6 }}>
        Ir a
      </h2>
      <div className="stack stack--tight stack--flush-top">
        <NavRow to={`${base}/mapa`} title="Mapa de la finca" />
        <NavRow to={`${base}/olivos`} title="Olivos" />
        <NavRow to={`${base}/labores`} title="Labores de la finca" />
        <NavRow to="/dashboards/rentabilidad" title="Cosecha y rentabilidad" />
        <NavRow to="/ajustes/documentos" title="Documentos" />
      </div>
    </>
  );
}
