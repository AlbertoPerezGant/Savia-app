import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/fraunces/600.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { AccountContext } from './data/account/context';
import { RepositoriesContext } from './data/repositories/context';
import { createSession } from './data/session';
import { SyncContext } from './data/sync/context';
import { requestPersistentStorage } from './lib/storage';
import './styles/app.css';

const { repositories, account, sync } = createSession();
requestPersistentStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RepositoriesContext value={repositories}>
      <AccountContext value={account}>
        <SyncContext value={sync}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </SyncContext>
      </AccountContext>
    </RepositoriesContext>
  </StrictMode>,
);
