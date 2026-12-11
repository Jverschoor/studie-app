<script lang="ts">
  import { store } from '../lib/store.svelte';
  import { setScalar, setTask, formatHours } from '../lib/edits';
  import { longToday, range, dayShort, short } from '../lib/dates';
  import { nextDeadline, upcomingDeadlines, days, moduleProgress } from '../lib/view.svelte';
  import { schedule } from '../lib/vault';
  import Icon from '../components/Icon.svelte';

  const m = $derived(store.model);
  const w = $derived(m.currentWeek);
  const title = $derived(w ? (w.planweek ? `Week ${w.planweek}` : `Week ${Number(w.week.split('W')[1])}`) : 'Geen week');
  const done = $derived(w ? w.tasks.filter(t => t.done).length : 0);
  const pct = $derived(w?.urenGepland ? Math.min(100, Math.round(w.urenGestudeerd / w.urenGepland * 100)) : 0);
  const next = $derived(nextDeadline(m));
  const soon = $derived(upcomingDeadlines(m).slice(0, 3));
  const active = $derived(m.modules.filter(x => x.leereenheden.length || x.status === 'bezig').slice(0, 3));

  function addHours(n: number) {
    if (!w) return;
    const val = formatHours(Math.max(0, w.urenGestudeerd + n));
    store.mutate(w.path, t => setScalar(t, 'uren_gestudeerd', val), `${n > 0 ? '+' : ''}${formatHours(n)} uur in ${w.week}`);
  }
  function toggle(i: number, d: boolean) {
    if (!w) return;
    const t = w.tasks[i];
    store.mutate(w.path, x => setTask(x, i, !d), `${d ? 'taak heropend' : 'taak af'} in ${w.week}: ${t.title}`);
  }
</script>

