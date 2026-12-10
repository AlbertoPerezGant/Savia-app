import { cx } from '../lib/cx';

type FileButtonProps = {
  label: string;
  accept: string;
  multiple?: boolean;
  variant?: 'outline' | 'dashed';
  onFiles: (files: File[]) => void;
};

/** A button that opens the file picker (or the camera, for images). */
export function FileButton({ label, accept, multiple, variant = 'outline', onFiles }: FileButtonProps) {
  return (
    <label className={cx('button', `button--${variant}`, 'file-button')}>
      {label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="visually-hidden"
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          // Cleared, so picking the same file again still fires onChange.
          event.currentTarget.value = '';
          if (files.length) onFiles(files);
        }}
      />
    </label>
  );
}
