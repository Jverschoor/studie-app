<script lang="ts">
  import { store } from '../lib/store.svelte';
  import Icon from '../components/Icon.svelte';

  let { setup = false }: { setup?: boolean } = $props();
  let repo = $state(store.config.repo);
  let branch = $state(store.config.branch);
  let token = $state('');

  async function save(e: Event) {
    e.preventDefault();
    store.saveConfig({ repo: repo.trim(), branch: branch.trim() || 'main', ...(token.trim() ? { token: token.trim() } : {}) });
    token = '';
    await store.refresh();
    if (!store.error && setup) location.hash = '/week';
  }
  const synced = $derived(store.lastSync ? new Date(store.lastSync).toLocaleString('nl-NL', { dateStyle: 'medium', timeStyle: 'short' }) : 'nog nooit');
</script>

{#if !setup}<a class="back mobile-only" href="#/week"><Icon name="back" size={18} />Week</a>{/if}
<header class="stack" style="gap:8px;padding:4px 4px 12px">
  <h1>{setup ? 'Studie-app koppelen' : 'Instellingen'}</h1>
  {#if setup}<p class="muted" style="margin:0;line-height:1.5">De app leest je studieplanning live uit je privé-vault op GitHub. Daarvoor heeft hij een token nodig dat alleen op dit apparaat wordt bewaard.</p>{/if}
</header>

<form class="wrap" onsubmit={save}>
  <section class="card">
    <div class="card-title">Vault</div>
    <div class="field"><label for="repo">Repository</label><input id="repo" bind:value={repo} autocomplete="off" spellcheck="false" placeholder="eigenaar/vault-repo" required /></div>
    <div class="field"><label for="branch">Branch</label><input id="branch" bind:value={branch} autocomplete="off" spellcheck="false" /></div>
  </section>

  <section class="card">
    <div class="between" style="align-items:center">
      <span class="card-title">GitHub-token</span>
      <span class="pill {store.configured ? 'ok' : 'idle'}">{store.configured ? 'Opgeslagen' : 'Niet ingesteld'}</span>
    </div>
    <div class="field">
      <label for="token">{store.configured ? 'Nieuw token (laat leeg om te houden)' : 'Fine-grained token'}</label>
      <input id="token" type="password" bind:value={token} autocomplete="off" placeholder="github_pat_…" />
    </div>
    <details class="small muted">
      <summary>Hoe maak ik een token?</summary>
      <ol>
        <li>Ga naar <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub → Fine-grained token</a>.</li>
        <li>Repository access: <em>Only select repositories</em> → je vault-repo.</li>
        <li>Permissions → Repository → <em>Contents: Read and write</em>.</li>
        <li>Kies een verloopdatum, maak het token en plak het hier.</li>
      </ol>
    </details>
    <div class="small muted">Alleen op dit apparaat bewaard. Het token gaat alleen naar api.github.com.</div>
    {#if store.configured}<button type="button" class="btn danger" onclick={() => store.clearToken()}>Token wissen</button>{/if}
  </section>

  <button class="btn primary" type="submit" disabled={store.loading}>{store.loading ? 'Bezig…' : setup ? 'Koppelen' : 'Opslaan en verversen'}</button>

  {#if !setup}
  <section class="card">
    <div class="between"><span class="card-title">Laatste sync</span><span>{synced}</span></div>
    <button type="button" class="btn" onclick={() => store.refresh()} disabled={store.loading || !store.configured} style="display:flex;align-items:center;justify-content:center;gap:8px"><Icon name="refresh" size={18} />Nu verversen</button>
  </section>
  {/if}
</form>

<style>
  .back { text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; }
  .wrap { display: flex; flex-direction: column; gap: 12px; max-width: 560px; }
  details ol { padding-left: 20px; line-height: 1.6; }
  summary { cursor: pointer; min-height: 32px; display: flex; align-items: center; color: var(--accent); }
</style>
