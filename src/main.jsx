import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './adaptiveLayout.css';
import {installAdaptiveLayout} from './utils/adaptiveLayout';
import { installIOSViewportFix } from './utils/iosViewportFix';

installIOSViewportFix();
installAdaptiveLayout();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
