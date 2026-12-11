import type { Model, Module, Deadline, WeekNote } from './types';
import { daysBetween } from './dates';

const OPEN = (d: Deadline) => !['ingeleverd', 'gehaald'].includes(d.status);

export function upcomingDeadlines(m: Model): Deadline[] {
  return m.deadlines.filter(d => d.date && d.date >= m.today && OPEN(d));
}
export function nextDeadline(m: Model): Deadline | null { return upcomingDeadlines(m)[0] ?? null; }
export function overdue(m: Model): Deadline[] { return m.deadlines.filter(d => d.date && d.date < m.today && OPEN(d)); }
export function nextExam(m: Model): Deadline | null {
  return upcomingDeadlines(m).find(d => d.soort === 'tentamen') ?? null;
}
export const days = (m: Model, date: string) => daysBetween(m.today, date);

export function examFor(m: Model, mod: Module): Deadline | null {
  return m.deadlines.find(d => d.module === mod.name && (d.soort === 'tentamen' || d.soort === 'opdracht')) ?? null;
}

/** Korte periode-aanduiding, bijv. "jan–apr" of "sep–nov". */
export function periodShort(mod: Module): string {
  const mon = (s: string) => ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][Number(s.slice(5, 7)) - 1];
  if (mod.start && mod.einde) { const a = mon(mod.start), b = mon(mod.einde); return a === b ? a : `${a}–${b}`; }
  const r = /\b([a-z]{3})\s*[–-]\s*([a-z]{3})\b/.exec(mod.periode);
  return r ? `${r[1]}–${r[2]}` : 'later';
}

export function moduleProgress(mod: Module): { done: number; total: number } {
  if (mod.leereenheden.length) return { done: mod.leereenheden.filter(l => l.status === 'af').length, total: mod.leereenheden.length };
  if (mod.hoofdstukken.length) return { done: mod.hoofdstukken.reduce((s, h) => s + h.gedaan, 0), total: mod.hoofdstukken.reduce((s, h) => s + h.totaal, 0) };
  return { done: 0, total: 0 };
}

/** Datum waarop een deel af moet zijn: einde van de weeknotitie met planweek = laatste week_af van dat deel. */
export function deelDeadlines(m: Model, mod: Module): { deel: number; date: string }[] {
  const delen = [...new Set(mod.leereenheden.map(l => l.deel))].sort();
  return delen.map(deel => {
    const wk = Math.max(...mod.leereenheden.filter(l => l.deel === deel).map(l => l.weekAf));
    const w = m.weeks.find((x: WeekNote) => x.module === mod.name && x.planweek === wk);
    return { deel, date: w?.tot ?? '' };
  }).filter(x => x.date);
}

export const route = $state({ path: location.hash.slice(1) || '/week' });
export function go(path: string) { location.hash = path; }
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => { route.path = location.hash.slice(1) || '/week'; window.scrollTo(0, 0); });
