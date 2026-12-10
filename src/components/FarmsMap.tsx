/** Overview map of the family's parcels (illustrative, not geo-referenced). */
export function FarmsMap() {
  return (
    <div className="map">
      <svg viewBox="0 0 350 300" role="img" aria-label="Mapa con tres parcelas">
        <path d="M0 230 C90 190 150 260 350 210" stroke="var(--cream)" strokeWidth="10" fill="none" />
        <polygon
          points="30,30 160,20 175,120 45,135"
          fill="var(--olive-600)"
          fillOpacity="0.85"
          stroke="var(--olive-800)"
          strokeWidth="2"
        />
        <polygon
          points="195,45 320,60 305,150 205,140"
          fill="var(--olive-500)"
          fillOpacity="0.85"
          stroke="var(--olive-800)"
          strokeWidth="2"
        />
        <polygon
          points="60,165 190,175 175,270 40,255"
          fill="var(--amber-500)"
          fillOpacity="0.8"
          stroke="var(--amber-700)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
