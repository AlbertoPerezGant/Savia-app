import { NavRow } from '../components/NavRow';
import { PageTitle } from '../components/PageTitle';

export function Settings() {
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
        <NavRow to="/" title="Cerrar sesión" height={56} />
      </div>
    </>
  );
}
