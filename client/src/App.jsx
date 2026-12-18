import { useEffect, useState } from 'react';
import { getToken, saveToken } from './api';
import { Icon } from './components';
import { navigate, useRoute } from './hooks';
import { BuildingDetails, BuildingEditor, BuildingsPage, Dashboard, FloorEditor, LoginPage } from './pages';

function App() {
  const route = useRoute();
  const [signedIn, setSignedIn] = useState(Boolean(getToken()));
  useEffect(() => {
    const update = () => setSignedIn(Boolean(getToken()));
    window.addEventListener('du-auth-change', update);
    return () => window.removeEventListener('du-auth-change', update);
  }, []);
  const parts = route.split('/').filter(Boolean);
  let page;
  if (route === '/dashboard') page = <Dashboard />;
  else if (route === '/buildings') page = <BuildingsPage />;
  else if (route === '/buildings/new') page = <BuildingEditor signedIn={signedIn} />;
  else if (parts[0] === 'buildings' && parts.length === 2) page = <BuildingDetails id={parts[1]} signedIn={signedIn} />;
  else if (parts[0] === 'buildings' && parts[2] === 'edit' && parts.length === 3) page = <BuildingEditor id={parts[1]} signedIn={signedIn} />;
  else if (parts[0] === 'buildings' && parts[2] === 'floors' && parts[3] === 'new' && parts.length === 4) {
    page = <FloorEditor buildingId={parts[1]} signedIn={signedIn} />;
  } else if (parts[0] === 'buildings' && parts[2] === 'floors' && parts[4] === 'edit' && parts.length === 5) {
    page = <FloorEditor buildingId={parts[1]} floorId={parts[3]} signedIn={signedIn} />;
  } else if (route === '/login') page = <LoginPage onSignedIn={() => setSignedIn(true)} />;
  else page = <div className="notice">Page not found. <a className="text-button" href="#/dashboard">Go to dashboard</a></div>;

  return <div className="app-layout">
    <aside className="sidebar">
      <a href="#/dashboard" className="brand">
        <span className="brand-icon"><Icon name="compass" size={26} /></span>
        <span>DU Indoor<br />Navigator</span>
      </a>
      <div className="sidebar-label">Workspace</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        <a href="#/dashboard" className={route === '/dashboard' ? 'selected' : ''}><Icon name="dashboard" /> Dashboard</a>
        <a href="#/buildings" className={route.startsWith('/buildings') ? 'selected' : ''}><Icon name="building" /> Buildings</a>
      </nav>
      <div className="sidebar-footer"><div className="sidebar-rule" /><span>University of Dhaka</span><small>Indoor mapping workspace</small></div>
    </aside>
    <div className="main-column">
      <header className="topbar">
        <span className="topbar-label">Administration</span>
        <div className="account-actions">{signedIn
          ? <button className="button secondary" onClick={() => { saveToken(null); navigate('/dashboard'); }}>Sign out</button>
          : <a className="button secondary" href="#/login"><Icon name="user" size={17} /> Sign in</a>}</div>
      </header>
      <main className="content" key={route}>{page}</main>
    </div>
  </div>;
}

export default App;
