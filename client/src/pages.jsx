import { useState } from 'react';
import { api } from './api';
import { EmptyState, ErrorMessage, Icon, LinkButton, PageHeading, ResourceState, StatusBadge } from './components';
import { BuildingForm, FloorForm, LoginForm } from './forms';
import { navigate, useResource } from './hooks';

function BuildingList({ buildings }) {
  if (!buildings.length) return <EmptyState title="No buildings yet"
    action={<LinkButton to="/buildings/new" icon="plus">Add building</LinkButton>}>
    Add a building to start documenting campus spaces.
  </EmptyState>;
  return <div className="table-wrap"><table>
    <thead><tr><th>Building</th><th>Institution</th><th>Floors</th><th>Status</th><th><span className="sr-only">Details</span></th></tr></thead>
    <tbody>{buildings.map((building) => <tr key={building._id}>
      <td><a className="table-name" href={`#/buildings/${building._id}`}>{building.name}</a>
        {building.alternativeName && <small className="subtext">{building.alternativeName}</small>}</td>
      <td>{building.institution || '—'}</td><td>{building.numberOfFloors}</td>
      <td><StatusBadge status={building.status} /></td>
      <td><a className="row-link" aria-label={`View ${building.name}`} href={`#/buildings/${building._id}`}><Icon name="arrow" /></a></td>
    </tr>)}</tbody>
  </table></div>;
}

export function Dashboard() {
  const resource = useResource((signal) => api('/buildings', { signal }), []);
  const buildings = resource.data?.buildings || [];
  const stats = [
    ['Buildings', buildings.length, 'building'],
    ['Declared floors', buildings.reduce((sum, item) => sum + item.numberOfFloors, 0), 'layers'],
    ['Active buildings', buildings.filter((item) => item.status === 'active').length, 'dashboard'],
  ];
  return <>
    <PageHeading eyebrow="Workspace overview" title="Dashboard" description="A clear view of your indoor mapping inventory." />
    <ResourceState {...resource}>
      <div className="stats-grid">{stats.map(([label, value, icon]) => <div className="stat-card" key={label}>
        <div className="stat-icon"><Icon name={icon} size={23} /></div><div className="stat-value">{value}</div><div className="stat-label">{label}</div>
      </div>)}</div>
      <section className="panel section-panel">
        <div className="section-heading"><div><h2>Building inventory</h2><p>Buildings currently registered in the workspace.</p></div>
          <LinkButton secondary to="/buildings">View buildings</LinkButton></div>
        <BuildingList buildings={buildings.slice(0, 5)} />
      </section>
    </ResourceState>
  </>;
}

export function BuildingsPage() {
  const resource = useResource((signal) => api('/buildings', { signal }), []);
  return <>
    <PageHeading eyebrow="Campus inventory" title="Buildings" description="Manage building records and their floor information.">
      <LinkButton to="/buildings/new" icon="plus">Add building</LinkButton>
    </PageHeading>
    <section className="panel"><ResourceState {...resource}><BuildingList buildings={resource.data?.buildings || []} /></ResourceState></section>
  </>;
}

function useDelete() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function remove(path, message, after) {
    if (!window.confirm(message)) return;
    setError('');
    setBusy(true);
    try {
      await api(path, { method: 'DELETE' });
      after();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return { error, busy, remove };
}

export function BuildingDetails({ id, signedIn }) {
  const resource = useResource((signal) => Promise.all([
    api(`/buildings/${id}`, { signal }), api(`/buildings/${id}/floors`, { signal }),
  ]).then(([building, floors]) => ({ ...building, ...floors })), [id]);
  const deletion = useDelete();
  const building = resource.data?.building;
  return <ResourceState {...resource}>{building && <>
    <a className="back-link" href="#/buildings"><Icon name="back" size={17} /> All buildings</a>
    <PageHeading eyebrow="Building details" title={building.name} description={building.alternativeName || 'Building record'}>
      <LinkButton secondary to={`/buildings/${id}/edit`} icon="edit">Edit building</LinkButton>
      <button className="button danger" disabled={!signedIn || deletion.busy}
        onClick={() => deletion.remove(`/buildings/${id}`, 'Delete this building and all its floors?', () => navigate('/buildings'))}>
        <Icon name="trash" size={18} /> Delete
      </button>
    </PageHeading>
    <ErrorMessage error={deletion.error} />
    <section className="panel detail-panel">
      <div className="detail-top"><h2>Building information</h2><StatusBadge status={building.status} /></div>
      <dl className="details-grid">
        {[['Institution', building.institution], ['Address', building.address], ['Declared floors', building.numberOfFloors],
          ['Description', building.description]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value === '' || value == null ? 'Not recorded' : value}</dd></div>)}
      </dl>
    </section>
    <section className="panel section-panel">
      <div className="section-heading"><div><h2>Floors</h2><p>{resource.data.floors.length} recorded floor(s)</p></div>
        <LinkButton to={`/buildings/${id}/floors/new`} icon="plus">Add floor</LinkButton></div>
      {resource.data.floors.length === 0 ? <EmptyState title="No floors recorded">Add a floor when its details are available.</EmptyState>
        : <div className="table-wrap"><table><thead><tr><th>Number</th><th>Floor</th><th>Dimensions</th><th>Actions</th></tr></thead>
          <tbody>{resource.data.floors.map((floor) => <tr key={floor._id}>
            <td><span className="number-chip">{floor.number}</span></td><td className="table-name">{floor.name}</td>
            <td>{floor.dimensions ? `${floor.dimensions.width} × ${floor.dimensions.height} m` : 'Not surveyed'}</td>
            <td><div className="row-actions"><a className="row-link" aria-label={`Edit ${floor.name}`}
              href={`#/buildings/${id}/floors/${floor._id}/edit`}><Icon name="edit" size={18} /></a>
              <button className="row-link" aria-label={`Delete ${floor.name}`} disabled={!signedIn || deletion.busy}
                onClick={() => deletion.remove(`/buildings/${id}/floors/${floor._id}`, 'Delete this floor?', resource.reload)}>
                <Icon name="trash" size={18} /></button></div></td>
          </tr>)}</tbody></table></div>}
    </section>
  </>}</ResourceState>;
}

export function BuildingEditor({ id, signedIn }) {
  const resource = useResource((signal) => id ? api(`/buildings/${id}`, { signal }) : Promise.resolve({}), [id]);
  return <>
    <PageHeading eyebrow="Building management" title={id ? 'Edit building' : 'Add building'}
      description="Enter the building information available today." />
    <ResourceState {...resource}><BuildingForm building={resource.data?.building} signedIn={signedIn} /></ResourceState>
  </>;
}

export function FloorEditor({ buildingId, floorId, signedIn }) {
  const resource = useResource((signal) => api(`/buildings/${buildingId}/floors`, { signal }), [buildingId]);
  const floor = resource.data?.floors.find((item) => item._id === floorId);
  return <>
    <PageHeading eyebrow="Floor management" title={floorId ? 'Edit floor' : 'Add floor'}
      description="Record floor details and add dimensions after surveying." />
    <ResourceState {...resource}>
      {floorId && !floor ? <ErrorMessage error="Floor not found." />
        : <FloorForm buildingId={buildingId} floor={floor} signedIn={signedIn} />}
    </ResourceState>
  </>;
}

export function LoginPage({ onSignedIn }) {
  return <>
    <PageHeading eyebrow="Workspace access" title="Sign in" description="Sign in or create an account to manage building records." />
    <LoginForm onSignedIn={onSignedIn} />
  </>;
}
