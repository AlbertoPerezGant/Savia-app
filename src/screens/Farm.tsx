import { Navigate, useParams } from 'react-router-dom';
import { Card } from '../components/Card';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { Stat } from '../components/Stat';
import { findFarm } from '../data/sample';

export function Farm() {
  const farm = findFarm(useParams().farmId);
  if (!farm) return <Navigate to="/fincas" replace />;
  const base = `/fincas/${farm.id}`;

  return (
    <>
      <PageTitle back={{ to: '/fincas', label: 'Mis fincas' }} title={`Finca ${farm.name}`} />
      <Card className="stat-group" style={{ margin: '8px 20px 0' }}>
        <Stat value={farm.area} label="Superficie" />
        <Stat value={farm.parcels.length} label="Parcelas" />
        <Stat value={farm.trees} label="Olivos" />
      </Card>

      <h2 className="section-title">Parcelas</h2>
      <div className="stack stack--tight" style={{ paddingTop: 0 }}>
        {farm.parcels.map((p) => (
          <Card key={p.id} style={{ padding: '10px 14px' }}>
            <div className="strong">{p.name}</div>
            <div className="muted">
              {[p.area, `${p.trees} olivos`, p.variety, p.irrigation].filter(Boolean).join(' · ')}
            </div>
          </Card>
        ))}
      </div>

      <h2 className="section-title" style={{ paddingTop: 6 }}>
        Ir a
      </h2>
      <div className="stack stack--tight" style={{ paddingTop: 0 }}>
        <NavRow to={`${base}/mapa`} title="Mapa de la finca" />
        <NavRow to={`${base}/olivos`} title="Olivos" />
        <NavRow to={`${base}/labores`} title="Labores de la finca" />
        <NavRow to="/dashboards/rentabilidad" title="Cosecha y rentabilidad" />
        <NavRow to="/ajustes/documentos" title="Documentos" />
      </div>
    </>
  );
}
