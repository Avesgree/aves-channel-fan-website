import raw from "./videos.json";

export type VType = "video" | "stream" | "short";
export type CatId =
  | "series"
  | "schoolboy"
  | "among"
  | "squid"
  | "cs2"
  | "games"
  | "but"
  | "mc"
  | "streams"
  | "friends"
  | "shorts"
  | "retro";

export interface Video {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  ts: number;
  views: number;
  likes: number;
  dur: number; // seconds
  type: VType;
  cat: CatId;
  series: string;
}

const TYPES: VType[] = ["video", "stream", "short"];

/** row = [id, title, date, views, likes, duration, typeIdx, cat, series] */
export const VIDEOS: Video[] = (raw as unknown as (string | number)[][]).map((r) => ({
  id: r[0] as string,
  title: r[1] as string,
  date: r[2] as string,
  ts: new Date(r[2] as string).getTime(),
  views: r[3] as number,
  likes: r[4] as number,
  dur: r[5] as number,
  type: TYPES[r[6] as number],
  cat: r[7] as CatId,
  series: r[8] as string,
}));

export const VIDEO_BY_ID: Record<string, Video> = Object.fromEntries(VIDEOS.map((v) => [v.id, v]));

/** the moment the data was collected */
export const SNAPSHOT = new Date("2026-12-21T12:00:00Z");

export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

const nf = new Intl.NumberFormat("ru-RU");
export const fmtNum = (n: number) => nf.format(n);
export const fmtCompact = (n: number) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(".", ",") + " млн";
  if (n >= 10_000) return Math.round(n / 1000) + " тыс.";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(".", ",") + " тыс.";
  return String(n);
};

export const fmtDur = (s: number) => {
  if (!s) return "";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (x: number) => String(x).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
};

export const fmtDate = (d: string) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
export const monthName = (m: number) => MONTHS[m];
export const monthGen = (m: number) => MONTHS_GEN[m];

export const ruPlural = (n: number, forms: [string, string, string]) => {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
};

export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86_400_000);

export const LAST_UPLOAD = VIDEOS.reduce((a, b) => (b.ts > a.ts ? b : a), VIDEOS[0]);
export const FIRST_UPLOAD = VIDEOS.reduce((a, b) => (b.ts < a.ts ? b : a), VIDEOS[0]);
export const TOTAL_VIEWS_LISTED = VIDEOS.reduce((s, v) => s + v.views, 0);
