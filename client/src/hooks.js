import { useCallback, useEffect, useState } from 'react';

export function useRoute() {
  const readRoute = () => window.location.hash.slice(1) || '/dashboard';
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}

export function navigate(path) {
  window.location.hash = path;
}

export function useResource(loader, dependencies) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: '' });
    loader(controller.signal)
      .then((data) => setState({ loading: false, data, error: '' }))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setState({ loading: false, data: null, error: error.message || 'Unable to connect to the API.' });
        }
      });
    return () => controller.abort();
    // The caller supplies the values used by the loader.
  }, [...dependencies, revision]);
  return { ...state, reload };
}
