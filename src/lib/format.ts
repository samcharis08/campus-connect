// Date helpers parse ISO strings without time zones so server and browser render the same text.
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTHS_LONG = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function parts(iso: string) {
  const [d = "", t = "00:00"] = iso.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [h, min] = t.split(":").map(Number);
  return { y: y ?? 0, m: (m ?? 1) - 1, d: day ?? 1, h: h ?? 0, min: min ?? 0 };
}

export function formatTime(iso: string) {
  const { h, min } = parts(iso);
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(min).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function formatShortDate(iso: string) {
  const { y, m, d } = parts(iso);
  const dow = new Date(Date.UTC(y, m, d)).getUTCDay();
  return `${DAYS[dow]}, ${MONTHS[m]} ${d}`;
}

export function dayAndMonth(iso: string) {
  const { m, d } = parts(iso);
  return { day: String(d), month: (MONTHS[m] ?? "").toUpperCase() };
}

export function monthLabel(year: number, month: number) {
  return `${MONTHS_LONG[month]} ${year}`;
}

export { parts as parseIsoParts };
