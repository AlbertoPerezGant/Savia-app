import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { useQuery } from '../data/useQuery';
import { workTypeLabel } from '../domain/labels';
import { scopeLabel } from '../domain/works';
import { formatHours, formatMoney, formatWeek } from '../lib/format';
import { sumBy } from '../lib/sum';

export function WorkReports() {
  const data = useQuery(async (r) => {
    const [farms, week] = await Promise.all([r.farms.list(), r.workLogs.currentWeek()]);
    return { farms, week };
  }, []);
  if (!data) return null;
  const { farms, week } = data;
  const totalHours = sumBy(week.logs, (l) => l.hours);
  const totalCents = sumBy(week.logs, (l) => l.amountCents);

  return (
    <>
      <PageTitle eyebrow={`${formatWeek(week.start, week.end)} · ejemplo`} title="Partes de trabajo" />
      <div className="stack">
        {week.logs.map((log) => (
          <Card key={log.id}>
            <div className="row-between strong">
              <span>{log.worker}</span>
              <span>
                {formatHours(log.hours)} · {formatMoney(log.amountCents)}
              </span>
            </div>
            <div className="muted">
              {workTypeLabel[log.workType]} · {scopeLabel(farms, log.scope)}
            </div>
          </Card>
        ))}
        <Card tone="highlight">
          <div className="row-between strong">
            <span>Total semana</span>
            <span className="accent">
              {formatHours(totalHours)} · {formatMoney(totalCents)}
            </span>
          </div>
        </Card>
      </div>
      <div className="footer-actions">
        <Button>Nuevo parte</Button>
      </div>
    </>
  );
}
