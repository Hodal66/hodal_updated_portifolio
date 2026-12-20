import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import './index.css';

const container = document.getElementById('root');
const app = (
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);

// Public pages ship pre-rendered HTML, which React takes over (hydrates).
// The app shell (dashboard, sign-in) arrives empty and is rendered here, and
// the shared 404 page is re-rendered for the address that was requested.
if (container.hasChildNodes() && !container.hasAttribute('data-not-found')) ReactDOM.hydrateRoot(container, app);
else ReactDOM.createRoot(container).render(app);
