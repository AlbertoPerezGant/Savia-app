import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { ProgressBar } from '../components/ProgressBar';
import { useQuery } from '../data/useQuery';
import { campaignTotals } from '../domain/economics';
import { splitByPercent } from '../domain/shares';
import { formatCampaignName, formatMoney, formatPercent } from '../lib/format';
import { seriesColors } from '../lib/series';

export function FamilyShare() {
  const data = useQuery(async (r) => {
    const campaign = await r.campaigns.current();
    const [harvest, shares] = await Promise.all([r.harvests.byCampaign(campaign.id), r.shares.byCampaign(campaign.id)]);
    return { campaign, harvest, shares };
  }, []);
  if (!data) return null;
  const { campaign, harvest, shares } = data;

  const { marginCents } = campaignTotals(harvest.parcels);
  const amounts = splitByPercent(
    marginCents,
    shares.map((s) => s.percent),
  );

  return (
    <>
      <PageTitle eyebrow={`${formatCampaignName(campaign.startYear)} · datos de ejemplo`} title="Reparto familiar" />
      <div className="stack">
        <Card>
          <div className="row-between strong">
            <span>Margen total</span>
            <span className="accent">{formatMoney(marginCents)}</span>
          </div>
        </Card>
        {shares.map((s, i) => (
          <Card key={s.id}>
            <div className="row-between strong">
              <span>{s.member}</span>
              <span>
                {formatPercent(s.percent)} · {formatMoney(amounts[i])}
              </span>
            </div>
            <ProgressBar value={s.percent} color={seriesColors[i]} />
          </Card>
        ))}
        <p className="muted note">Porcentajes por finca, editables. Gastos e ingresos se reparten según ellos.</p>
      </div>
      <div className="footer-actions">
        <Button>Generar liquidación</Button>
      </div>
    </>
  );
}
