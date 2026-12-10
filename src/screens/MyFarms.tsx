import { Badge } from '../components/Badge';
import { ButtonLink } from '../components/Button';
import { FarmsMap } from '../components/FarmsMap';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { useSyncBadge } from '../data/sync/context';
import { useQuery } from '../data/useQuery';
import { farmAreaM2, farmTreeCount } from '../domain/farms';
import { formatArea, formatCampaignName, formatCount, formatDetails } from '../lib/format';

export function MyFarms() {
  const badge = useSyncBadge();
  const data = useQuery(async (r) => {
    const [campaign, farms] = await Promise.all([r.campaigns.current(), r.farms.list()]);
    return { campaign, farms };
  }, []);
  if (!data) return null;
  const { campaign, farms } = data;

  return (
    <>
      <PageTitle
        eyebrow={formatCampaignName(campaign.startYear)}
        title="Mis fincas"
        aside={
          <Badge large tone={badge.tone}>
            {badge.label}
          </Badge>
        }
      />
      <div style={{ height: 4 }} />
      <FarmsMap />
      {farms[0] && (
        <div style={{ margin: '12px 20px 0' }}>
          <ButtonLink to={`/fincas/${farms[0].id}/mapa`} variant="outline" small>
            Capas del mapa
          </ButtonLink>
        </div>
      )}
      <div className="stack" style={{ paddingTop: 16 }}>
        {farms.map((farm) => (
          <NavRow
            key={farm.id}
            to={`/fincas/${farm.id}`}
            title={farm.name}
            subtitle={formatDetails([
              formatArea(farmAreaM2(farm)),
              formatCount(farm.parcels.length, 'parcela', 'parcelas'),
              formatCount(farmTreeCount(farm), 'olivo', 'olivos'),
            ])}
            height={64}
          />
        ))}
        {farms.length === 0 && <p className="muted">Todavía no hay fincas. Empieza por añadir la primera.</p>}
      </div>
      <div className="footer-actions">
        <ButtonLink to="/fincas/nueva" variant="outline">
          Añadir finca
        </ButtonLink>
      </div>
    </>
  );
}
