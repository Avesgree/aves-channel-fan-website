import { useEffect, useMemo, useState } from "react";
import { Eye, Play, X } from "lucide-react";
import { SERIES, STATUS_LABEL, type SeriesMeta, type SeriesStatus } from "../data/meta";
import { SNAPSHOT, VIDEOS, daysBetween, fmtCompact, fmtDate, fmtNum, ruPlural, thumb, type Video } from "../data/videos";
import { useAch, useActions } from "../ctx";
import { Reveal, RubricIcon, SectionHead } from "./ui";
import { PixelIcon } from "./PixelArt";
import { cn } from "../utils/cn";

const FILTERS: { id: SeriesStatus | "all"; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "ongoing", label: "Идут" },
  { id: "cliff", label: "Ждём продолжения" },
  { id: "frozen", label: "На паузе" },
  { id: "finished", label: "Завершены" },
];

const isTrailer = (v: Video) => /ТРЕЙЛЕР/i.test(v.title);
const isCompilation = (v: Video) => v.dur > 7200 && /СЕЗОН/i.test(v.title);

export function episodesOf(s: SeriesMeta) {
  return VIDEOS.filter((v) => s.ids.includes(v.series)).sort((a, b) => a.ts - b.ts || a.title.localeCompare(b.title));
}

function useSeriesStats(s: SeriesMeta) {
  return useMemo(() => {
    const eps = episodesOf(s);
    const real = eps.filter((v) => !isTrailer(v) && !isCompilation(v));
    const last = eps[eps.length - 1];
    return {
      eps,
      count: real.length,
      views: eps.reduce((a, v) => a + v.views, 0),
      last,
      days: last ? daysBetween(new Date(last.date + "T12:00:00Z"), SNAPSHOT) : 0,
    };
  }, [s]);
}

export function SeriesSection() {
  const { openSeries, gotoTheory } = useActions();
  const [filter, setFilter] = useState<SeriesStatus | "all">("all");
  const list = SERIES.filter((s) => filter === "all" || s.status === filter);

  return (
    <section id="series" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Сериалы"
          title="Истории, которые Авес снимает сериями"
          sub="Сюжетные сериалы, долгострои и короткометражки. Следим, что идёт, что на паузе, а что оборвалось на самом интересном."
          right={
            <div className="seg no-scrollbar max-w-full overflow-x-auto" role="group" aria-label="Фильтр сериалов">
              {FILTERS.map((f) => (
                <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
          }
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <Reveal key={s.id} delay={(i % 3) * 80} className="min-w-0">
              <SeriesCard s={s} onOpen={() => openSeries(s.id)} onTheory={() => s.caseId && gotoTheory(s.caseId)} />
            </Reveal>
          ))}
          {list.length === 0 && <div className="col-span-full rounded-3xl border border-dashed border-white/15 p-10 text-center text-emerald-100/60">Тут пока пусто.</div>}
        </div>
      </div>
    </section>
  );
}

