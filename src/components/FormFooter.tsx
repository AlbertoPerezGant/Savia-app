import { cx } from '../lib/cx';
import { Button } from './Button';
import { Card } from './Card';

type FormFooterProps = {
  label: string;
  saving: boolean;
  error?: string;
  flushTop?: boolean;
  /** In the flow of a form that lays out its own spacing, as on the account screens. */
  inline?: boolean;
  /** What the button says while waiting; «Guardando…» by default. */
  savingLabel?: string;
};

/** A form's save button, with the reason when saving failed. */
export function FormFooter({ label, saving, error, flushTop, inline, savingLabel = 'Guardando…' }: FormFooterProps) {
  const button = (
    <Button type="submit" disabled={saving}>
      {saving ? savingLabel : label}
    </Button>
  );
  return (
    <>
      {error && (
        <Card tone="warning" compact className={cx(!inline && 'form-error')}>
          {error}
        </Card>
      )}
      {inline ? button : <div className={cx('footer-actions', flushTop && 'flush-top')}>{button}</div>}
    </>
  );
}
