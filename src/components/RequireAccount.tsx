import { Navigate, Outlet } from 'react-router-dom';
import { useAccount } from '../data/account/context';

type RequireAccountProps = {
  /** For the screens before signing in: whoever is already in goes on to the app. */
  guest?: boolean;
};

/**
 * Sends each person where they belong: the app once they are in a household (or
 * always, in local mode), «Bienvenida» while they have none, the login otherwise.
 */
export function RequireAccount({ guest }: RequireAccountProps) {
  const { status } = useAccount().state;
  if (status === 'loading') return null;
  if (status === 'noHousehold') return <Navigate to="/bienvenida" replace />;
  if (guest && status === 'ready') return <Navigate to="/fincas" replace />;
  if (!guest && status === 'signedOut') return <Navigate to="/" replace />;
  return <Outlet />;
}
