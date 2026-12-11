import type { LeStatus } from './types';

function fmBounds(text: string): [number, number] {
  if (!text.startsWith('---\n')) throw new Error('Geen frontmatter');
  const end = text.indexOf('\n---', 4);
  if (end < 0) throw new Error('Frontmatter niet afgesloten');
  return [4, end];
}

/** Zet een eenvoudige eigenschap (`key: waarde`) in de frontmatter; voegt hem toe als hij ontbreekt. */
export function setScalar(text: string, key: string, value: string | number): string {
  const [start, end] = fmBounds(text);
  const fm = text.slice(start, end);
  const re = new RegExp(`^${key}:.*$`, 'm');
  const line = `${key}: ${value}`;
  const next = re.test(fm) ? fm.replace(re, line) : `${fm}\n${line}`;
  return text.slice(0, start) + next + text.slice(end);
}

/** Vinkt de n-de taak onder "## Plan deze week" aan of uit. */
export function setTask(text: string, index: number, done: boolean): string {
  const lines = text.split('\n');
  let inPlan = false, i = -1;
  for (let k = 0; k < lines.length; k++) {
    const line = lines[k];
    if (/^##\s/.test(line)) { inPlan = /^##\s+Plan deze week/i.test(line); continue; }
    if (!inPlan) continue;
    const m = /^(\s*- \[)( |x|X)(\] )(.*)$/.exec(line);
    if (!m || !m[4].trim()) continue;
    if (++i === index) {
      lines[k] = `${m[1]}${done ? 'x' : ' '}${m[3]}${m[4]}`;
      return lines.join('\n');
    }
  }
  throw new Error(`Taak ${index} niet gevonden`);
}

/** Zet `status` van leereenheid `nr` in de lijst `leereenheden`. */
export function setLeStatus(text: string, nr: number, status: LeStatus): string {
  const [start, end] = fmBounds(text);
  const lines = text.slice(start, end).split('\n');
  let inList = false, inItem = false;
  for (let k = 0; k < lines.length; k++) {
    const line = lines[k];
    if (/^leereenheden:/.test(line)) { inList = true; continue; }
    if (!inList) continue;
    if (/^\S/.test(line)) break;
    const item = /^\s*-\s+nr:\s*(\d+)\s*$/.exec(line);
    if (item) { inItem = Number(item[1]) === nr; continue; }
    if (/^\s*-\s/.test(line)) { inItem = false; continue; }
    if (inItem && /^\s+status:/.test(line)) {
      lines[k] = line.replace(/status:.*$/, `status: ${status}`);
      return text.slice(0, start) + lines.join('\n') + text.slice(end);
    }
  }
  throw new Error(`Leereenheid ${nr} niet gevonden`);
}

export const formatHours = (n: number) => String(Math.round(n * 10) / 10);
