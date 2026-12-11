<script lang="ts">
  import { onMount } from 'svelte';
  import { store } from './lib/store.svelte';
  import { route } from './lib/view.svelte';
  import Icon from './components/Icon.svelte';
  import Week from './screens/Week.svelte';
  import Vakken from './screens/Vakken.svelte';
  import Vakdetail from './screens/Vakdetail.svelte';
  import Deadlines from './screens/Deadlines.svelte';
  import Instellingen from './screens/Instellingen.svelte';

  const tabs = [
    { path: '/week', label: 'Week', icon: 'week' },
    { path: '/vakken', label: 'Vakken', icon: 'vakken' },
    { path: '/deadlines', label: 'Deadlines', icon: 'deadlines' }
  ];
  const section = $derived(route.path.startsWith('/vak/') ? '/vakken' : route.path);
  const vakName = $derived(route.path.startsWith('/vak/') ? decodeURIComponent(route.path.slice(5)) : '');
  const synced = $derived(store.lastSync ? new Date(store.lastSync).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '');

  onMount(() => {
    store.refresh();
    const onVis = () => { if (document.visibilityState === 'visible') store.refresh(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  });
</script>

{#if !store.configured}
  <main class="setup"><Instellingen setup /></main>
{:else}
<div class="shell">
  <nav class="side" aria-label="Hoofdmenu">
    <div class="brand">Premaster AI</div>
    {#each tabs as t}
      <a href="#{t.path}" class:cur={section === t.path}><Icon name={t.icon} size={20} />{t.label === 'Week' ? 'Deze week' : t.label}</a>
    {/each}
    <a href="#/instellingen" class:cur={section === '/instellingen'}><Icon name="settings" size={20} />Instellingen</a>
    <div class="syncinfo">
      <button class="sync" onclick={() => store.refresh()} disabled={store.loading} aria-label="Verversen"><Icon name="refresh" size={16} /></button>
      <span>{store.loading ? 'Verversen…' : synced ? `Gesynchroniseerd ${synced}` : 'Nog niet gesynchroniseerd'}</span>
    </div>
  </nav>

  <main class="content">
    {#if store.error}<div class="banner" role="alert">{store.error} <button onclick={() => (store.error = '')} aria-label="Sluiten">×</button></div>{/if}
    {#if store.saving}<div class="saving" aria-live="polite">Opslaan in vault…</div>{/if}
    {#if !Object.keys(store.files).length && store.loading}
      <div class="muted" style="padding:24px 4px">Vault laden…</div>
    {:else if vakName}<Vakdetail name={vakName} />
    {:else if section === '/vakken'}<Vakken />
    {:else if section === '/deadlines'}<Deadlines />
    {:else if section === '/instellingen'}<Instellingen />
    {:else}<Week />{/if}
  </main>

  <nav class="tabs" aria-label="Tabs">
    {#each tabs as t}
      <a href="#{t.path}" class:cur={section === t.path}><Icon name={t.icon} />{t.label}</a>
    {/each}
  </nav>
</div>
{/if}

<style>
  .setup { max-width: 600px; margin: 0 auto; padding: max(28px, env(safe-area-inset-top)) 16px 40px; }
  .shell { min-height: 100vh; display: flex; flex-direction: column; }
  .content { flex: 1; padding: max(24px, env(safe-area-inset-top)) 16px calc(100px + env(safe-area-inset-bottom)); width: 100%; max-width: 1180px; }
  .side { display: none; }
  .tabs { position: fixed; left: 0; right: 0; bottom: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: rgba(20, 22, 27, .96); backdrop-filter: blur(8px); border-top: 1px solid var(--line); padding: 6px 8px calc(8px + env(safe-area-inset-bottom)); z-index: 5; }
  .tabs a { min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: var(--muted); font-size: 12px; text-decoration: none; }
  .tabs a.cur { color: var(--accent); font-weight: 600; }
  .banner { background: var(--warn-bg); color: var(--warn); border-radius: 12px; padding: 10px 12px; margin-bottom: 12px; display: flex; justify-content: space-between; gap: 8px; font-size: 14px; }
  .banner button { background: none; border: 0; color: inherit; font-size: 20px; min-width: 32px; }
  .saving { position: fixed; top: max(12px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); background: var(--card2); border: 1px solid var(--line); border-radius: 99px; padding: 6px 14px; font-size: 13px; z-index: 10; }
  @media (min-width: 900px) {
    .shell { flex-direction: row; }
    .tabs { display: none; }
    .side { display: flex; flex-direction: column; gap: 4px; width: 240px; flex: none; padding: 28px 16px; border-right: 1px solid var(--line); background: var(--bg2); position: sticky; top: 0; height: 100vh; }
    .brand { font-family: var(--head); font-size: 20px; font-weight: 700; padding: 0 12px 20px; }
    .side a { min-height: 44px; display: flex; align-items: center; gap: 10px; padding: 0 12px; border-radius: 10px; color: var(--muted); font-size: 15px; text-decoration: none; }
    .side a.cur { background: var(--card2); color: var(--text); font-weight: 600; }
    .syncinfo { margin-top: auto; display: flex; align-items: center; gap: 8px; padding: 0 4px; font-size: 12px; color: var(--muted); }
    .sync { width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--line); background: var(--card); color: var(--muted); display: flex; align-items: center; justify-content: center; }
    .content { padding: 32px clamp(16px, 3vw, 40px) 40px; }
  }
</style>
