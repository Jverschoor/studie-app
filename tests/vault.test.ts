import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildModel, schedule, currentPlanweek } from '../src/lib/vault';
import { daysBetween } from '../src/lib/dates';
import { files } from './fixtures';

describe('buildModel', () => {
  it('leest alleen Studie/ en kiest de huidige week', () => {
    const m = buildModel(files, '2027-01-06');
    expect(m.modules.map(x => x.name)).toEqual(['Vak A']);
    expect(m.currentWeek?.week).toBe('2027-W01');
    expect(m.weekIsUpcoming).toBe(false);
    expect(m.deadlines[0]).toMatchObject({ title: 'Tentamen', date: '2027-04-21', tijd: '14:00', module: 'Vak A' });
  });
  it('toont de eerstvolgende week als vandaag in geen week valt', () => {
    const m = buildModel(files, '2026-12-20');
    expect(m.currentWeek?.week).toBe('2027-W01');
    expect(m.weekIsUpcoming).toBe(true);
  });
});

describe('schedule', () => {
  it('nog niet begonnen vóór week 1', () => {
    const m = buildModel(files, '2026-12-20');
    expect(schedule(m, m.modules[0]).tone).toBe('idle');
  });
  it('op schema in week 1 (LE1 hoeft pas eind week 1 af)', () => {
    const m = buildModel(files, '2027-01-06');
    expect(currentPlanweek(m, 'Vak A')).toBe(1);
    expect(schedule(m, m.modules[0])).toMatchObject({ tone: 'ahead', ahead: 1 }); // LE10 al af
  });
  it('achter in week 2 als LE1 niet af is', () => {
    const m = buildModel(files, '2027-01-12');
    expect(schedule(m, m.modules[0])).toMatchObject({ tone: 'behind', behind: 1 });
  });
});

describe('dates', () => {
  it('telt dagen over maandgrenzen en zomertijd', () => {
    expect(daysBetween('2027-01-06', '2027-04-14')).toBe(98);
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2);
  });
});

// Optioneel: draai tegen een lokale kopie van de vault met VAULT_DIR=/pad/naar/vault npm test
const VAULT = process.env.VAULT_DIR;
describe.skipIf(!VAULT || !existsSync(join(VAULT!, 'Studie')))('echte vault (lokaal)', () => {
  it('parset alle studiebestanden zonder fouten', () => {
    const out: { path: string; sha: string; text: string }[] = [];
    const walk = (dir: string) => readdirSync(join(VAULT!, dir)).forEach(n => {
      const p = `${dir}/${n}`;
      statSync(join(VAULT!, p)).isDirectory() ? walk(p) : p.endsWith('.md') && out.push({ path: p, sha: p, text: readFileSync(join(VAULT!, p), 'utf8') });
    });
    walk('Studie');
    const m = buildModel(out, '2027-01-06');
    expect(m.weeks.length).toBeGreaterThan(10);
    expect(m.currentWeek?.planweek).toBe(1);
    expect(m.currentWeek?.tasks.length).toBeGreaterThan(3);
    const la = m.modules.find(x => x.leereenheden.length);
    expect(la?.leereenheden.length).toBe(10);
    expect(schedule(m, la!).tone).toBe('ok');
    expect(m.deadlines.length).toBeGreaterThanOrEqual(3);
  });
});
