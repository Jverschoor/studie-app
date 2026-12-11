<script lang="ts">
  import { store } from '../lib/store.svelte';
  import { schedule } from '../lib/vault';
  import { examFor, periodShort, moduleProgress } from '../lib/view.svelte';
  import { dayShort, short, daysBetween } from '../lib/dates';

  const m = $derived(store.model);
  const mods = $derived(m.modules);
  const ecTotal = $derived(mods.reduce((s, x) => s + x.ec, 0));
  const ecDone = $derived(mods.filter(x => x.status === 'afgerond').reduce((s, x) => s + x.ec, 0));
  const vakken = $derived(mods.filter(x => x.ec > 0));
  const overig = $derived(mods.filter(x => x.ec === 0));
  const timeline = $derived(mods.map(x => {
    const span = x.start && x.einde ? Math.max(7, daysBetween(x.start, x.einde)) : 70;
    const now = !!x.start && x.start <= m.today && (!x.einde || m.today <= x.einde);
    const past = !!x.einde && x.einde < m.today;
    return { name: x.name, label: periodShort(x), weight: span, now, past };
  }));
</script>

<header class="stack" style="gap:4px;padding:0 4px 12px">
  <div class="eyebrow">Premaster AI · Open Universiteit</div>
  <h1>Vakken</h1>
  <div class="muted" style="font-size:14px">{ecDone} van {ecTotal} EC behaald · {vakken.length} vakken</div>
</header>

<div class="stack">
  <section class="card" aria-label="Tijdlijn">
    <div class="card-title">Tijdlijn</div>
    <div class="tl" style="grid-template-columns:{timeline.map(t => `${t.weight}fr`).join(' ')}">
      {#each timeline as t}<div class="seg" class:now={t.now} class:past={t.past} title={t.name}></div>{/each}
      {#each timeline as t}<div class="lab" class:nowlab={t.now}>{t.label}{t.now ? ' · nu' : ''}</div>{/each}
    </div>
  </section>

  <div class="grid">
    {#each vakken as mod}
      {@const s = schedule(m, mod)}
      {@const ex = examFor(m, mod)}
      {@const p = moduleProgress(mod)}
      <a class="card vak" class:active={s.tone !== 'idle'} href="#/vak/{encodeURIComponent(mod.name)}">
        <div class="between" style="align-items:center">
          <span class="small muted">{mod.code} · {mod.ec} EC · {periodShort(mod)}</span>
          <span class="pill {s.tone}">{s.label}</span>
        </div>
        <div class="name">{mod.name}</div>
        {#if mod.leereenheden.length}
          <div class="stack" style="gap:6px">
            <div class="between small muted"><span>{p.done} van {p.total} leereenheden af</span>{#if ex}<span>{ex.soort} {dayShort(ex.date)}</span>{/if}</div>
            <div class="segs" style="grid-template-columns:repeat({mod.leereenheden.length}, minmax(0, 1fr))">
              {#each mod.leereenheden as l}<div class="lseg {l.status}"></div>{/each}
            </div>
          </div>
        {:else}
          <div class="small muted">{mod.start ? `Start ${dayShort(mod.start)}` : mod.periode}{ex ? ` · ${ex.soort} ${short(ex.date)}` : ''}</div>
        {/if}
      </a>
    {/each}
  </div>

  {#each overig as mod}
    {@const p = moduleProgress(mod)}
    <a class="extra" href="#/vak/{encodeURIComponent(mod.name)}">
      <div class="stack" style="gap:4px;flex:1">
        <span style="font-size:15px;font-weight:600">{mod.name}</span>
        <span class="small muted">{mod.hoofdstukken.map(h => `H${h.nr}`).join(' · ')}{p.total ? ` · ${p.done} van ${p.total} opgaven` : ''}</span>
      </div>
      <span class="small muted">{mod.status}</span>
    </a>
  {/each}
</div>

<style>
  .tl { display: grid; gap: 4px; }
  .seg { height: 10px; border-radius: 99px; background: var(--line); }
  .seg.past { background: #5B6380; }
  .seg.now { background: var(--accent); }
  .lab { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .lab.nowlab { color: var(--text); font-weight: 600; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 12px; }
  .vak { text-decoration: none; color: var(--text); padding: 18px; }
  .vak.active { border-color: var(--accent); }
  .name { font-family: var(--head); font-size: 20px; font-weight: 600; line-height: 1.25; }
  .segs { display: grid; gap: 3px; }
  .lseg { height: 8px; border-radius: 3px; background: var(--line); }
  .lseg.bezig { background: var(--accent-mid); }
  .lseg.af { background: var(--accent); }
  .extra { background: var(--bg2); border: 1px dashed var(--line); border-radius: 18px; padding: 16px 18px; display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--text); }
</style>
