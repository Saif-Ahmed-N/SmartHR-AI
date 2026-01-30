import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { SmartHRProvider } from './context/SmartHRContext.jsx'; // <--- IMPORT THIS

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SmartHRProvider> {/* <--- WRAP APP WITH THIS TAG */}
      <App />
    </SmartHRProvider>
  </React.StrictMode>,
);