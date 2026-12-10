import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/fraunces/600.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { RepositoriesContext } from './data/repositories/context';
import { createMemoryRepositories } from './data/repositories/memory';
import './styles/app.css';

const repositories = createMemoryRepositories();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RepositoriesContext value={repositories}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </RepositoriesContext>
  </StrictMode>,
);
