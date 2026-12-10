import { cx } from '../lib/cx';
import { Button } from './Button';
import { Card } from './Card';

type FormFooterProps = { label: string; saving: boolean; error?: string; flushTop?: boolean };

/** A form's save button, with the reason when saving failed. */
export function FormFooter({ label, saving, error, flushTop }: FormFooterProps) {
  return (
    <>
      {error && (
        <Card tone="warning" compact className="form-error">
          {error}
        </Card>
      )}
      <div className={cx('footer-actions', flushTop && 'flush-top')}>
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : label}
        </Button>
      </div>
    </>
  );
}
