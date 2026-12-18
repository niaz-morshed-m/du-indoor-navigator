const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export async function getHealth(signal) {
  const response = await fetch(`${apiUrl}/health`, { signal });
  if (!response.ok) {
    throw new Error('The API could not be reached.');
  }
  return response.json();
}
