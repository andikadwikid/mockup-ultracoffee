const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

const groupThousands = (value: number) =>
  String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export function formatNumber(value: number) {
  return groupThousands(value);
}

/** The space is non-breaking, so an amount never splits over two lines. */
export function formatRupiah(value: number) {
  return `Rp\u00a0${groupThousands(value)}`;
}

export function formatWeight(grams: number) {
  return grams >= 1000 && grams % 100 === 0
    ? `${String(grams / 1000).replace(".", ",")} kg`
    : `${grams} g`;
}

/** Reads "250 g", "1 kg" or "1,5 kg". Returns null for anything else. */
export function parseWeight(text: string) {
  const match = /^\s*(\d+(?:[.,]\d+)?)\s*(g|gram|kg)\s*$/i.exec(text);
  if (!match) return null;
  const amount = Number(match[1].replace(",", "."));
  const grams = Math.round(match[2].toLowerCase() === "kg" ? amount * 1000 : amount);
  return grams > 0 ? grams : null;
}

/** Date parts in Jakarta time, the same on the server and in any browser. */
function jakartaParts(iso: string) {
  const date = new Date(new Date(iso).getTime() + JAKARTA_OFFSET_MS);
  const two = (n: number) => String(n).padStart(2, "0");
  return {
    day: date.getUTCDate(),
    month: MONTHS[date.getUTCMonth()],
    year: date.getUTCFullYear(),
    weekday: WEEKDAYS[date.getUTCDay()],
    time: `${two(date.getUTCHours())}:${two(date.getUTCMinutes())}`,
    isoDay: `${date.getUTCFullYear()}-${two(date.getUTCMonth() + 1)}-${two(date.getUTCDate())}`,
  };
}

export const formatTime = (iso: string) => jakartaParts(iso).time;

/** 2026-12-24, for date inputs and same-day checks. */
export const toIsoDay = (iso: string) => jakartaParts(iso).isoDay;

export function formatDate(iso: string) {
  const p = jakartaParts(iso);
  return `${p.day} ${p.month} ${p.year}`;
}

export function formatLongDate(iso: string) {
  const p = jakartaParts(iso);
  return `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
}

export function formatDateTime(iso: string) {
  return `${formatDate(iso)}, ${formatTime(iso)}`;
}

export function formatShortDateTime(iso: string) {
  const p = jakartaParts(iso);
  return `${p.day} ${p.month.slice(0, 3)} ${p.year}, ${p.time}`;
}

/** "Today, 15:42" or "Yesterday, 17:20", and the date for anything older. */
export function formatRecent(iso: string, nowIso: string) {
  const day = toIsoDay(iso);
  if (day === toIsoDay(nowIso)) return `Today, ${formatTime(iso)}`;
  const yesterday = new Date(Date.parse(nowIso) - 24 * 60 * 60 * 1000).toISOString();
  return day === toIsoDay(yesterday) ? `Yesterday, ${formatTime(iso)}` : formatShortDateTime(iso);
}

export function pluralize(count: number, one: string, many = `${one}s`) {
  return `${formatNumber(count)} ${count === 1 ? one : many}`;
}

export const digitsOnly = (value: string) => value.replace(/\D/g, "");

export function parseAmount(value: string) {
  return Number(digitsOnly(value).slice(0, 9)) || 0;
}
