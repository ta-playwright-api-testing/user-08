const API_BASE = (process.env.BASE_URL ?? 'http://localhost:8080').replace(/\/$/, '');
const UI_BASE = (process.env.UI_BASE_URL ?? 'http://localhost').replace(/\/$/, '');

/** Абсолютний URL: BASE_URL може мати префікс `/dev`, а шлях `/api/...` його не повинен з’їдати. */
export function apiUrl(path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${suffix}`;
}

export function uiUrl(path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${UI_BASE}${suffix}`;
}
