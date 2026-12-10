import {
  cloneElement,
  isValidElement,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';

type FieldProps = { id: string; label: string; error?: string; children: ReactNode };

/** A label over its control, and the validation message under it when there is one. */
export function Field({ id, label, error, children }: FieldProps) {
  const errorId = `${id}-error`;
  const control =
    error && isValidElement(children)
      ? cloneElement(children as ReactElement<InputHTMLAttributes<HTMLElement>>, {
          'aria-invalid': true,
          'aria-describedby': errorId,
        })
      : children;
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {control}
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="input" {...props} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="input" {...props} />;
}
