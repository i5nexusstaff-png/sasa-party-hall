import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { pageFor } from './seo/pages';
import { startButtonMotion } from './utils/buttonMotion';
import './index.css';

startButtonMotion();

// The folder the site sits in: '/', or '/test/' for the trial version
const base = import.meta.env.BASE_URL;
const pathname = `/${window.location.pathname.slice(base.length)}`;

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter basename={base}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// On the live site the page is already there as HTML (scripts/prerender.mjs) and React
// takes it over. While developing, or if the server sent a different page, it starts fresh.
if (root.dataset.page === pageFor(pathname).path) {
  ReactDOM.hydrateRoot(root, app);
} else {
  root.replaceChildren();
  ReactDOM.createRoot(root).render(app);
}
document.getElementById('other-page')?.remove();
