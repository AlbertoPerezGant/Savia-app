import { useState } from 'react';
import { Button } from '../components/Button';
import { FileButton } from '../components/FileButton';
import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';
import { useAccount } from '../data/account/context';
import { useRepositories } from '../data/repositories/context';
import { usePendingChanges } from '../data/sync/context';
import { useQuery } from '../data/useQuery';
import { today } from '../lib/dates';
import { downloadFile } from '../lib/download';
import { formatCount, formatDetails } from '../lib/format';

export function Settings() {
  const repositories = useRepositories();
  const { account, state } = useAccount();
  const pending = usePendingChanges();
  const signedIn = state.status === 'ready';
  const [status, setStatus] = useState('');
  const hasSample = useQuery((r) => r.sampleData.exists(), []);

  async function exportCopy() {
    const backup = await repositories.backup.export();
    const file = new Blob([JSON.stringify(backup)], { type: 'application/json' });
    downloadFile(`savia-copia-${today()}.json`, file);
    setStatus('Copia exportada. Guárdala fuera del móvil, por ejemplo en tu correo o en la nube.');
  }

  async function importCopy(file: File) {
    if (!window.confirm('Se añadirá lo que hay en la copia. Lo que ya tienes en el móvil no se borra. ¿Seguir?'))
      return;
    try {
      const counts = await repositories.backup.import(JSON.parse(await file.text()));
      setStatus(
        `Copia importada: ${formatDetails([
          formatCount(counts.farms, 'finca', 'fincas'),
          formatCount(counts.parcels, 'parcela', 'parcelas'),
          formatCount(counts.works, 'labor', 'labores'),
          formatCount(counts.photos, 'foto', 'fotos'),
        ])}.`,
      );
    } catch (error) {
      setStatus(
        error instanceof SyntaxError || !(error instanceof Error)
          ? 'El archivo no es una copia de Savia o está dañado.'
          : error.message,
      );
    }
  }

  function signOut() {
    const unsent = pending
      ? `Hay ${formatCount(pending, 'cambio', 'cambios')} sin enviar: si cierras la sesión ahora, se perderán. `
      : '';
    if (window.confirm(`${unsent}Se borrarán del móvil los datos de la familia. ¿Cerrar sesión?`))
      void account.signOut();
  }

  async function clearSample() {
    if (!window.confirm('Se borrarán las fincas de ejemplo y todo lo registrado en ellas. ¿Seguir?')) return;
    await repositories.sampleData.clear();
    setStatus('Datos de ejemplo borrados. Ya puedes añadir tus fincas en Mis fincas.');
  }

  return (
    <>
      <PageTitle eyebrow="Cuenta y archivo" title="Ajustes" />
      <div className="stack">
        <NavRow
          to="/ajustes/documentos"
          title="Documentos"
          subtitle="Seguros, arrendamientos, escrituras"
          height={64}
        />
        {signedIn && <NavRow to="/ajustes/miembros" title="Miembros" subtitle={state.householdName} height={64} />}
        {signedIn ? (
          <NavRow onClick={signOut} title="Cerrar sesión" subtitle={state.email} height={64} />
        ) : (
          <NavRow to="/" title="Cerrar sesión" height={56} />
        )}
      </div>

      <h2 className="section-title">Copia de seguridad</h2>
      <div className="stack stack--flush-top">
        <p className="muted">
          {signedIn
            ? 'Los datos están en este móvil y en la nube de la familia. También puedes exportar una copia.'
            : 'Los datos solo están en este móvil. Exporta una copia de vez en cuando y guárdala en otro sitio.'}
        </p>
        <Button variant="outline" onClick={exportCopy}>
          Exportar copia
        </Button>
        <FileButton label="Importar copia" accept="application/json,.json" onFiles={([file]) => importCopy(file)} />
      </div>

      {hasSample && (
        <>
          <h2 className="section-title">Datos de ejemplo</h2>
          <div className="stack stack--flush-top">
            <p className="muted">El Collado y La Solana son fincas de ejemplo. Bórralas para empezar con las tuyas.</p>
            <Button variant="outline" onClick={clearSample}>
              Borrar datos de ejemplo
            </Button>
          </div>
        </>
      )}

      <div className="stack stack--flush-top" role="status">
        {status && <p className="muted">{status}</p>}
      </div>
    </>
  );
}
