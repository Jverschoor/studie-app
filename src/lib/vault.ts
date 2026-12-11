import { split, str, num, unlink } from './frontmatter';
import type { VaultFile, WeekNote, Task, Module, Deadline, Model, Leereenheid, Hoofdstuk, Schedule, LeStatus } from './types';

const baseName = (path: string) => path.split('/').pop()!.replace(/\.md$/, '');

/** Taken onder "## Plan deze week" (tot de volgende kop). */
export function parseTasks(body: string): Task[] {
  const lines = body.split('\n');
  const tasks: Task[] = [];
  let inPlan = false;
  for (const line of lines) {
    if (/^##\s/.test(line)) { inPlan = /^##\s+Plan deze week/i.test(line); continue; }
    if (!inPlan) continue;
    const m = /^\s*- \[( |x|X)\] (.*)$/.exec(line);
    if (!m || !m[2].trim()) continue;
    let title = m[2].trim(), sub = '';
    const p = /^(.*?) \(([^()]*)\)$/.exec(title);
    if (p) { title = p[1]; sub = p[2]; }
    tasks.push({ index: tasks.length, done: m[1] !== ' ', title, sub });
  }
  return tasks;
}

function toWeek(f: VaultFile, d: Record<string, any>, body: string): WeekNote {
  return {
    path: f.path, week: str(d.week) || baseName(f.path), van: str(d.van), tot: str(d.tot),
    module: unlink(d.module), planweek: num(d.planweek), leerdoel: str(d.leerdoel),
    urenGepland: num(d.uren_gepland), urenGestudeerd: num(d.uren_gestudeerd) ?? 0,
    belasting: str(d.belasting), tasks: parseTasks(body)
  };
}

function toModule(f: VaultFile, d: Record<string, any>): Module {
  const les: Leereenheid[] = Array.isArray(d.leereenheden) ? d.leereenheden.map((x: any) => ({
    nr: num(x?.nr) ?? 0, titel: str(x?.titel), deel: num(x?.deel) ?? 1, blz: str(x?.blz),
    weekStart: num(x?.week_start) ?? 0, weekAf: num(x?.week_af) ?? 0,
    status: (['open', 'bezig', 'af'].includes(str(x?.status)) ? str(x?.status) : 'open') as LeStatus
  })) : [];
  const hs: Hoofdstuk[] = Array.isArray(d.hoofdstukken) ? d.hoofdstukken.map((x: any) => ({
    nr: num(x?.nr) ?? 0, titel: str(x?.titel), gedaan: num(x?.gedaan) ?? 0, totaal: num(x?.totaal) ?? 0
  })) : [];
  return {
    path: f.path, name: baseName(f.path), code: str(d.code), periode: str(d.periode), ec: num(d.ec) ?? 0,
    status: str(d.status), start: str(d.start), einde: str(d.einde), leereenheden: les, hoofdstukken: hs
  };
}

function toDeadline(f: VaultFile, d: Record<string, any>): Deadline {
  const module = unlink(d.module);
  let title = baseName(f.path).replace(/^\d{4}-\d{2}-\d{2}\s+/, '');
  if (module && title.startsWith(module + ' ')) { const rest = title.slice(module.length + 1); title = rest.charAt(0).toUpperCase() + rest.slice(1); }
  return {
    path: f.path, title,
    date: str(d.deadline), tijd: str(d.tijd), soort: str(d.soort), module,
    status: str(d.status), afmeldenTot: str(d.afmelden_tot)
  };
}

export function buildModel(files: VaultFile[], today: string): Model {
  const weeks: WeekNote[] = [], modules: Module[] = [], deadlines: Deadline[] = [];
  for (const f of files) {
    if (!f.path.startsWith('Studie/') || !f.path.endsWith('.md')) continue;
    const { data, body } = split(f.text);
    const type = str(data.type);
    if (type === 'weekreview') weeks.push(toWeek(f, data, body));
    else if (type === 'module') modules.push(toModule(f, data));
    else if (type === 'deadline') deadlines.push(toDeadline(f, data));
  }
  weeks.sort((a, b) => a.van.localeCompare(b.van));
  modules.sort((a, b) => (a.start || '9999').localeCompare(b.start || '9999'));
  deadlines.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  let currentWeek = weeks.find(w => w.van && w.tot && w.van <= today && today <= w.tot) ?? null;
  let weekIsUpcoming = false;
  if (!currentWeek) {
    currentWeek = weeks.find(w => w.van > today) ?? null;
    weekIsUpcoming = !!currentWeek;
  }
  return { today, weeks, modules, deadlines, currentWeek, weekIsUpcoming };
}

/** Huidige planweek van een vak: uit de weeknotitie van vandaag, anders de laatste die al begonnen is. */
export function currentPlanweek(model: Model, moduleName: string): number {
  const mine = model.weeks.filter(w => w.module === moduleName && w.planweek !== null);
  const now = mine.find(w => w.van <= model.today && model.today <= w.tot);
  if (now) return now.planweek!;
  const past = mine.filter(w => w.van <= model.today);
  return past.length ? past[past.length - 1].planweek! + 1 : 0;
}

export function schedule(model: Model, m: Module): Schedule {
  if (!m.leereenheden.length) return { label: m.status || 'gepland', tone: 'idle', behind: 0, ahead: 0 };
  const pw = currentPlanweek(model, m.name);
  if (pw === 0) return { label: 'Nog niet begonnen', tone: 'idle', behind: 0, ahead: 0 };
  const behind = m.leereenheden.filter(l => l.weekAf < pw && l.status !== 'af').length;
  const ahead = m.leereenheden.filter(l => l.weekAf >= pw && l.status === 'af').length;
  if (behind > 0) return { label: `${behind} LE achter`, tone: 'behind', behind, ahead };
  if (ahead > 0) return { label: `${ahead} LE voor`, tone: 'ahead', behind, ahead };
  return { label: 'Op schema', tone: 'ok', behind, ahead };
}
