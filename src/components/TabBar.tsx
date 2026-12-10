import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/fincas', label: 'Mapa' },
  { to: '/campana', label: 'Campaña' },
  { to: '/dashboards', label: 'Dashboards' },
  { to: '/ajustes', label: 'Ajustes' },
];

/** NavLink matches by prefix, so sub-screens keep their section's tab marked with aria-current. */
export function TabBar() {
  return (
    <nav className="tabbar" aria-label="Navegación principal">
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className="tabbar__link">
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
