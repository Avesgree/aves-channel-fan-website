import { useEffect, useMemo, useState } from "react";
import { Play, Search, X } from "lucide-react";
import { RUBRICS, RUBRIC_BY_ID } from "../data/meta";
import { VIDEOS, fmtCompact, fmtDate, fmtDur, ruPlural, thumb, type CatId, type Video, type VType } from "../data/videos";
import { useAch, useActions } from "../ctx";
import { Reveal, SectionHead } from "./ui";
import { cn } from "../utils/cn";

type TypeFilter = "all" | VType;
type Sort = "new" | "old" | "views" | "likes" | "long";

const SORTS: { id: Sort; label: string }[] = [
  { id: "new", label: "Новые" },
  { id: "views", label: "Популярные" },
  { id: "likes", label: "По лайкам" },
  { id: "long", label: "Длинные" },
  { id: "old", label: "Старые" },
];
const TYPES: { id: TypeFilter; label: string }[] = [
  { id: "all", label: "Всё" },
  { id: "video", label: "Видео" },
  { id: "stream", label: "Стримы" },
  { id: "short", label: "Шортсы" },
];

const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");
const INDEX = VIDEOS.map((v) => norm(v.title));
const PAGE = 24;

export function Library({ rubric, setRubric }: { rubric: CatId | null; setRubric: (c: CatId | null) => void }) {
  const { openVideo } = useActions();
  const { unlock } = useAch();
  const [q, setQ] = useState("");
  const [type, setType] = useState<TypeFilter>("all");
  const [sort, setSort] = useState<Sort>("new");
  const [limit, setLimit] = useState(PAGE);

  const results = useMemo(() => {
    const tokens = norm(q).split(/\s+/).filter(Boolean);
    const out: Video[] = [];
    VIDEOS.forEach((v, i) => {
      if (rubric && v.cat !== rubric) return;
      if (type !== "all" && v.type !== type) return;
      if (tokens.length && !tokens.every((t) => INDEX[i].includes(t))) return;
      out.push(v);
    });
    const cmp: Record<Sort, (a: Video, b: Video) => number> = {
      new: (a, b) => b.ts - a.ts,
      old: (a, b) => a.ts - b.ts,
      views: (a, b) => b.views - a.views,
      likes: (a, b) => b.likes - a.likes,
      long: (a, b) => b.dur - a.dur,
    };
    return out.sort(cmp[sort]);
  }, [q, rubric, type, sort]);

  useEffect(() => setLimit(PAGE), [q, rubric, type, sort]);

  useEffect(() => {
    if (q.trim().length < 3 || results.length === 0) return;
    const t = window.setTimeout(() => unlock("search"), 900);
    return () => window.clearTimeout(t);
  }, [q, results.length, unlock]);

  const counts = useMemo(() => {
    const m: Partial<Record<CatId, number>> = {};
    VIDEOS.forEach((v) => (m[v.cat] = (m[v.cat] || 0) + 1));
    return m;
  }, []);

  return (
    <section id="videos" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Библиотека"
          title="Все видео канала"
          sub={`${VIDEOS.length} роликов с поиском, фильтрами и сортировкой. Нажми на карточку — видео откроется в плеере прямо на сайте.`}
        />

        <Reveal className="glass relative z-10 mb-6 rounded-[2rem] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-emerald-200/50" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Найти видео: «кальмар», «эксперимент», «среди нас»…"
                className="h-12 w-full rounded-full border border-white/10 bg-black/30 pr-11 pl-11 text-[0.95rem] text-white placeholder:text-emerald-100/35 focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/15 focus:outline-none"
                aria-label="Поиск по названиям видео"
              />
              {q && (
                <button onClick={() => setQ("")} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-white/10 p-1.5 text-white/70 hover:bg-white/20" aria-label="Очистить поиск">
                  <X size={13} />
                </button>
              )}
            </label>
            <div className="seg no-scrollbar overflow-x-auto" role="group" aria-label="Тип">
              {TYPES.map((t) => (
                <button key={t.id} aria-pressed={type === t.id} onClick={() => setType(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
            <button className="chip" aria-pressed={rubric === null} onClick={() => setRubric(null)}>
              Все рубрики <span className="opacity-60">{VIDEOS.length}</span>
            </button>
            {RUBRICS.map((r) => (
              <button key={r.id} className="chip" aria-pressed={rubric === r.id} onClick={() => setRubric(rubric === r.id ? null : r.id)}>
                {r.name} <span className="opacity-60">{counts[r.id]}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="text-sm text-emerald-100/60">
              Найдено: <b className="font-mc text-white">{results.length}</b> {ruPlural(results.length, ["видео", "видео", "видео"])}
              {rubric && (
                <>
                  {" "}
                  · рубрика «{RUBRIC_BY_ID[rubric].name}»
                </>
              )}
            </div>
            <div className="seg no-scrollbar max-w-full overflow-x-auto" role="group" aria-label="Сортировка">
              {SORTS.map((s) => (
                <button key={s.id} aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {results.length === 0 ? (
          <div className="glass rounded-[2rem] p-12 text-center">
            <div className="font-mc text-xl text-white">Ничего не найдено</div>
            <p className="mt-2 text-emerald-100/60">Попробуй другое слово или сбрось фильтры — Авес точно что-то про это снимал.</p>
            <button
              className="btn btn-primary mt-5"
              onClick={() => {
                setQ("");
                setRubric(null);
                setType("all");
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.slice(0, limit).map((v) => (
                <VideoCard key={v.id} v={v} onOpen={() => openVideo(v)} />
              ))}
            </div>
            {limit < results.length && (
              <div className="mt-8 flex justify-center">
                <button className="btn btn-ghost !px-7 !py-3.5" onClick={() => setLimit((l) => l + PAGE * 2)}>
                  Показать ещё ({Math.min(PAGE * 2, results.length - limit)})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function VideoCard({ v, onOpen }: { v: Video; onOpen: () => void }) {
  const r = RUBRIC_BY_ID[v.cat];
  return (
    <button onClick={onOpen} className="glass card-hover group flex min-w-0 flex-col overflow-hidden rounded-3xl text-left" style={{ animation: "popIn .45s both" }}>
      <div className="relative aspect-video overflow-hidden bg-black">
        <img src={thumb(v.id)} alt="" loading="lazy" className={cn("h-full w-full transition duration-500 group-hover:scale-[1.06]", v.type === "short" ? "object-contain" : "object-cover")} />
        {v.dur > 0 && <span className="font-mc absolute right-2 bottom-2 rounded-md bg-black/75 px-1.5 py-1 text-[0.62rem] text-white">{fmtDur(v.dur)}</span>}
        <span
          className={cn(
            "font-mc absolute top-2 left-2 rounded-md px-1.5 py-1 text-[0.6rem] backdrop-blur",
            v.type === "stream" ? "bg-violet-500/80 text-white" : v.type === "short" ? "bg-cyan-300/90 text-cyan-950" : "bg-black/65 text-white",
          )}
        >
          {v.type === "stream" ? "СТРИМ" : v.type === "short" ? "SHORT" : "ВИДЕО"}
        </span>
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
          <span className="rounded-full bg-emerald-300 p-3 text-emerald-950 shadow-xl">
            <Play size={18} fill="currentColor" />
          </span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="line-clamp-2 min-h-[2.5rem] text-[0.88rem] leading-snug font-semibold text-white">{v.title}</div>
        <div className="mt-auto flex items-center justify-between pt-3 text-xs text-emerald-100/50">
          <span className="truncate pr-2 text-emerald-300/80">{r.name}</span>
          <span className="shrink-0">
            {fmtCompact(v.views)} · {fmtDate(v.date)}
          </span>
        </div>
      </div>
    </button>
  );
}
