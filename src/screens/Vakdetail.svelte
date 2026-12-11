<script lang="ts">
  import { store } from '../lib/store.svelte';
  import { schedule } from '../lib/vault';
  import { setLeStatus } from '../lib/edits';
  import { deelDeadlines } from '../lib/view.svelte';
  import { dayShort, short } from '../lib/dates';
  import Icon from '../components/Icon.svelte';
  import type { LeStatus } from '../lib/types';

  let { name }: { name: string } = $props();
  const m = $derived(store.model);
  const mod = $derived(m.modules.find(x => x.name === name));
  const delen = $derived(mod ? [...new Set(mod.leereenheden.map(l => l.deel))].sort() : []);
  let deel = $state(1);
  const units = $derived(mod ? mod.leereenheden.filter(l => delen.length < 2 || l.deel === deel) : []);
  const s = $derived(mod ? schedule(m, mod) : null);
  const points = $derived.by(() => {
    if (!mod) return [];
    const out: { date: string; text: string; warn?: boolean; strong?: boolean }[] = [];
    for (const d of deelDeadlines(m, mod)) out.push({ date: d.date, text: `Deel ${d.deel} af` });
    for (const d of m.deadlines.filter(x => x.module === mod.name)) {
      if (d.afmeldenTot) out.push({ date: d.afmeldenTot, text: 'Beslismoment: laatste dag afmelden met behoud van kans', warn: true });
      out.push({ date: d.date, text: d.soort === 'inschrijving' ? 'Uiterste aanmelddatum' : `${d.title}${d.tijd ? ' ' + d.tijd : ''}`, warn: d.soort === 'inschrijving', strong: d.soort === 'tentamen' });
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  });
  const next: Record<LeStatus, LeStatus> = { open: 'bezig', bezig: 'af', af: 'open' };

  function cycle(nr: number, cur: LeStatus) {
    if (!mod) return;
    const to = next[cur];
    store.mutate(mod.path, t => setLeStatus(t, nr, to), `LE${nr} ${to} in ${mod.name}`);
  }
</script>

<a class="back" href="#/vakken"><Icon name="back" size={18} />Vakken</a>

{#if !mod}
  <div class="card">Vak "{name}" niet gevonden.</div>
{:else}
<header class="stack" style="gap:6px;padding:4px 4px 12px">
  <div class="eyebrow">{mod.code} · {mod.ec} EC{s ? ` · ${s.label}` : ''}</div>
  <h1 style="font-size:28px">{mod.name}</h1>
  <div class="muted" style="font-size:14px">{mod.start ? dayShort(mod.start) : mod.periode}{mod.einde ? ` – ${dayShort(mod.einde)}` : ''}</div>
</header>

<div class="cols">
  <div class="stack">
    {#if delen.length > 1}
      <div class="tabs" role="tablist">
        {#each delen as d}<button role="tab" aria-selected={deel === d} class:sel={deel === d} onclick={() => (deel = d)}>Deel {d}</button>{/each}
      </div>
    {/if}
    {#if mod.leereenheden.length}
      <section class="card list">
        {#each units as u (u.nr)}
          <button class="le" onclick={() => cycle(u.nr, u.status)}>
            <span class="nr num">{u.nr}</span>
            <span class="stack" style="gap:2px;flex:1;min-width:0">
              <span style="font-size:15px;font-weight:500">{u.titel}</span>
              <span class="small muted">week {u.weekStart === u.weekAf ? u.weekStart : `${u.weekStart}–${u.weekAf}`} · blz. {u.blz}</span>
            </span>
            <span class="pill st {u.status}">{u.status}</span>
          </button>
        {/each}
      </section>
      <div class="small muted" style="padding:0 6px">Tik op een leereenheid: open → bezig → af. Dit wordt een commit in je vault.</div>
    {/if}
    {#if mod.hoofdstukken.length}
      <section class="card">
        {#each mod.hoofdstukken as h}
          <div class="stack" style="gap:6px">
            <div class="between"><span>H{h.nr} {h.titel}</span><span class="small muted">{h.gedaan} / {h.totaal}</span></div>
            <div class="bar" style="height:6px"><div style="width:{h.totaal ? (h.gedaan / h.totaal) * 100 : 0}%"></div></div>
          </div>
        {/each}
        <div class="small muted">Aantallen bijwerken gaat via een chat met Claude of in Obsidian.</div>
      </section>
    {/if}
  </div>
  {#if points.length}
    <section class="card">
      <div class="card-title">Controlepunten</div>
      <div class="pts">
        {#each points as p}
          <span style="color:{p.warn ? 'var(--warn)' : p.strong ? 'var(--text)' : 'var(--muted)'};font-weight:{p.strong ? 600 : 400}">{dayShort(p.date)}</span>
          <span style="font-weight:{p.strong ? 600 : 400}">{p.text}</span>
        {/each}
      </div>
    </section>
  {/if}
</div>
{/if}

<style>
  .back { text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; }
  .cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(400px, 100%), 1fr)); gap: 16px; align-items: start; }
  .tabs { display: flex; gap: 4px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 4px; }
  .tabs button { flex: 1; min-height: 44px; border: 0; border-radius: 10px; font-size: 14px; font-weight: 600; background: transparent; color: var(--muted); }
  .tabs button.sel { background: var(--accent); color: var(--on-accent); }
  .list { padding: 8px; gap: 0; }
  .le { min-height: 64px; border: 0; background: transparent; display: flex; align-items: center; gap: 12px; padding: 8px 10px; text-align: left; border-radius: 12px; }
  .le:hover { background: var(--card2); }
  .nr { width: 36px; height: 36px; flex: none; border-radius: 10px; background: var(--card2); display: flex; align-items: center; justify-content: center; font-size: 15px; }
  .st.open { background: var(--card2); color: var(--muted); }
  .st.bezig { background: var(--warn-bg); color: var(--warn); }
  .st.af { background: var(--accent); color: var(--on-accent); }
  .pts { display: grid; grid-template-columns: 84px 1fr; row-gap: 12px; column-gap: 12px; font-size: 14px; }
</style>
