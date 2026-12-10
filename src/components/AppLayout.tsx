import { Outlet } from 'react-router-dom';
import { AppHeader } from './AppHeader';
import { TabBar } from './TabBar';

/** Brand header, scrolling screen content and the bottom tab bar. */
export function AppLayout() {
  return (
    <div className="app">
      <AppHeader />
      <main className="app__body">
        <Outlet />
      </main>
      <TabBar />
    </div>
  );
}
