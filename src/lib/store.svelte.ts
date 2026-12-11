import { buildModel } from './vault';
import { isoDate } from './dates';
import { listStudie, getBlob, getFile, putFile, GitHubError, type Config } from './github';
import type { Model, VaultFile } from './types';

const CFG_KEY = 'studie.config';
const CACHE_KEY = 'studie.cache';

function loadConfig(): Config {
  try { return { repo: '', branch: 'main', token: '', ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; }
  catch { return { repo: '', branch: 'main', token: '' }; }
}

function todayOverride(): string {
  const q = new URLSearchParams(location.search).get('today');
  return q && /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : isoDate(new Date());
}

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k]); }
  }));
  return out;
}

class Store {
  config = $state<Config>(loadConfig());
  files = $state<Record<string, VaultFile>>({});
  lastSync = $state<string>('');
  loading = $state(false);
  saving = $state(0);
  error = $state('');
  today = todayOverride();
  model = $derived<Model>(buildModel(Object.values(this.files), this.today));

  constructor() {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && c.repo === this.config.repo) { this.files = c.files; this.lastSync = c.lastSync; }
    } catch { /* geen cache */ }
  }

  get configured() { return !!this.config.token; }

  saveConfig(c: Partial<Config>) {
    const repoChanged = c.repo !== undefined && c.repo !== this.config.repo;
    this.config = { ...this.config, ...c };
    localStorage.setItem(CFG_KEY, JSON.stringify(this.config));
    if (repoChanged) { this.files = {}; localStorage.removeItem(CACHE_KEY); }
  }

  clearToken() {
    this.saveConfig({ token: '' });
    this.files = {}; this.lastSync = '';
    localStorage.removeItem(CACHE_KEY);
  }

  private persist() {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ repo: this.config.repo, files: this.files, lastSync: this.lastSync }));
  }

  async refresh() {
    if (!this.configured || this.loading) return;
    this.loading = true; this.error = '';
    try {
      const list = await listStudie(this.config);
      const old = this.files;
      const files = await pool(list, 6, async ({ path, sha }) =>
        old[path]?.sha === sha ? old[path] : { path, sha, text: await getBlob(this.config, sha) });
      this.files = Object.fromEntries(files.map(f => [f.path, f]));
      this.lastSync = new Date().toISOString();
      this.persist();
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally { this.loading = false; }
  }

  /** Past een bestand aan en commit het. Optimistisch: eerst lokaal, bij fout terug. */
  async mutate(path: string, edit: (text: string) => string, message: string) {
    const before = this.files[path];
    if (!before) return;
    try { this.files[path] = { ...before, text: edit(before.text) }; }
    catch (e) { this.error = e instanceof Error ? e.message : String(e); return; }
    this.saving++; this.error = '';
    try {
      for (let attempt = 0; ; attempt++) {
        const remote = await getFile(this.config, path);
        const next = edit(remote.text);
        if (next === remote.text) { this.files[path] = { path, sha: remote.sha, text: next }; break; }
        try {
          const sha = await putFile(this.config, path, next, remote.sha, `vault: ${message} (app)`);
          this.files[path] = { path, sha, text: next };
          break;
        } catch (e) {
          if (attempt === 0 && e instanceof GitHubError && (e.status === 409 || e.status === 422)) continue;
          throw e;
        }
      }
      this.persist();
    } catch (e) {
      this.files[path] = before;
      this.error = `Opslaan mislukt: ${e instanceof Error ? e.message : String(e)}`;
    } finally { this.saving--; }
  }
}

export const store = new Store();
