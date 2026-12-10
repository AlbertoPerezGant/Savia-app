import { NavLink, useLocation } from 'react-router-dom';

const tabs = [
  { to: '/fincas', label: 'Mapa' },
  { to: '/campana', label: 'Campaña' },
  { to: '/dashboards', label: 'Dashboards' },
  { to: '/ajustes', label: 'Ajustes' },
];

export function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="tabbar" aria-label="Navegación principal">
      {tabs.map((tab) => {
        const active = pathname === tab.to || pathname.startsWith(`${tab.to}/`);
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className="tabbar__link"
            // Sub-screens keep their section's tab highlighted.
            aria-current={active ? 'page' : undefined}
          >
            {tab.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
