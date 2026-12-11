export interface Config { repo: string; branch: string; token: string }

export class GitHubError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const API = 'https://api.github.com';
const enc = (path: string) => path.split('/').map(encodeURIComponent).join('/');

async function gh(cfg: Config, url: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(API + url, {
    ...init,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {})
    }
  });
  if (!res.ok) {
    let msg = res.statusText;
    try { msg = (await res.json()).message || msg; } catch { /* leeg */ }
    const hint = res.status === 401 ? 'Token ongeldig of verlopen.'
      : res.status === 403 ? 'Token heeft geen rechten op deze repo (of limiet bereikt).'
      : res.status === 404 ? 'Repo of branch niet gevonden (of token mag de repo niet zien).' : '';
    throw new GitHubError(res.status, hint ? `${hint} (${res.status}: ${msg})` : `${res.status}: ${msg}`);
  }
  return res.json();
}

function decode(b64: string): string {
  const bin = atob(b64.replace(/\n/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}
function encode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function listStudie(cfg: Config): Promise<{ path: string; sha: string }[]> {
  const data = await gh(cfg, `/repos/${cfg.repo}/git/trees/${encodeURIComponent(cfg.branch)}?recursive=1`);
  return (data.tree as any[])
    .filter(t => t.type === 'blob' && t.path.startsWith('Studie/') && t.path.endsWith('.md'))
    .map(t => ({ path: t.path, sha: t.sha }));
}

export async function getBlob(cfg: Config, sha: string): Promise<string> {
  const data = await gh(cfg, `/repos/${cfg.repo}/git/blobs/${sha}`);
  return decode(data.content);
}

export async function getFile(cfg: Config, path: string): Promise<{ sha: string; text: string }> {
  const data = await gh(cfg, `/repos/${cfg.repo}/contents/${enc(path)}?ref=${encodeURIComponent(cfg.branch)}`);
  return { sha: data.sha, text: decode(data.content) };
}

export async function putFile(cfg: Config, path: string, text: string, sha: string, message: string): Promise<string> {
  const data = await gh(cfg, `/repos/${cfg.repo}/contents/${enc(path)}`, {
    method: 'PUT',
    body: JSON.stringify({ message, content: encode(text), sha, branch: cfg.branch })
  });
  return data.content.sha;
}