function SeriesCard({ s, onOpen, onTheory }: { s: SeriesMeta; onOpen: () => void; onTheory: () => void }) {
  const st = useSeriesStats(s);
  const status = STATUS_LABEL[s.status];
  const maxV = Math.max(...st.eps.map((e) => e.views), 1);
  return (
    <div className="glass card-hover group relative flex h-full flex-col overflow-hidden rounded-[2rem]">
      <div className={cn("relative h-28 bg-gradient-to-br p-5", s.grad)}>
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,.25) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.25) 1px,transparent 1px)", backgroundSize: "16px 16px" }} />
        <div className="relative flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/25 text-white backdrop-blur">
            <RubricIcon k={s.icon} size={24} />
          </div>
          <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold backdrop-blur", status.cls, "!bg-black/65")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", status.dot, s.status === "ongoing" && "animate-pulse")} />
            {status.label}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="text-xs text-emerald-300/80">{s.kicker}</div>
        <h3 className="font-mc mt-1 text-[1.1rem] leading-tight font-bold text-white mc-shadow-sm">{s.title}</h3>
        <p className="mt-2 text-[0.86rem] leading-relaxed text-emerald-100/60">{s.blurb}</p>

        {/* episodes sparkline */}
        <div className="mt-4 flex h-8 items-end gap-[3px]" aria-hidden>
          {st.eps.slice(0, 46).map((e) => (
            <span key={e.id} className="flex-1 rounded-sm bg-emerald-400/70" style={{ height: `${Math.max(14, (e.views / maxV) * 100)}%`, maxWidth: 10 }} />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
          <div>
            <div className="font-mc text-lg font-bold text-white">{st.count}</div>
            <div className="text-[0.66rem] text-emerald-100/50">{ruPlural(st.count, ["серия", "серии", "серий"])}</div>
          </div>
          <div>
            <div className="font-mc text-lg font-bold text-white">{fmtCompact(st.views)}</div>
            <div className="text-[0.66rem] text-emerald-100/50">просмотров</div>
          </div>
          <div>
            <div className="font-mc text-lg font-bold text-white">{st.days}</div>
            <div className="text-[0.66rem] text-emerald-100/50">{ruPlural(st.days, ["день", "дня", "дней"])} без серии</div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={onOpen} className="btn btn-primary btn-sm">
            <Play size={12} fill="currentColor" /> Серии
          </button>
          {s.caseId && (
            <button onClick={onTheory} className="btn btn-ghost btn-sm">
              <PixelIcon name="eye" size={16} /> Теории
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────── Episodes sheet ───────────── */
export function SeriesSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const s = SERIES.find((x) => x.id === id)!;
  const { openVideo, gotoTheory } = useActions();
  const { unlock } = useAch();
  const st = useSeriesStats(s);
  const status = STATUS_LABEL[s.status];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  useEffect(() => {
    try {
      const seen: string[] = JSON.parse(sessionStorage.getItem("aves-series-seen") || "[]");
      if (!seen.includes(id)) seen.push(id);
      sessionStorage.setItem("aves-series-seen", JSON.stringify(seen));
      if (seen.length >= 3) unlock("lore");
    } catch {
      /* ignore */
    }
  }, [id, unlock]);

  // group by sub-series (seasons)
  const groups = useMemo(() => {
    const g = s.ids.map((sid, idx) => {
      const eps = st.eps.filter((e) => e.series === sid);
      let n = 0;
      return {
        sid,
        title: s.ids.length > 1 ? `${idx + 1} сезон` : "Серии",
        items: eps.map((e) => ({ e, label: isTrailer(e) ? "Трейлер" : isCompilation(e) ? "Компиляция" : `Серия ${++n}` })),
      };
    });
    return g.filter((x) => x.items.length);
  }, [s, st.eps]);

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/65 backdrop-blur-md sm:items-center sm:p-6" style={{ animation: "fadeIn .25s both" }} onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label={s.title}>
      <div className="glass-strong relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[2rem] sm:rounded-[2rem]" style={{ animation: "sheetIn .45s cubic-bezier(.2,.9,.25,1.1) both" }}>
        <div className={cn("relative bg-gradient-to-br p-6 pr-16", s.grad)}>
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,.3) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.3) 1px,transparent 1px)", backgroundSize: "16px 16px" }} />
          <button onClick={onClose} className="absolute top-4 right-4 rounded-full bg-black/40 p-2 text-white backdrop-blur hover:bg-black/60" aria-label="Закрыть">
            <X size={18} />
          </button>
          <div className="relative">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold", status.cls, "!bg-black/65")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", status.dot)} /> {status.label}
            </span>
            <h3 className="font-mc mt-3 text-2xl font-black text-white mc-shadow sm:text-3xl">{s.title}</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85">{s.blurb}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90">
              <span>
                <b className="font-mc">{st.count}</b> {ruPlural(st.count, ["серия", "серии", "серий"])}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye size={15} /> {fmtNum(st.views)}
              </span>
              {st.last && <span>последняя — {fmtDate(st.last.date)}</span>}
            </div>
            {s.caseId && (
              <button
                onClick={() => {
                  onClose();
                  gotoTheory(s.caseId!);
                }}
                className="btn btn-sm mt-4 bg-black/45 text-white backdrop-blur hover:bg-black/65"
              >
                <PixelIcon name="eye" size={16} /> Читать теории
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto p-4 sm:p-5">
          {groups.map((g) => (
            <div key={g.sid} className="mb-5 last:mb-0">
              {groups.length > 1 && <div className="font-mc mb-2 px-1 text-sm text-emerald-300">{g.title}</div>}
              <ul className="space-y-2">
                {g.items.map(({ e, label }) => (
                  <li key={e.id}>
                    <button onClick={() => openVideo(e)} className="group flex w-full items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-2 text-left transition hover:border-emerald-300/30 hover:bg-white/[0.08]">
                      <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-black sm:w-36">
                        <img src={thumb(e.id)} alt="" loading="lazy" className={cn("h-full w-full transition group-hover:scale-105", e.type === "short" ? "object-contain" : "object-cover")} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mc text-[0.66rem] text-emerald-300">{label}</div>
                        <div className="line-clamp-2 text-[0.88rem] leading-snug font-semibold text-white">{e.title}</div>
                        <div className="mt-1 text-xs text-emerald-100/50">
                          {fmtDate(e.date)} · {fmtNum(e.views)} просм.
                        </div>
                      </div>
                      <span className="mr-1 hidden rounded-full bg-emerald-300 p-2 text-emerald-950 opacity-0 transition group-hover:opacity-100 sm:block">
                        <Play size={14} fill="currentColor" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
