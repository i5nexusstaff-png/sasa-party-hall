// Used only while building: turns each page into HTML (scripts/prerender.mjs).
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';

const base = import.meta.env.BASE_URL;

export const render = (path) =>
  renderToString(
    <React.StrictMode>
      <StaticRouter basename={base} location={`${base}${path.slice(1)}`}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </StaticRouter>
    </React.StrictMode>
  );

export { headFor } from './seo/head';
export { address, notFound, pages } from './seo/pages';
export { galleryImages } from './data/gallery';
export { faqGroups } from './data/faqs';
export { capacity, site, venueDescription, venueSpaces } from './data/siteData';
