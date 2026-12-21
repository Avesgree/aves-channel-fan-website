import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { RUBRICS, type Rubric } from "../data/meta";
import { VIDEOS, fmtCompact, fmtNum, ruPlural, type Video } from "../data/videos";
import { useActions } from "../ctx";
import { Reveal, RubricIcon, SectionHead } from "./ui";
import { cn } from "../utils/cn";

interface Info {
  count: number;
  views: number;
  top: Video[];
}

export function Rubrics() {
  const { filterRubric, openVideo } = useActions();
  const info = useMemo(() => {
    const m: Record<string, Info> = {};
    RUBRICS.forEach((r) => {
      const vs = VIDEOS.filter((v) => v.cat === r.id);
      m[r.id] = { count: vs.length, views: vs.reduce((s, v) => s + v.views, 0), top: [...vs].sort((a, b) => b.views - a.views).slice(0, 3) };
    });
    return m;
  }, []);

  return (
    <section id="rubrics" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Рубрики"
          title="Все сундуки канала"
          sub="Мы разложили каждое видео по рубрикам. Нажми на карточку — и фильтр в разделе «Видео» включится сам."
        />
        <div className="grid grid-cols-[minmax(0,1fr)] grid-flow-dense gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RUBRICS.map((r, i) => (
            <Reveal
              key={r.id}
              delay={(i % 4) * 70}
              className={cn("min-w-0", r.id === "among" && "sm:col-span-2 lg:row-span-2", r.id === "shorts" && "sm:col-span-2")}
            >
              <RubricCard r={r} info={info[r.id]} big={r.id === "among"} onOpen={() => filterRubric(r.id)} onVideo={openVideo} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function RubricCard({ r, info, big, onOpen, onVideo }: { r: Rubric; info: Info; big: boolean; onOpen: () => void; onVideo: (v: Video) => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
      className="glass card-hover group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[2rem] p-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
    >
      <div className={cn("pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-gradient-to-br opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-60", r.grad)} />
      <div className="relative flex items-start justify-between">
        <div className={cn("flex h-14 w-14 items-center justify-center rounded-[1.1rem] bg-gradient-to-br text-black/80 shadow-lg", r.grad)}>
          <RubricIcon k={r.icon} size={26} />
        </div>
        <span className="rounded-full bg-white/10 p-2 text-white/60 transition group-hover:bg-emerald-300 group-hover:text-emerald-950">
          <ArrowUpRight size={16} />
        </span>
      </div>
      <h3 className={cn("font-mc relative mt-5 leading-tight font-bold text-white mc-shadow-sm", big ? "text-2xl sm:text-3xl" : "text-[1.05rem]")}>{r.name}</h3>
      <p className={cn("relative mt-2 leading-relaxed text-emerald-100/60", big ? "text-[0.98rem]" : "text-[0.86rem]")}>{r.blurb}</p>

      {big && (
        <ul className="relative mt-5 space-y-2">
          {info.top.map((v, i) => (
            <li key={v.id}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onVideo(v);
                }}
                className="flex w-full items-center gap-3 rounded-xl bg-black/25 px-3 py-2 text-left transition hover:bg-black/45"
              >
                <span className="font-mc text-xs text-emerald-300">#{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-white/90">{v.title}</span>
                <span className="font-mc text-xs text-white/60">{fmtCompact(v.views)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative mt-auto flex items-end justify-between pt-6">
        <div>
          <div className="font-mc text-[1.7rem] leading-none font-black text-white">{info.count}</div>
          <div className="mt-1 text-xs text-emerald-100/50">{ruPlural(info.count, ["видео", "видео", "видео"])} в рубрике</div>
        </div>
        <div className="text-right">
          <div className="font-mc text-base text-emerald-300">{fmtNum(info.views)}</div>
          <div className="mt-1 text-xs text-emerald-100/50">просмотров</div>
        </div>
      </div>
    </div>
  );
}
