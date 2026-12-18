const icons = {
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4Z" /></>,
  dashboard: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /></>,
  building: <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h1m4 0h1m-6 4h1m4 0h1" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="m4 20 4.5-1 11-11-3.5-3.5-11 11L4 20ZM14 6.5 17.5 10" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 10v7m4-7v7" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-5 3.5-8 8-8s8 3 8 8" /></>,
};

export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

export function LinkButton({ to, children, icon, secondary = false }) {
  return <a className={`button ${secondary ? 'secondary' : ''}`} href={`#${to}`}>
    {icon && <Icon name={icon} size={18} />}{children}
  </a>;
}

export function PageHeading({ eyebrow, title, description, children }) {
  return <div className="page-heading">
    <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>
      {description && <p>{description}</p>}</div>
    {children && <div className="heading-actions">{children}</div>}
  </div>;
}

export function ResourceState({ loading, error, reload, children }) {
  if (loading) return <div className="notice" role="status">Loading…</div>;
  if (error) return <div className="notice error" role="alert">
    <span>{error}</span>{reload && <button className="text-button" onClick={reload}>Try again</button>}
  </div>;
  return children;
}

export function EmptyState({ title, children, action }) {
  return <div className="empty-state">
    <div className="empty-icon"><Icon name="layers" size={25} /></div>
    <h3>{title}</h3><p>{children}</p>{action}
  </div>;
}

export function StatusBadge({ status }) {
  return <span className={`badge ${status === 'active' ? 'active' : 'inactive'}`}>
    <span />{status === 'active' ? 'Active' : 'Inactive'}
  </span>;
}

export function Field({ label, hint, children, wide = false }) {
  return <label className={`field ${wide ? 'wide' : ''}`}>
    <span>{label}</span>{children}{hint && <small>{hint}</small>}
  </label>;
}

export function ErrorMessage({ error }) {
  return error ? <div className="notice error" role="alert">{error}</div> : null;
}
