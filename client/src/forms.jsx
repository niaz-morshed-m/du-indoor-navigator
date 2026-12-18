import { useState } from 'react';
import { api, saveToken } from './api';
import { ErrorMessage, Field, LinkButton } from './components';
import { navigate } from './hooks';

function SignInNotice() {
  return <div className="notice">Sign in to save changes. <a className="text-button" href="#/login">Sign in</a></div>;
}

export function BuildingForm({ building, signedIn }) {
  const [values, setValues] = useState({
    name: building?.name || '',
    alternativeName: building?.alternativeName || '',
    institution: building?.institution || '',
    address: building?.address || '',
    description: building?.description || '',
    numberOfFloors: building?.numberOfFloors ?? 0,
    status: building?.status || 'active',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const change = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const data = await api(building ? `/buildings/${building._id}` : '/buildings', {
        method: building ? 'PATCH' : 'POST',
        body: { ...values, numberOfFloors: Number(values.numberOfFloors) },
      });
      navigate(`/buildings/${data.building._id}`);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <form className="panel form-panel" onSubmit={submit}>
    <div className="form-grid">
      <Field label="Building name"><input required maxLength={150} value={values.name} onChange={change('name')} /></Field>
      <Field label="Alternative name"><input maxLength={150} value={values.alternativeName} onChange={change('alternativeName')} /></Field>
      <Field label="Institution"><input maxLength={150} value={values.institution} onChange={change('institution')} /></Field>
      <Field label="Address"><input maxLength={500} value={values.address} onChange={change('address')} /></Field>
      <Field label="Number of floors" hint="Declared building total. Floor records are managed separately.">
        <input type="number" required min="0" step="1" value={values.numberOfFloors} onChange={change('numberOfFloors')} />
      </Field>
      <Field label="Status"><select value={values.status} onChange={change('status')}>
        <option value="active">Active</option><option value="inactive">Inactive</option>
      </select></Field>
      <Field label="Description" wide><textarea rows="4" maxLength={2000} value={values.description} onChange={change('description')} /></Field>
    </div>
    {!signedIn && <SignInNotice />}
    <ErrorMessage error={error} />
    <div className="form-actions">
      <button className="button" disabled={!signedIn || saving}>{saving ? 'Saving…' : 'Save building'}</button>
      <LinkButton secondary to={building ? `/buildings/${building._id}` : '/buildings'}>Cancel</LinkButton>
    </div>
  </form>;
}

export function FloorForm({ buildingId, floor, signedIn }) {
  const [values, setValues] = useState({
    name: floor?.name || '',
    number: floor?.number ?? '',
    width: floor?.dimensions?.width ?? '',
    height: floor?.dimensions?.height ?? '',
    description: floor?.description || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const change = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    setError('');
    if ((values.width === '') !== (values.height === '')) {
      setError('Enter both dimensions or leave both blank.');
      return;
    }
    setSaving(true);
    try {
      await api(`/buildings/${buildingId}/floors${floor ? `/${floor._id}` : ''}`, {
        method: floor ? 'PATCH' : 'POST',
        body: {
          name: values.name, number: Number(values.number), description: values.description,
          dimensions: values.width === '' ? null : { width: Number(values.width), height: Number(values.height) },
        },
      });
      navigate(`/buildings/${buildingId}`);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <form className="panel form-panel" onSubmit={submit}>
    <div className="form-grid">
      <Field label="Floor name"><input required maxLength={150} value={values.name} onChange={change('name')} /></Field>
      <Field label="Floor number" hint="Use 0 for the ground floor.">
        <input required type="number" step="1" value={values.number} onChange={change('number')} />
      </Field>
      <Field label="Width (meters)"><input type="number" min="0.000001" step="any" value={values.width} onChange={change('width')} /></Field>
      <Field label="Height (meters)" hint="Leave dimensions blank until surveyed.">
        <input type="number" min="0.000001" step="any" value={values.height} onChange={change('height')} />
      </Field>
      <Field label="Description" wide><textarea rows="4" maxLength={2000} value={values.description} onChange={change('description')} /></Field>
    </div>
    {!signedIn && <SignInNotice />}
    <ErrorMessage error={error} />
    <div className="form-actions">
      <button className="button" disabled={!signedIn || saving}>{saving ? 'Saving…' : 'Save floor'}</button>
      <LinkButton secondary to={`/buildings/${buildingId}`}>Cancel</LinkButton>
    </div>
  </form>;
}

export function LoginForm({ onSignedIn }) {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const result = await api(`/auth/${register ? 'register' : 'login'}`, {
        method: 'POST', body: { email, password },
      });
      saveToken(result.token);
      onSignedIn();
      navigate('/buildings');
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <form className="panel form-panel login-form" onSubmit={submit}>
    <Field label="Email"><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
    <Field label="Password"><input type="password" required minLength={8} autoComplete={register ? 'new-password' : 'current-password'}
      value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
    <ErrorMessage error={error} />
    <button className="button" disabled={saving}>{saving ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
    <button type="button" className="text-button" onClick={() => { setRegister(!register); setError(''); }}>
      {register ? 'Use an existing account' : 'Create an account'}
    </button>
  </form>;
}
