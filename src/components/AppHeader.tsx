import { Link } from 'react-router-dom';
import { LogoMark } from './LogoMark';

export function AppHeader() {
  return (
    <Link to="/fincas" className="app-header" aria-label="Savia, ir a Mis fincas">
      <LogoMark size={28} drop="var(--white)" leaf="var(--olive-600)" />
      <span className="wordmark">Savia</span>
    </Link>
  );
}
