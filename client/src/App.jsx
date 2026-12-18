import { useEffect, useState } from 'react';
import { getHealth } from './api';

function CompassMark() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#17473e" />
      <path d="m25.8 11.4-3.7 10.7-8 6.5 3.7-10.7 8-6.5Z" fill="#f1cd86" />
      <circle cx="20" cy="20" r="2" fill="#17473e" />
    </svg>
  );
}

function FloorPlan() {
  return (
    <svg className="floor-plan" viewBox="0 0 440 310" role="img" aria-label="Illustrative floor plan of the Arts Building">
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#b7ccc0" strokeWidth=".7" />
        </pattern>
      </defs>
      <rect width="440" height="310" fill="url(#grid)" />
      <g stroke="#467466" strokeWidth="2" strokeLinejoin="round">
        <path d="M44 59H170V39H270V59H396V247H270V265H170V247H44Z" fill="#f8f5e9" />
        <path d="M44 121H396M44 184H396M170 59V121M270 59V121M104 59V121M332 59V121M104 184V247M170 184V247M270 184V247M332 184V247" fill="none" />
        <path d="M170 59H270M170 247H270" fill="none" />
      </g>
      <g fill="#d9e5d8" stroke="#467466" strokeWidth="1.5">
        <rect x="180" y="48" width="80" height="61" rx="2" />
        <rect x="180" y="195" width="80" height="61" rx="2" />
      </g>
      <path d="M74 153H220V218" stroke="#c28a36" strokeWidth="4" strokeDasharray="7 6" fill="none" strokeLinecap="round" />
      <circle cx="74" cy="153" r="7" fill="#17473e" stroke="#fff" strokeWidth="3" />
      <circle cx="220" cy="218" r="8" fill="#c28a36" stroke="#fff" strokeWidth="3" />
      <g fill="#718d7e">
        <rect x="57" y="76" width="31" height="3" rx="1" />
        <rect x="117" y="76" width="34" height="3" rx="1" />
        <rect x="285" y="76" width="32" height="3" rx="1" />
        <rect x="346" y="76" width="34" height="3" rx="1" />
        <rect x="57" y="202" width="31" height="3" rx="1" />
        <rect x="117" y="202" width="34" height="3" rx="1" />
        <rect x="285" y="202" width="32" height="3" rx="1" />
        <rect x="346" y="202" width="34" height="3" rx="1" />
      </g>
    </svg>
  );
}

export default function App() {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    const controller = new AbortController();
    getHealth(controller.signal)
      .then(() => setApiStatus('online'))
      .catch((error) => {
        if (error.name !== 'AbortError') setApiStatus('offline');
      });
    return () => controller.abort();
  }, []);

  const statusText = {
    checking: 'Checking API',
    online: 'API connected',
    offline: 'API unavailable',
  };

  return (
    <div className="min-h-screen">
      <header className="site-header">
        <div className="shell flex items-center justify-between gap-4">
          <a className="brand flex items-center gap-3" href="#home">
            <span className="brand-mark"><CompassMark /></span>
            <span>DU Indoor Navigator</span>
          </a>
          <nav aria-label="Main navigation" className="flex items-center gap-5">
            <a href="#home" className="nav-home">Home</a>
            <a href="#about">About</a>
          </nav>
        </div>
      </header>

      <main id="home" className="shell">
        <section className="hero grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="eyebrow"><span /> University of Dhaka</div>
            <h1>Find your way around the Arts Building.</h1>
            <p className="intro">A foundation for indoor mapping at the University of Dhaka. Explore the building and discover a clearer way to navigate its floors.</p>
            <a href="#about" className="primary-link">Explore the project <span aria-hidden="true">→</span></a>
          </div>
          <div className="map-card">
            <div className="map-heading flex items-center justify-between gap-2">
              <div><div className="small-label">BUILDING OVERVIEW</div><h2>Arts Building</h2></div>
              <span className="floor-badge">5 floors</span>
            </div>
            <div className="map-art"><FloorPlan /></div>
            <div className="map-caption flex items-center justify-between gap-2">
              <span>কলাভবন · University of Dhaka</span>
              <span>Illustration</span>
            </div>
          </div>
        </section>

        <section id="about" className="about-section">
          <div className="small-label">PROJECT OVERVIEW</div>
          <h2>Built for campus spaces</h2>
          <p>This project starts with the five-floor Arts Building. Interactive maps and route planning will come in future releases.</p>
          <div className="status" role="status">
            <span className={`status-dot ${apiStatus}`} /> {statusText[apiStatus]}
          </div>
        </section>
      </main>
      <footer className="shell footer">DU Indoor Navigator · University of Dhaka</footer>
    </div>
  );
}
