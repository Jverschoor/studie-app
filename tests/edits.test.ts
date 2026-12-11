import { describe, it, expect } from 'vitest';
import { setScalar, setTask, setLeStatus } from '../src/lib/edits';
import { parseTasks } from '../src/lib/vault';
import { split } from '../src/lib/frontmatter';
import { week, vak } from './fixtures';

describe('setScalar', () => {
  it('vervangt alleen de betreffende regel', () => {
    const out = setScalar(week, 'uren_gestudeerd', 2.5);
    expect(out).toContain('uren_gestudeerd: 2.5');
    expect(out.replace('uren_gestudeerd: 2.5', 'uren_gestudeerd: 0')).toBe(week);
  });
  it('voegt een ontbrekende eigenschap toe in de frontmatter', () => {
    const out = setScalar(week, 'energie', 'goed');
    expect(split(out).data.energie).toBe('goed');
    expect(out.endsWith(week.slice(week.indexOf('\n---\n', 4) + 1))).toBe(true);
  });
});

describe('setTask', () => {
  it('vinkt de juiste taak af, alleen onder Plan deze week', () => {
    const out = setTask(week, 2, true);
    expect(parseTasks(split(out).body).map(t => t.done)).toEqual([false, true, true]);
    expect(out).toContain('## Terugkijken\n\n- [ ] geen taak');
    expect(setTask(out, 2, false)).toBe(week);
  });
  it('gooit bij een onbekende taak', () => { expect(() => setTask(week, 9, true)).toThrow(); });
});

describe('setLeStatus', () => {
  it('wijzigt alleen de status van de juiste leereenheid', () => {
    const out = setLeStatus(vak, 2, 'bezig');
    const les = split(out).data.leereenheden;
    expect(les.map((l: any) => l.status)).toEqual(['open', 'bezig', 'af']);
    expect(setLeStatus(out, 2, 'open')).toBe(vak);
  });
  it('verwart nr 1 niet met nr 10', () => {
    expect(split(setLeStatus(vak, 1, 'af')).data.leereenheden.map((l: any) => l.status)).toEqual(['af', 'open', 'af']);
  });
});

describe('parseTasks', () => {
  it('splitst titel en laatste haakjesdeel', () => {
    const t = parseTasks(split(week).body);
    expect(t[0]).toMatchObject({ title: 'Eerste taak', sub: 'blz. 1–5', done: false });
    expect(t[1]).toMatchObject({ title: 'Tweede taak', sub: '', done: true });
    expect(t[2]).toMatchObject({ title: 'Derde taak (met (haakjes) erin)', sub: 'blz. 9' });
  });
});
