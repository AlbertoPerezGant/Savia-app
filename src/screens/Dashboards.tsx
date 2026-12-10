import { useState } from 'react';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { Stat } from '../components/Stat';
import { useQuery } from '../data/useQuery';
import { campaignTotals } from '../domain/economics';
import { findParcel } from '../domain/farms';
import { formatCampaignName, formatKg, formatLitres, formatMoney } from '../lib/format';
import { seriesColors } from '../lib/series';

/** Top of the production bars' scale, as in the design. */
const PRODUCTION_AXIS_KG = 9_200;

export function Dashboards() {
  const data = useQuery(async (r) => {
    const [campaign, farms] = await Promise.all([r.campaigns.current(), r.farms.list()]);
    const harvest = await r.harvests.byCampaign(campaign.id);
    return { campaign, farms, harvest };
  }, []);
  const [farm, setFarm] = useState('all');
  if (!data) return null;
  const { campaign, farms, harvest } = data;

  const farmOptions = [{ value: 'all', label: 'Todas' }, ...farms.map((f) => ({ value: f.id, label: f.name }))];
  const totals = campaignTotals(harvest.parcels);
  const production = harvest.parcels
    .map((h, i) => ({ harvest: h, color: seriesColors[i], place: findParcel(farms, h.parcelId) }))
    .filter((p) => farm === 'all' || p.place?.farm.id === farm);

  return (
    <>
      <PageTitle eyebrow={`${formatCampaignName(campaign.startYear)} · datos de ejemplo`} title="Dashboards" dense />
      <ChipGroup label="Filtrar por finca" options={farmOptions} value={farm} onChange={setFarm} className="toolbar" />

      <div className="card-row">
        <Card>
          <Stat labelFirst label="Aceituna" value={formatKg(totals.harvestKg)} size={22} />
        </Card>
        <Card>
          <Stat labelFirst label="Aceite" value={formatLitres(harvest.oilLitres)} size={22} />
        </Card>
      </div>

      <Card style={{ margin: '10px 20px 0', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="strong" style={{ fontSize: 14 }}>
          Producción por parcela
        </h2>
        {production.map(({ harvest: h, color, place }) => (
          <div key={h.id}>
            <div className="row-between" style={{ fontSize: 13 }}>
              <span>
                {place?.parcel.name} · {place?.farm.name}
              </span>
              <span>{formatKg(h.harvestKg)}</span>
            </div>
            <ProgressBar value={Math.round((h.harvestKg / PRODUCTION_AXIS_KG) * 100)} color={color} />
          </div>
        ))}
      </Card>

      <Card className="stat-group stat-group--spread" style={{ margin: '10px 20px 0' }}>
        <Stat labelFirst label="Gastos" value={formatMoney(totals.expenseCents)} />
        <Stat labelFirst label="Ingresos" value={formatMoney(totals.incomeCents)} />
        <Stat labelFirst label="Margen" value={formatMoney(totals.marginCents)} color="var(--olive-800)" />
      </Card>

      <div className="stack stack--tight" style={{ paddingTop: 10 }}>
        <NavRow to="/dashboards/rentabilidad" title="Rentabilidad por parcela" height={52} />
        <NavRow to="/dashboards/reparto" title="Reparto familiar" height={52} />
      </div>
    </>
  );
}
