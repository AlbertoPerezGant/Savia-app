import { useEffect, useMemo } from 'react';
import { FileButton } from './FileButton';

type PhotoPickerProps = { photos: File[]; onChange: (photos: File[]) => void; max?: number };

/** «Añadir foto» opens the camera or the gallery; each thumbnail removes its photo when tapped. */
export function PhotoPicker({ photos, onChange, max = 10 }: PhotoPickerProps) {
  const urls = useMemo(() => photos.map((photo) => URL.createObjectURL(photo)), [photos]);
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  return (
    <>
      {photos.length > 0 && (
        <div className="photo-list">
          {photos.map((photo, i) => (
            <button
              key={urls[i]}
              type="button"
              className="photo-list__item"
              aria-label={`Quitar la foto ${i + 1}`}
              onClick={() => onChange(photos.filter((p) => p !== photo))}
            >
              <img src={urls[i]} alt="" />
              <span className="photo-list__remove" aria-hidden="true">
                ×
              </span>
            </button>
          ))}
        </div>
      )}
      {photos.length < max && (
        <FileButton
          label="Añadir foto"
          accept="image/*"
          multiple
          variant="dashed"
          onFiles={(added) => onChange([...photos, ...added].slice(0, max))}
        />
      )}
    </>
  );
}
