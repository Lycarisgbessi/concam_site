let inMemoryBearerToken: string | null = null;

export function setAdminBearerToken(token: string | null): void {
  inMemoryBearerToken = token;
}

export function getAdminBearerToken(): string | null {
  return inMemoryBearerToken;
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (inMemoryBearerToken) {
    headers.set('Authorization', `Bearer ${inMemoryBearerToken}`);
  }
  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const errMsg = data?.error || `Erreur serveur (${response.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}
