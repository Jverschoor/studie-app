import { parse } from 'yaml';

export function split(text: string): { data: Record<string, any>; body: string } {
  if (!text.startsWith('---\n')) return { data: {}, body: text };
  const end = text.indexOf('\n---', 4);
  if (end < 0) return { data: {}, body: text };
  let data: Record<string, any> = {};
  try { data = parse(text.slice(4, end)) ?? {}; } catch { data = {}; }
  const after = text.indexOf('\n', end + 4);
  return { data, body: after < 0 ? '' : text.slice(after + 1) };
}

export const str = (v: unknown): string => (v === null || v === undefined ? '' : String(v)).trim();
export const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
export const unlink = (v: unknown): string => str(v).replace(/^\[\[/, '').replace(/\]\]$/, '').split('|')[0].split('/').pop()!.trim();
