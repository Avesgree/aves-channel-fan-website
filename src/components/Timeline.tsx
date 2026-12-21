import { useMemo, useState } from "react";
import { Play } from "lucide-react";
import { ERAS, RUBRIC_BY_ID } from "../data/meta";
import { VIDEOS, fmtCompact, fmtDate, fmtNum, monthName, ruPlural, thumb, type Video } from "../data/videos";
import { useAch, useActions } from "../ctx";
import { Reveal, SectionHead } from "./ui";
import { cn } from "../utils/cn";

const ERA_COLOR: Record<string, string> = {
  e1: "#5ee7e0",
  e2: "#b6f25b",
  e3: "#34e07a",
  e4: "#ffd24a",
  e5: "#c4a1ff",
  e6: "#ff7f8e",
};

interface MonthBar {
  key: string;
  y: number;
  m: number;
  n: number;
  views: number;
  era: string;
}

function eraOf(key: string) {
  const d = key + "-15";
  return ERAS.find((e) => d >= e.from && d <= e.to)?.id ?? "e6";
}

export function Timeline() {
  const { openVideo } = useActions();
  const { unlock } = useAch();
  const [eraId, setEraId] = useState("e3");
  const [month, setMonth] = useState<string | null>(null);

  const bars = useMemo(() => {
    const map: Record<string, { n: number; views: number }> = {};
    VIDEOS.forEach((v) => {
      const k = v.date.slice(0, 7);
      map[k] = map[k] || { n: 0, views: 0 };
      map[k].n++;
      map[k].views += v.views;
    });
    const out: MonthBar[] = [];
    for (let y = 2023; y <= 2026; y++) {
      for (let m = 1; m <= 12; m++) {
        const key = `${y}-${String(m).padStart(2, "0")}`;
        if (key < "2023-02" || key > "2026-12") continue;
        out.push({ key, y, m, n: map[key]?.n || 0, views: map[key]?.views || 0, era: eraOf(key) });
      }
    }
    return out;
  }, []);
  const maxN = Math.max(...bars.map((b) => b.n));

  const era = ERAS.find((e) => e.id === eraId)!;
  const eraVideos = useMemo(() => VIDEOS.filter((v) => v.date >= era.from && v.date <= era.to), [era]);
  const eraInfo = useMemo(() => {
    const views = eraVideos.reduce((s, v) => s + v.views, 0);
    const byCat: Record<string, number> = {};
    eraVideos.forEach((v) => (byCat[v.cat] = (byCat[v.cat] || 0) + 1));
    const topCat = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
    const top = [...eraVideos].filter((v) => v.type !== "short").sort((a, b) => b.views - a.views).slice(0, 3);
    const hits = top.length ? top : [...eraVideos].sort((a, b) => b.views - a.views).slice(0, 3);
    return { views, topCat, hits };
  }, [eraVideos]);

  const monthVideos = useMemo(() => {
    if (!month) return [];
    return VIDEOS.filter((v) => v.date.startsWith(month)).sort((a, b) => b.views - a.views);
  }, [month]);
  const monthBar = bars.find((b) => b.key === month);

  const pickMonth = (b: MonthBar) => {
    setMonth(b.key === month ? null : b.key);
    setEraId(b.era);
    unlock("time");
  };

  return (
    <section id="eras" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Эпохи"
          title="Как менялся канал"
          sub="Каждый столбик — месяц загрузок. Выбери эпоху или кликни на месяц, чтобы увидеть, что тогда выходило."
        />

        {/* era chips */}
        <Reveal className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {ERAS.map((e, i) => (
            <button
              key={e.id}
              onClick={() => {
                setEraId(e.id);
                setMonth(null);
              }}
              aria-pressed={eraId === e.id}
              className={cn(
                "font-mc shrink-0 rounded-2xl border px-4 py-3 text-left text-[0.76rem] transition",
                eraId === e.id ? "border-white/40 bg-white/15 text-white" : "border-white/10 bg-white/[0.04] text-emerald-100/65 hover:bg-white/10",
              )}
              style={eraId === e.id ? { boxShadow: `0 0 32px -10px ${ERA_COLOR[e.id]}` } : undefined}
            >
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: ERA_COLOR[e.id] }} />
                {i + 1}. {e.name}
              </div>
              <div className="mt-1 text-[0.64rem] text-emerald-100/45">{e.from.slice(0, 4)}</div>
            </button>
          ))}
        </Reveal>

        {/* chart */}
        <Reveal className="glass rounded-[2rem] p-4 sm:p-6">
          <div className="no-scrollbar overflow-x-auto pb-2">
            <div className="flex h-52 min-w-[860px] items-end gap-[5px]">
              {bars.map((b) => {
                const inEra = b.era === eraId;
                const sel = b.key === month;
                return (
                  <div key={b.key} className="group relative flex h-full flex-1 flex-col items-center justify-end">
                    <div className="font-mc pointer-events-none absolute -top-1 z-10 -translate-y-full whitespace-nowrap rounded-md border border-white/15 bg-black/85 px-2 py-1 text-[0.62rem] text-white opacity-0 transition group-hover:opacity-100">
                      {monthName(b.m - 1)} {b.y}: {b.n}
                    </div>
                    <button
                      onClick={() => pickMonth(b)}
                      aria-label={`${monthName(b.m - 1)} ${b.y}: ${b.n} видео`}
                      aria-pressed={sel}
                      className="w-full rounded-t-md transition-all duration-300 hover:brightness-125"
                      style={{
                        height: `${Math.max(3, (b.n / maxN) * 100)}%`,
                        background: ERA_COLOR[b.era],
                        opacity: sel ? 1 : inEra ? 0.95 : 0.22,
                        outline: sel ? "2px solid #fff" : undefined,
                        outlineOffset: 2,
                        boxShadow: inEra ? `0 0 18px -4px ${ERA_COLOR[b.era]}` : undefined,
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex min-w-[860px] gap-[5px]">
              {bars.map((b) => (
                <div key={b.key} className="font-mc flex-1 text-center text-[0.58rem] text-emerald-100/45">
                  {b.m === 1 || b.key === "2023-02" ? <span className="text-white/80">{b.y}</span> : b.m % 3 === 1 ? monthName(b.m - 1).slice(0, 3) : ""}
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* era / month panel */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div key={era.id} className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-7" style={{ animation: "popIn .45s both" }}>
            <div className="pointer-events-none absolute -top-16 -left-10 h-48 w-48 rounded-full blur-3xl" style={{ background: ERA_COLOR[era.id], opacity: 0.25 }} />
            <div className="relative flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[1.4rem] border border-white/15 bg-white/10 text-3xl">{era.mood}</div>
              <div>
                <div className="font-mc text-[0.68rem] text-emerald-300">
                  {fmtDate(era.from < "2023-01-14" ? "2023-01-14" : era.from)} — {era.to > "2026-12-21" ? "сейчас" : fmtDate(era.to)}
                </div>
                <h3 className="font-mc text-xl leading-tight font-black text-white mc-shadow-sm sm:text-2xl">{era.name}</h3>
              </div>
            </div>
            <p className="relative mt-5 text-[0.95rem] leading-relaxed text-emerald-50/80">{era.blurb}</p>
            <div className="relative mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-black/25 p-3.5">
                <div className="font-mc text-xl font-bold text-white">{eraVideos.length}</div>
                <div className="text-[0.7rem] text-emerald-100/50">{ruPlural(eraVideos.length, ["видео", "видео", "видео"])}</div>
              </div>
              <div className="rounded-2xl bg-black/25 p-3.5">
                <div className="font-mc text-xl font-bold text-white">{fmtCompact(eraInfo.views)}</div>
                <div className="text-[0.7rem] text-emerald-100/50">просмотров</div>
              </div>
              <div className="rounded-2xl bg-black/25 p-3.5">
                <div className="font-mc truncate text-[0.82rem] font-bold text-white">{eraInfo.topCat ? RUBRIC_BY_ID[eraInfo.topCat[0] as keyof typeof RUBRIC_BY_ID].name : "—"}</div>
                <div className="text-[0.7rem] text-emerald-100/50">главная рубрика</div>
              </div>
            </div>
          </div>

          <div className="glass rounded-[2rem] p-5 sm:p-6">
            {month && monthBar ? (
              <>
                <div className="font-mc text-sm font-bold text-white">
                  {monthName(monthBar.m - 1)} {monthBar.y}
                </div>
                <div className="mb-3 text-xs text-emerald-100/55">
                  {monthBar.n} {ruPlural(monthBar.n, ["видео", "видео", "видео"])} · {fmtNum(monthBar.views)} просмотров
                </div>
                <MiniList list={monthVideos.slice(0, 7)} onOpen={openVideo} />
                {monthVideos.length > 7 && <div className="mt-3 text-center text-xs text-emerald-100/45">…и ещё {monthVideos.length - 7}. Все — в разделе «Видео».</div>}
              </>
            ) : (
              <>
                <div className="font-mc text-sm font-bold text-white">Хиты эпохи</div>
                <div className="mb-3 text-xs text-emerald-100/55">Самые просматриваемые ролики этого периода</div>
                <MiniList list={eraInfo.hits} onOpen={openVideo} />
                <div className="mt-4 rounded-xl border border-dashed border-white/15 p-3 text-center text-xs text-emerald-100/50">Кликни на столбик месяца выше, чтобы открыть его видео</div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MiniList({ list, onOpen }: { list: Video[]; onOpen: (v: Video) => void }) {
  return (
    <ul className="space-y-2">
      {list.map((v) => (
        <li key={v.id}>
          <button onClick={() => onOpen(v)} className="group flex w-full items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-2 text-left transition hover:border-emerald-300/30 hover:bg-white/[0.08]">
            <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-black">
              <img src={thumb(v.id)} alt="" loading="lazy" className={cn("h-full w-full", v.type === "short" ? "object-contain" : "object-cover")} />
              <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                <Play size={16} className="text-white" fill="currentColor" />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="line-clamp-2 text-[0.82rem] leading-snug font-semibold text-white">{v.title}</div>
              <div className="mt-0.5 text-[0.7rem] text-emerald-100/50">
                {fmtCompact(v.views)} · {fmtDate(v.date)}
              </div>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
