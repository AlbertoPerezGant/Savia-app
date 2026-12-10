import { ButtonLink } from '../components/Button';
import { Badge } from '../components/Badge';
import { FarmsMap } from '../components/FarmsMap';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { CAMPAIGN, farms, parcelLabel } from '../data/sample';

export function MyFarms() {
  return (
    <>
      <PageTitle eyebrow={CAMPAIGN} title="Mis fincas" aside={<Badge large>Sincronizado</Badge>} />
      <div style={{ height: 4 }} />
      <FarmsMap />
      <div style={{ margin: '12px 20px 0' }}>
        <ButtonLink to="/fincas/el-collado/mapa" variant="outline" small>
          Capas del mapa
        </ButtonLink>
      </div>
      <div className="stack" style={{ paddingTop: 16 }}>
        {farms.map((farm) => (
          <NavRow
            key={farm.id}
            to={`/fincas/${farm.id}`}
            title={farm.name}
            subtitle={`${farm.area} · ${parcelLabel(farm.parcels.length)} · ${farm.trees} olivos`}
            height={64}
          />
        ))}
      </div>
    </>
  );
}
