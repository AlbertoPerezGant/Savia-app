import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { workReports } from '../data/sample';

export function WorkReports() {
  return (
    <>
      <PageTitle eyebrow={workReports.period} title="Partes de trabajo" />
      <div className="stack">
        {workReports.entries.map((e) => (
          <Card key={e.detail}>
            <div className="row-between strong">
              <span>{e.worker}</span>
              <span>{e.hours}</span>
            </div>
            <div className="muted">{e.detail}</div>
          </Card>
        ))}
        <Card tone="highlight">
          <div className="row-between strong">
            <span>Total semana</span>
            <span style={{ color: 'var(--olive-800)' }}>{workReports.total}</span>
          </div>
        </Card>
      </div>
      <div className="footer-actions">
        <Button>Nuevo parte</Button>
      </div>
    </>
  );
}
