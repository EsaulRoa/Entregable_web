import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css'; // Importando desde la nueva carpeta styles
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
