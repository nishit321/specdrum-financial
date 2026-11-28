// Input masks and parsers. Used while typing (browser) and again on the server,
// so a value that passes in the browser always parses the same way in the API.

// Pasted text (names, emails, websites) can carry invisible characters (zero-width spaces), and
// Hawaiian names often use the modifier-letter okina; both are folded into what the PDF font can
// print before any check.
export const cleanPasted = (v: string) =>
  v.replace(/[\u200b-\u200d\u2060\ufeff]/g, '').replace(/\u02bb/g, '\u2018').replace(/\u02bc/g, '\u2019');

// Direction marks and other invisible characters that phones and apps add around a pasted
// email address. They carry nothing there.
export const stripInvisible = (v: string) => v.replace(/[\u00ad\u034f\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/g, '');

export const digitsOnly = (value: string) => value.replace(/\D/g, '');

/** 999-99-9999 while typing; keeps at most 9 digits. */
export function formatSsn(value: string): string {
  const d = digitsOnly(value).slice(0, 9);
  if (d.length <= 3) return d;
  if (d.length <= 5) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;
}

/** 99-9999999 for an EIN (9 digits). */
export function formatEin(value: string): string {
  const d = digitsOnly(value).slice(0, 9);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}-${d.slice(2)}`;
}

/** "$ 46,000" — same look the static site used on blur. Empty input stays empty. */
export function formatCurrencyInput(value: string): string {
  const d = digitsOnly(value).replace(/^0+(?=\d)/, '');
  if (!d) return '';
  return `$ ${Number(d.slice(0, 12)).toLocaleString('en-US')}`;
}

/** Whole dollars from "$ 46,000", "46000", "$46,000.00" (cents are dropped). */
export function parseCurrency(value: string): number | null {
  const cleaned = value.replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const n = Math.floor(Number(cleaned));
  return Number.isSafeInteger(n) ? n : null;
}

export const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
export const usdWhole = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** MM/DD/YYYY while typing. */
export function formatDateInput(value: string): string {
  const d = digitsOnly(value).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** MM/YYYY while typing. */
export function formatMonthYearInput(value: string): string {
  const d = digitsOnly(value).slice(0, 6);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

/** Parses MM/DD/YYYY into a UTC date; null when the calendar date does not exist. */
export function parseUsDate(value: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!m) return null;
  const [month, day, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

/** Whole years between a birth date and `now` (UTC calendar days). */
export function ageOn(birth: Date, now: Date): number {
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const beforeBirthday =
    now.getUTCMonth() < birth.getUTCMonth() || (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** "100%", "100", "50.5 %" -> 50.5 ; null when not a number. */
export function parsePercent(value: string): number | null {
  const m = /^\s*(\d{1,3}(?:\.\d{1,2})?)\s*%?\s*$/.exec(value);
  return m ? Number(m[1]) : null;
}

/** Last 4 digits only, for places where the full number must not appear (email body). */
export function maskSsn(ssn: string): string {
  const d = digitsOnly(ssn);
  return d.length === 9 ? `***-**-${d.slice(5)}` : '***-**-****';
}

export function maskDob(dob: string): string {
  const m = /^\d{2}\/\d{2}\/(\d{4})$/.exec(dob);
  return m ? `**/**/${m[1]}` : '**/**/****';
}
