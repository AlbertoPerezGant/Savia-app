import { Navigate, useParams } from 'react-router-dom';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { findFarm, treeBadgeTone, treeStatusLabel, trees, type TreeEvent } from '../data/sample';

const eventColor: Record<TreeEvent['kind'], string> = {
  harvest: 'var(--olive-600)',
  pruning: 'var(--olive-600)',
  treatment: 'var(--amber-500)',
  incident: 'var(--brown-600)',
};

export function Tree() {
  const { farmId, treeId } = useParams();
  const farm = findFarm(farmId);
  const tree = trees.find((t) => t.id === treeId && t.farmId === farmId);
  if (!farm || !tree) return <Navigate to={farm ? `/fincas/${farm.id}/olivos` : '/fincas'} replace />;

  const parcel = farm.parcels.find((p) => p.id === tree.parcelId);
  const facts = [
    ['Variedad', parcel?.variety],
    ['Plantado', tree.planted],
    ['Tronco', tree.trunk],
    ['Código', tree.code],
  ].filter(([, v]) => v);

  return (
    <>
      <PageTitle
        eyebrow={`${farm.name} · ${parcel?.name} · Fila ${tree.row}`}
        title={`Olivo nº ${tree.number}`}
        aside={
          <Badge tone={treeBadgeTone[tree.status]} large>
            {treeStatusLabel[tree.status]}
          </Badge>
        }
      />

      <Card style={{ margin: '8px 20px 0', borderRadius: 16, padding: '14px 16px', display: 'flex', gap: 14 }}>
        <div className="photo-placeholder">Foto del árbol</div>
        <dl style={{ flex: 1, margin: 0, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt style={{ display: 'inline', color: 'var(--muted)' }}>{label}</dt>
              <dd style={{ display: 'inline', margin: 0 }}> · {value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <h2 className="section-title" style={{ paddingTop: 16, fontSize: 15 }}>
        Historial
      </h2>
      {tree.history?.length ? (
        <ol className="stack stack--tight" style={{ margin: 0, paddingTop: 0, listStyle: 'none' }}>
          {tree.history.map((e) => (
            <li key={`${e.title}-${e.date}`} className="timeline-item" style={{ borderLeftColor: eventColor[e.kind] }}>
              <div className="timeline-item__head">
                <span>{e.title}</span>
                <span className="timeline-item__date">{e.date}</span>
              </div>
              <div className="timeline-item__detail">{e.detail}</div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty" style={{ paddingTop: 0 }}>
          Sin eventos registrados.
        </p>
      )}

      <div className="footer-actions">
        <Button>Añadir evento a este olivo</Button>
      </div>
    </>
  );
}