<header class="head">
  <div class="stack" style="gap:4px">
    <div class="eyebrow">{longToday(m.today)}</div>
    <h1>{title}</h1>
    {#if w}<div class="muted" style="font-size:14px">{range(w.van, w.tot)} · {w.module}{m.weekIsUpcoming ? ` · begint ${dayShort(w.van)}` : ''}</div>{/if}
  </div>
  <a class="iconbtn mobile-only" href="#/instellingen" aria-label="Instellingen"><Icon name="settings" size={20} /></a>
</header>

{#if !w}
  <div class="card"><p style="margin:0">Er staat geen weeknotitie voor deze of een komende week in <code>Studie/Weekreviews/</code>.</p></div>
{:else}
<div class="cols">
  <div class="stack">
    <section class="goal" aria-label="Leerdoel">
      <div class="goal-label">Leerdoel deze week</div>
      {#if w.leerdoel}
        <div class="goal-text">{w.leerdoel}</div>
      {:else}
        <div class="goal-text empty">Nog geen leerdoel.</div>
        <div class="goal-sub">Spreek het af in een chat met Claude; het verschijnt hier.</div>
      {/if}
    </section>

    <section class="card mobile-only" aria-label="Uren">{@render uren()}</section>

    <section class="card tasks" aria-label="Stof deze week">
      <div class="card-title" style="padding:0 10px"><span>Stof deze week</span><span>{done} van {w.tasks.length}</span></div>
      {#each w.tasks as t (t.index)}
        <button class="task" onclick={() => toggle(t.index, t.done)} aria-pressed={t.done}>
          <span class="box" class:on={t.done}>{#if t.done}<span style="color:var(--on-accent);display:flex"><Icon name="check" size={14} /></span>{/if}</span>
          <span class="stack" style="gap:2px;flex:1;min-width:0">
            <span class="task-title" class:done={t.done}>{t.title}</span>
            {#if t.sub}<span class="small muted">{t.sub}</span>{/if}
          </span>
        </button>
      {:else}
        <div class="small muted" style="padding:0 10px 8px">Geen taken onder "Plan deze week".</div>
      {/each}
    </section>

    {#if next}
      <a class="card next mobile-only" href="#/deadlines">
        <div class="count"><span class="num" style="font-size:20px;line-height:1">{days(m, next.date)}</span><span style="font-size:11px">dagen</span></div>
        <div class="stack" style="gap:2px;flex:1">
          <span class="small" style="color:var(--warn)">Eerstvolgende deadline</span>
          <span style="font-size:16px;font-weight:600">{next.title}</span>
          <span class="small muted">{dayShort(next.date)}{next.tijd ? ` ${next.tijd}` : ''}{next.afmeldenTot ? ` · afmelden kan tot ${short(next.afmeldenTot)}` : ''}</span>
        </div>
      </a>
    {/if}
  </div>

  <div class="stack desktop-only" style="flex-direction:column">
    <section class="card" aria-label="Uren">{@render uren()}</section>
    <section class="card">
      <div class="card-title"><span>Deadlines</span><a href="#/deadlines" class="small">alles</a></div>
      <div class="dl">
        {#each soon as d}
          <span class="num" style="color:{d.soort === 'tentamen' ? 'var(--accent)' : 'var(--warn)'}">{short(d.date)}</span>
          <span>{d.title}<span class="small muted" style="display:block">{d.module}</span>{#if d.afmeldenTot}<span class="small muted" style="display:block">afmelden kan tot {dayShort(d.afmeldenTot)}</span>{/if}</span>
          <span class="muted">{days(m, d.date)} d</span>
        {/each}
      </div>
    </section>
    <section class="card">
      <div class="card-title"><span>Vakken</span><a href="#/vakken" class="small">alles</a></div>
      {#each active as mod}
        {@const p = moduleProgress(mod)}
        {@const s = schedule(m, mod)}
        <a href="#/vak/{encodeURIComponent(mod.name)}" class="stack" style="gap:6px;text-decoration:none;color:inherit">
          <div class="between"><span style="font-weight:600">{mod.name}</span><span class="pill {s.tone}">{s.label}</span></div>
          <div class="bar" style="height:6px"><div style="width:{p.total ? (p.done / p.total) * 100 : 0}%"></div></div>
        </a>
      {/each}
    </section>
  </div>
</div>
{/if}

{#snippet uren()}
  {#if w}
  <div class="between">
    <span style="font-size:14px" class="muted">Uren deze week</span>
    <span class="num" style="font-size:26px">{formatHours(w.urenGestudeerd).replace('.', ',')}{#if w.urenGepland}<span class="muted" style="font-size:15px;font-weight:500">&nbsp;/ {w.urenGepland}</span>{/if}</span>
  </div>
  {#if w.urenGepland}<div class="bar"><div style="width:{pct}%"></div></div>{/if}
  <div class="hours">
    <button class="btn" onclick={() => addHours(0.5)}>+0,5 u</button>
    <button class="btn" onclick={() => addHours(1)}>+1 u</button>
    <button class="btn" onclick={() => addHours(2)}>+2 u</button>
  </div>
  {#if w.urenGestudeerd > 0}<button class="linkbtn small" onclick={() => addHours(-0.5)}>−0,5 u corrigeren</button>{/if}
  {/if}
{/snippet}

<style>
  .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 0 4px 12px; }
  .iconbtn { width: 44px; height: 44px; border-radius: 12px; background: var(--card); border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; color: var(--muted); flex: none; }
  .cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 16px; align-items: start; }
  .goal { background: var(--accent); color: var(--on-accent); border-radius: 18px; padding: 18px 18px 16px; display: flex; flex-direction: column; gap: 8px; }
  .goal-label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }
  .goal-text { font-family: var(--head); font-size: 21px; font-weight: 600; line-height: 1.25; }
  .goal-text.empty { opacity: .75; }
  .goal-sub { font-size: 13px; color: var(--accent-sub); }
  .hours { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .linkbtn { background: none; border: 0; color: var(--muted); align-self: flex-start; padding: 4px 0; min-height: 32px; }
  .tasks { padding: 16px 8px 8px; gap: 4px; }
  .task { min-height: 52px; border: 0; background: transparent; display: flex; align-items: center; gap: 12px; padding: 6px 10px; text-align: left; border-radius: 12px; }
  .task:hover { background: var(--card2); }
  .box { width: 24px; height: 24px; flex: none; border-radius: 7px; border: 2px solid var(--box); display: flex; align-items: center; justify-content: center; }
  .box.on { border-color: var(--accent); background: var(--accent); }
  .task-title { font-size: 15px; font-weight: 500; }
  .task-title.done { color: var(--muted); }
  .next { flex-direction: row; align-items: center; gap: 14px; text-decoration: none; color: var(--text); }
  .count { width: 56px; height: 56px; flex: none; border-radius: 14px; background: var(--warn-bg); color: var(--warn); display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .dl { display: grid; grid-template-columns: 64px 1fr auto; row-gap: 14px; column-gap: 14px; align-items: baseline; font-size: 15px; }
  @media (min-width: 900px) { h1 { font-size: 40px; } }
</style>
