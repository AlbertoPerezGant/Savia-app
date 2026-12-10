import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { PageTitle } from '../components/PageTitle';
import { ParcelTreeMap } from '../components/ParcelTreeMap';
import { useQuery } from '../data/useQuery';
import { formatDetails } from '../lib/format';

const baseOptions = [
  { value: 'ortho', label: 'Ortofoto' },
  { value: 'topo', label: 'Topográfico' },
] as const;

export function MapLayers() {
  const { farmId = '' } = useParams();
  const data = useQuery(async (r) => ({ farm: await r.farms.get(farmId) }), [farmId]);
  const [base, setBase] = useState<'ortho' | 'topo'>('ortho');
  const [layers, setLayers] = useState({ sigpac: true, cadastre: false, trees: true });
  if (!data) return null;
  const { farm } = data;
  if (!farm) return <Navigate to="/fincas" replace />;

  const toggle = (key: keyof typeof layers) => setLayers((l) => ({ ...l, [key]: !l[key] }));

  return (
    <>
      <PageTitle eyebrow={formatDetails([farm.name, farm.parcels[0]?.name])} title="Mapa y capas" />
      <ChipGroup
        label="Mapa base"
        options={baseOptions}
        value={base}
        onChange={setBase}
        size="md"
        className="toolbar"
      />
      <ParcelTreeMap base={base} showBoundary={layers.sigpac} showTrees={layers.trees} />
      <div className="map-legend">
        <span>Oscuro: productivo</span>
        <span>Claro: joven</span>
        <span>Marrón: enfermo</span>
      </div>

      <Card style={{ margin: '12px 20px 0', borderRadius: 16, padding: '14px 16px' }}>
        <fieldset style={{ border: 0, margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <legend style={{ fontSize: 14, fontWeight: 700, marginBottom: 2, padding: 0 }}>Capas</legend>
          <label className="checkbox-row">
            <input type="checkbox" checked={layers.sigpac} onChange={() => toggle('sigpac')} />
            SIGPAC · recintos
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={layers.cadastre} onChange={() => toggle('cadastre')} />
            Catastro · parcelas
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={layers.trees} onChange={() => toggle('trees')} />
            Mis olivos · estado
          </label>
          <label className="checkbox-row checkbox-row--disabled">
            <input type="checkbox" disabled />
            NDVI Sentinel-2 · fase 2
          </label>
        </fieldset>
      </Card>
    </>
  );
}
