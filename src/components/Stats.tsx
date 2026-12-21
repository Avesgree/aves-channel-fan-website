import { useMemo } from "react";
import { Check, Lock } from "lucide-react";
import { CHANNEL } from "../data/meta";
import { SNAPSHOT, VIDEOS, fmtCompact, fmtDur, fmtNum, monthName, ruPlural, TOTAL_VIEWS_LISTED, type Video } from "../data/videos";
import { RUBRIC_BY_ID } from "../data/meta";
import { useActions } from "../ctx";
import { CountUp, Reveal, SectionHead } from "./ui";
import { PixelIcon } from "./PixelArt";
import { cn } from "../utils/cn";

function ageText() {
  const since = new Date(CHANNEL.since + "T12:00:00Z");
  let months = (SNAPSHOT.getUTCFullYear() - since.getUTCFullYear()) * 12 + (SNAPSHOT.getUTCMonth() - since.getUTCMonth());
  if (SNAPSHOT.getUTCDate() < since.getUTCDate()) months--;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return { y, m, months };
}

export function Stats() {
  const { openVideo } = useActions();

  const d = useMemo(() => {
    const byYear: Record<string, number> = {};
    const byMonth: Record<string, number> = {};
    let video = 0,
      stream = 0,
      short = 0;
    VIDEOS.forEach((v) => {
      byYear[v.date.slice(0, 4)] = (byYear[v.date.slice(0, 4)] || 0) + 1;
      byMonth[v.date.slice(0, 7)] = (byMonth[v.date.slice(0, 7)] || 0) + 1;
      if (v.type === "video") video++;
      else if (v.type === "stream") stream++;
      else short++;
    });
    const bestMonth = Object.entries(byMonth).sort((a, b) => b[1] - a[1])[0];
    const longest = VIDEOS.reduce((a, b) => (b.dur > a.dur ? b : a));
    const top = [...VIDEOS].filter((v) => v.type !== "short").sort((a, b) => b.views - a.views).slice(0, 5);
    const topShort = [...VIDEOS].filter((v) => v.type === "short").sort((a, b) => b.views - a.views)[0];
    const amongViews = VIDEOS.filter((v) => v.cat === "among").reduce((s, v) => s + v.views, 0);
    const shortViews = VIDEOS.filter((v) => v.cat === "shorts").reduce((s, v) => s + v.views, 0);
    return { byYear, bestMonth, longest, top, topShort, amongViews, shortViews, video, stream, short };
  }, []);

  const age = ageText();
  const maxYear = Math.max(...Object.values(d.byYear));
  const nextGoal = CHANNEL.goals.find((g) => !g.done)!;
  const [bmY, bmM] = d.bestMonth[0].split("-").map(Number);

  return (
    <section id="stats" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Канал в цифрах"
          title="Три года, 797 видео и один хардкор"
          sub={`Мы собрали каждое видео, стрим и шортс (${fmtNum(VIDEOS.length)} штук в нашей базе) и посчитали всё, что можно посчитать.`}
        />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-4">
          {/* Advancements */}
          <Reveal className="glass rounded-[2rem] p-6 md:col-span-2 md:row-span-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mc text-lg font-bold text-white">Цели канала</div>
                <div className="text-sm text-emerald-100/55">Авес сам отмечает их в описании — как достижения в Майнкрафте</div>
              </div>
              <PixelIcon name="trophy" size={34} />
            </div>
            <ol className="relative mt-6 space-y-3 before:absolute before:top-3 before:bottom-3 before:left-[1.35rem] before:w-[3px] before:bg-gradient-to-b before:from-emerald-300 before:via-emerald-500/60 before:to-white/10">
              {CHANNEL.goals.map((g, i) => {
                const isNext = !g.done && g.n === nextGoal.n;
                return (
                  <li key={g.n} className="relative flex items-center gap-4" style={{ animation: `popIn .5s ${i * 70}ms both` }}>
                    <div
                      className={cn(
                        "slot relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-md",
                        g.done ? "!bg-emerald-950" : isNext ? "!bg-[#2a2a14]" : "opacity-60",
                      )}
                    >
                      {g.done ? <PixelIcon name="emerald" size={26} /> : isNext ? <PixelIcon name="diamond" size={26} className="opacity-80" /> : <Lock size={16} className="text-white/40" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={cn("font-mc text-[0.9rem]", g.done ? "text-white" : "text-white/60")}>{fmtNum(g.n)} подписчиков</div>
                      <div className="text-xs text-emerald-100/50">
                        {g.done ? "Выполнено" : isNext ? `Сейчас: ${fmtNum(CHANNEL.subs)} — ещё ${fmtNum(g.n - CHANNEL.subs)}` : "Впереди"}
                      </div>
                      {isNext && (
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-gradient-to-r from-lime-300 to-emerald-400" style={{ width: `${(CHANNEL.subs / g.n) * 100}%` }} />
                        </div>
                      )}
                    </div>
                    {g.done && (
                      <span className="rounded-full bg-emerald-400/20 p-1 text-emerald-300">
                        <Check size={14} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </Reveal>

          {/* Age */}
          <Reveal delay={80} className="glass rounded-[2rem] p-6 md:col-span-1">
            <div className="text-sm text-emerald-100/55">Возраст канала</div>
            <div className="font-mc mt-3 text-[2.6rem] leading-none font-black text-gradient">
              <CountUp to={age.y} />
              <span className="text-2xl"> {ruPlural(age.y, ["год", "года", "лет"])}</span>
            </div>
            <div className="mt-1 font-mc text-lg text-emerald-300">
              {age.m} {ruPlural(age.m, ["месяц", "месяца", "месяцев"])}
            </div>
            <div className="mt-4 text-xs leading-relaxed text-emerald-100/50">С 14 января 2023. Первое видео — 16 февраля 2023: «Моя тестовая камера в Portal 2».</div>
          </Reveal>

          {/* Content mix */}
          <Reveal delay={140} className="glass rounded-[2rem] p-6 md:col-span-1">
            <div className="text-sm text-emerald-100/55">Из чего состоит</div>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/10">
              <div className="bg-emerald-400" style={{ width: `${(d.video / VIDEOS.length) * 100}%` }} />
              <div className="bg-violet-400" style={{ width: `${(d.stream / VIDEOS.length) * 100}%` }} />
              <div className="bg-cyan-300" style={{ width: `${(d.short / VIDEOS.length) * 100}%` }} />
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                ["bg-emerald-400", "Видео", d.video],
                ["bg-violet-400", "Стримы", d.stream],
                ["bg-cyan-300", "Шортсы", d.short],
              ].map(([c, l, n]) => (
                <li key={l as string} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-emerald-100/75">
                    <span className={cn("h-2.5 w-2.5 rounded-full", c as string)} />
                    {l}
                  </span>
                  <span className="font-mc text-white">{n}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* years */}
          <Reveal delay={100} className="glass rounded-[2rem] p-6 md:col-span-2">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm text-emerald-100/55">Загрузок по годам</div>
                <div className="font-mc mt-1 text-lg text-white">Рекорд — {monthName(bmM - 1)} {bmY}: {d.bestMonth[1]} видео</div>
              </div>
            </div>
            <div className="mt-5 flex h-36 items-end gap-3">
              {Object.entries(d.byYear).map(([y, n], i) => (
                <div key={y} className="flex flex-1 flex-col items-center gap-2">
                  <div className="font-mc text-xs text-white">{n}</div>
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-emerald-600 to-lime-300 shadow-[0_0_24px_-6px_#34e07a]"
                    style={{ height: `${(n / maxYear) * 100}%`, animation: `popIn .7s ${i * 120}ms both`, transformOrigin: "bottom" }}
                  />
                  <div className="font-mc text-xs text-emerald-100/60">{y}</div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Hall of fame */}
          <Reveal delay={60} className="glass rounded-[2rem] p-6 md:col-span-3">
            <div className="mb-4 flex items-center gap-3">
              <PixelIcon name="diamond" size={28} />
              <div>
                <div className="font-mc text-lg font-bold text-white">Зал славы</div>
                <div className="text-sm text-emerald-100/55">Самые просматриваемые ролики (клик — смотреть)</div>
              </div>
            </div>
            <ol className="grid grid-cols-[minmax(0,1fr)] gap-2 md:grid-cols-2">
              {[d.topShort, ...d.top].map((v, i) => (
                <HallRow key={v.id} v={v} i={i} onOpen={() => openVideo(v)} />
              ))}
            </ol>
          </Reveal>

          <Reveal delay={120} className="glass flex flex-col justify-between rounded-[2rem] p-6 md:col-span-1">
            <div>
              <div className="text-sm text-emerald-100/55">Among Us в Майнкрафте дал</div>
              <div className="font-mc mt-2 text-[2.4rem] leading-none font-black text-gradient-lime">
                <CountUp to={Math.round((d.amongViews / TOTAL_VIEWS_LISTED) * 100)} />%
              </div>
              <div className="mt-2 text-xs text-emerald-100/50">всех просмотров из нашей базы ({fmtCompact(d.amongViews)} из {fmtCompact(TOTAL_VIEWS_LISTED)}).</div>
            </div>
            <div className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-emerald-100/55">
              Самое длинное видео — «{d.longest.title.slice(0, 34)}…» ({fmtDur(d.longest.dur)}). А шортсы — {Math.round((d.shortViews / TOTAL_VIEWS_LISTED) * 100)}% просмотров.
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function HallRow({ v, i, onOpen }: { v: Video; i: number; onOpen: () => void }) {
  return (
    <li>
      <button onClick={onOpen} className="group flex w-full items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-2.5 text-left transition hover:border-emerald-300/30 hover:bg-white/[0.07]">
        <span className={cn("font-mc flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm", i === 0 ? "bg-yellow-300 text-yellow-950" : "bg-white/10 text-white")}>{i + 1}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[0.88rem] font-semibold text-white">{v.title}</div>
          <div className="text-xs text-emerald-100/50">
            {RUBRIC_BY_ID[v.cat].name} · {v.type === "short" ? "шортс" : v.type === "stream" ? "стрим" : "видео"}
          </div>
        </div>
        <span className="font-mc shrink-0 text-sm text-emerald-300">{fmtCompact(v.views)}</span>
      </button>
    </li>
  );
}
