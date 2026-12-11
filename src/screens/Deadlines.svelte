<script lang="ts">
  import { store } from '../lib/store.svelte';
  import { upcomingDeadlines, overdue, nextExam, days } from '../lib/view.svelte';
  import { longToday, parts, dayShort } from '../lib/dates';

  const m = $derived(store.model);
  const exam = $derived(nextExam(m));
  const list = $derived(upcomingDeadlines(m));
  const late = $derived(overdue(m));
  const done = $derived(m.deadlines.filter(d => ['ingeleverd', 'gehaald'].includes(d.status)));
  const withoutDate = $derived(m.modules.filter(x => x.ec > 0 && !m.deadlines.some(d => d.module === x.name)));
  const color = (soort: string) => soort === 'tentamen' ? 'var(--accent)' : soort === 'inschrijving' ? 'var(--warn)' : 'var(--muted)';
</script>

<header class="stack" style="gap:4px;padding:0 4px 12px">
  <div class="eyebrow">{longToday(m.today)}</div>
  <h1>Deadlines</h1>
</header>

<div class="wrap">
  {#if exam}
    <section class="card hero">
      <div class="stack" style="gap:4px">
        <span class="small muted">Tot je eerstvolgende tentamen</span>
        <span style="font-size:15px;font-weight:600">{exam.module || exam.title}</span>
        <span class="small muted">{dayShort(exam.date)}{exam.tijd ? ` · ${exam.tijd}` : ''}</span>
      </div>
      <div class="stack" style="gap:0;align-items:flex-end">
        <span class="num big">{days(m, exam.date)}</span>
        <span class="small muted">dagen</span>
      </div>
    </section>
  {/if}

  {#if late.length}
    <div class="label" style="color:var(--danger)">Te laat</div>
    {#each late as d}{@render item(d, true)}{/each}
  {/if}

  <div class="label">Komend</div>
  {#each list as d}{@render item(d, false)}{:else}<div class="card small muted">Geen open deadlines.</div>{/each}

  {#each withoutDate as x}
    <div class="note">{x.name}: datum volgt nog.</div>
  {/each}

  {#if done.length}
    <div class="label">Afgerond</div>
    {#each done as d}<div class="card small muted">{d.title} · {d.status}</div>{/each}
  {/if}
</div>

{#snippet item(d: import('../lib/types').Deadline, isLate: boolean)}
  {@const p = parts(d.date)}
  <section class="card dl" class:late={isLate}>
    <div class="date">
      <span class="mon" style="color:{color(d.soort)}">{p.mon}</span>
      <span class="num" style="font-size:26px;line-height:1">{p.day}</span>
      <span class="small muted">{p.dow}</span>
    </div>
    <div class="stack" style="gap:6px;flex:1;min-width:0">
      <div class="between">
        <span style="font-size:16px;font-weight:600">{d.title}{d.tijd ? ` ${d.tijd}` : ''}</span>
        <span class="small" style="white-space:nowrap;color:{isLate ? 'var(--danger)' : color(d.soort)}">{days(m, d.date)} d</span>
      </div>
      <span class="small muted">{d.module}{d.soort ? ` · ${d.soort}` : ''}</span>
      {#if d.afmeldenTot && d.afmeldenTot >= m.today}
        <div class="hint">Beslismoment <strong style="color:var(--warn)">{dayShort(d.afmeldenTot)}</strong>: laatste dag afmelden met behoud van tentamenkans.</div>
      {/if}
    </div>
  </section>
{/snippet}

<style>
  .wrap { display: flex; flex-direction: column; gap: 12px; max-width: 760px; }
  .hero { flex-direction: row; justify-content: space-between; align-items: flex-end; padding: 20px 18px; }
  .big { font-size: 52px; line-height: .95; color: var(--accent); font-weight: 700; }
  .label { font-size: 13px; color: var(--muted); padding: 8px 6px 0; letter-spacing: .04em; text-transform: uppercase; }
  .dl { flex-direction: row; gap: 14px; }
  .dl.late { border-color: #5A3A3A; }
  .date { width: 52px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 2px; padding-top: 2px; }
  .mon { font-size: 12px; text-transform: uppercase; font-weight: 600; }
  .hint { margin-top: 4px; background: var(--card2); border-radius: 10px; padding: 8px 10px; font-size: 13px; line-height: 1.4; }
  .note { background: var(--bg2); border: 1px dashed var(--line); border-radius: 18px; padding: 14px 18px; font-size: 13px; color: var(--muted); }
</style>
