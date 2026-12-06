import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

class StartupErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Erreur au démarrage de Rmi-Dist :', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ maxWidth: 760, margin: '10vh auto', padding: 24, fontFamily: 'Arial, sans-serif', color: '#44343a' }}>
          <h1 style={{ color: '#8e365b' }}>Rmi-Dist rencontre un problème</h1>
          <p>L’application n’a pas pu afficher cette page. Le détail technique ci-dessous aidera à identifier la correction.</p>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', padding: 16, background: '#f7eef1', borderRadius: 8, fontSize: 13 }}>{String(this.state.error?.stack || this.state.error?.message || this.state.error)}</pre>
          <button onClick={() => window.location.reload()} style={{ padding: '11px 18px', background: '#8e365b', color: 'white', border: 0, borderRadius: 6, cursor: 'pointer' }}>Recharger la page</button>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  document.body.innerHTML = '<main style="font-family:Arial,sans-serif;padding:32px"><h1>Rmi-Dist : zone d’affichage introuvable</h1><p>Le conteneur principal #root est absent du document.</p></main>';
} else {
  createRoot(rootElement).render(
    <React.StrictMode>
      <StartupErrorBoundary><App /></StartupErrorBoundary>
    </React.StrictMode>
  );
}
