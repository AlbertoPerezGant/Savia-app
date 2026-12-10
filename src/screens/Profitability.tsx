import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { useQuery } from '../data/useQuery';
import { campaignTotals, marginPerHa, parcelProfitability } from '../domain/economics';
import { findParcel } from '../domain/farms';
import { formatArea, formatCampaignName, formatMoney, formatRate } from '../lib/format';
import { seriesColors } from '../lib/series';

export function Profitability() {
  const data = useQuery(async (r) => {
    const [campaign, farms] = await Promise.all([r.campaigns.current(), r.farms.list()]);
    const harvest = await r.harvests.byCampaign(campaign.id);
    return { campaign, farms, harvest };
  }, []);
  if (!data) return null;
  const { campaign, farms, harvest } = data;

  const rows = parcelProfitability(farms, harvest.parcels);
  const { marginCents } = campaignTotals(harvest.parcels);
  const areaM2 = harvest.parcels.reduce((sum, h) => sum + (findParcel(farms, h.parcelId)?.parcel.areaM2 ?? 0), 0);

  return (
    <>
      <PageTitle eyebrow={`${formatCampaignName(campaign.startYear)} · datos de ejemplo`} title="Rentabilidad" />
      <div className="stack">
        <Card tone="highlight">
          <div className="row-between strong">
            <span>Media de la explotación</span>
            <span className="accent">{formatRate(marginPerHa(marginCents, areaM2), 'ha')}</span>
          </div>
          <div className="muted">
            Margen {formatMoney(marginCents)} sobre {formatArea(areaM2)}
          </div>
        </Card>
        <p className="muted" style={{ padding: '2px 2px 0' }}>
          Ordenadas por margen por hectárea
        </p>
        {rows.map((p, i) => (
          <Card key={p.parcelId}>
            <div className="muted" style={{ marginBottom: 2 }}>
              {p.farmName}
            </div>
            <div className="row-between strong">
              <span>{p.parcelName}</span>
              <span className="accent">{formatRate(p.marginPerHaCents, 'ha')}</span>
            </div>
            <ProgressBar value={p.relative} color={seriesColors[i]} />
            <div className="muted" style={{ marginTop: 6 }}>
              Ingresos {formatMoney(p.incomeCents)} · Gastos {formatMoney(p.expenseCents)} · Coste{' '}
              {formatRate(p.costPerKgCents, 'kg', 2)}
            </div>
          </Card>
        ))}
      </div>
      <div className="footer-actions">
        <Button>Exportar informe</Button>
      </div>
    </>
  );
}
