const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const MONTHS_LONG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const DAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

export function isoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function parseDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
export function daysBetween(from: string, to: string): number {
  const a = parseDate(from), b = parseDate(to);
  if (!a || !b) return NaN;
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
}
export function short(s: string): string {
  const d = parseDate(s); return d ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : s;
}
export function dayShort(s: string): string {
  const d = parseDate(s); return d ? `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` : s;
}
export function longToday(s: string): string {
  const d = parseDate(s); return d ? `${['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][d.getDay()]} ${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}` : s;
}
export function parts(s: string): { mon: string; day: number; dow: string } {
  const d = parseDate(s)!; return { mon: MONTHS[d.getMonth()], day: d.getDate(), dow: DAYS[d.getDay()] };
}
export function range(van: string, tot: string): string {
  const a = parseDate(van), b = parseDate(tot);
  if (!a || !b) return '';
  return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}` : `${short(van)} – ${short(tot)}`;
}
