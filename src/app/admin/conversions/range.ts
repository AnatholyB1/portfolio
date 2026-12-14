// Période de l'export des conversions (dates Paris, from inclus, to exclu après +1 jour).
// Module pur : partagé par la page d'aperçu et la route de téléchargement.

export const DEFAULT_RANGE_DAYS = 90;
export const MAX_RANGE_DAYS = 366;

export type ConversionRange = {
  from: Date;
  to: Date;
  /** Dates Paris AAAA-MM-JJ affichées dans le formulaire (to inclus). */
  fromStr: string;
  toStr: string;
};

const DAY_MS = 24 * 3600 * 1000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parisOffsetMs(at: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Paris',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** Instant UTC du minuit Paris d'une date AAAA-MM-JJ. */
export function parisMidnight(y: number, m: number, d: number): Date {
  const guess = Date.UTC(y, m - 1, d);
  let t = guess - parisOffsetMs(new Date(guess));
  t = guess - parisOffsetMs(new Date(t));
  return new Date(t);
}

function parseDay(value: string | undefined): { y: number; m: number; d: number } | null {
  if (!value) return null;
  const match = DATE_RE.exec(value);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return { y, m, d };
}

function fmt(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function shiftDay(day: { y: number; m: number; d: number }, days: number): { y: number; m: number; d: number } {
  const t = new Date(Date.UTC(day.y, day.m - 1, day.d) + days * DAY_MS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

function parisToday(now: Date): { y: number; m: number; d: number } {
  const s = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return parseDay(s) ?? { y: now.getUTCFullYear(), m: now.getUTCMonth() + 1, d: now.getUTCDate() };
}

/** Lit ?from=&to= ; toute valeur invalide, inversée ou trop longue retombe sur les 90 derniers jours. */
export function parseRange(
  params: { from?: string | string[]; to?: string | string[] },
  now: Date = new Date(),
): ConversionRange {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const f = parseDay(one(params.from));
  const t = parseDay(one(params.to));
  let from = f;
  let to = t;
  if (from && to) {
    const span = (Date.UTC(to.y, to.m - 1, to.d) - Date.UTC(from.y, from.m - 1, from.d)) / DAY_MS + 1;
    if (span < 1 || span > MAX_RANGE_DAYS) {
      from = null;
      to = null;
    }
  } else {
    from = null;
    to = null;
  }
  if (!from || !to) {
    to = parisToday(now);
    from = shiftDay(to, -(DEFAULT_RANGE_DAYS - 1));
  }
  const next = shiftDay(to, 1);
  return {
    from: parisMidnight(from.y, from.m, from.d),
    to: parisMidnight(next.y, next.m, next.d),
    fromStr: fmt(from.y, from.m, from.d),
    toStr: fmt(to.y, to.m, to.d),
  };
}
