import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App, normalizePath } from './App';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (root.firstElementChild && root.dataset.prerenderedRoute === normalizePath(window.location.pathname)) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
