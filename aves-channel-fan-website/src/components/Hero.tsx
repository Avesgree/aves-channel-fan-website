import { useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Play, RefreshCw, Sparkles } from "lucide-react";
import { CHANNEL, SERIES } from "../data/meta";
import {
  LAST_UPLOAD,
  SNAPSHOT,
  VIDEOS,
  daysBetween,
  fmtDate,
  fmtNum,
  ruPlural,
  thumb,
  type Video,
} from "../data/videos";
import { useAch, useActions } from "../ctx";
import { Hearts, PixelIcon } from "./PixelArt";
import { CountUp, Reveal, SectionHead } from "./ui";
import { goto } from "./Nav";
import { cn } from "../utils/cn";

const PARTICLES = [
  { l: "6%", t: "18%", s: 14, c: "#5fe36b", d: "5.5s", r: "8deg" },
  { l: "14%", t: "62%", s: 10, c: "#b6f25b", d: "7s", r: "-6deg" },
  { l: "44%", t: "10%", s: 12, c: "#34e07a", d: "6s", r: "12deg" },
  { l: "52%", t: "78%", s: 18, c: "#5ee7e0", d: "8s", r: "-10deg" },
  { l: "88%", t: "22%", s: 12, c: "#b6f25b", d: "6.5s", r: "5deg" },
  { l: "93%", t: "66%", s: 16, c: "#5fe36b", d: "7.5s", r: "-4deg" },
  { l: "70%", t: "8%", s: 9, c: "#ffd24a", d: "5s", r: "15deg" },
  { l: "30%", t: "88%", s: 9, c: "#ff6b7a", d: "9s", r: "-12deg" },
];

export function Hero() {
  const { unlock } = useAch();
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const [lines, setLines] = useState<string[]>([]);
  const [orbs, setOrbs] = useState<{ id: number; x: number; y: number }[]>([]);
  const orbId = useRef(0);
  const card = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const days = daysBetween(new Date(LAST_UPLOAD.date + "T12:00:00Z"), SNAPSHOT);
  const hp = Math.max(1, 10 - Math.floor(days / 3));
  const nextGoal = CHANNEL.goals.find((g) => !g.done)!;
  const xp = Math.round((CHANNEL.subs / nextGoal.n) * 100);

  const wip = useMemo(
    () =>
      SERIES.filter((s) => s.status === "ongoing").map((s) => ({
        title: s.title,
        count: VIDEOS.filter((v) => s.ids.includes(v.series) && !/ТРЕЙЛЕР/i.test(v.title)).length,
      })),
    [],
  );

  const check = () => {
    if (phase === "loading") return;
    setPhase("loading");
    setLines([]);
    unlock("ping");
    const exp = wip.find((w) => w.title === "Эксперимент");
    const sb = wip.find((w) => w.title === "Schoolboy Runaway");
    const result = [
      `> ping @Aves_gree … ответ получен`,
      days <= 7
        ? `Статус: ЖИВ. Монтирует и снимает (последняя загрузка ${days} ${ruPlural(days, ["день", "дня", "дней"])} назад).`
        : `Статус: тихо, но жив (последняя загрузка ${days} ${ruPlural(days, ["день", "дня", "дней"])} назад).`,
      `Последнее: «${LAST_UPLOAD.title.slice(0, 54)}${LAST_UPLOAD.title.length > 54 ? "…" : ""}» — ${fmtDate(LAST_UPLOAD.date)}`,
      `В работе: ${wip.map((w) => `${w.title} (${w.count})`).join(" · ")}`,
      `Ждём: серия ${exp ? exp.count + 1 : "?"} «Эксперимента» и серия ${sb ? sb.count + 1 : "?"} Schoolboy Runaway.`,
    ];
    window.setTimeout(() => {
      setPhase("done");
      result.forEach((l, i) => window.setTimeout(() => setLines((prev) => [...prev, l]), i * 420));
    }, 900);
  };

  const onMove = (e: React.MouseEvent) => {
    const r = card.current?.getBoundingClientRect();
    if (!r) return;
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -14, y: ((e.clientX - r.left) / r.width - 0.5) * 14 });
  };

  const onAvatar = (e: React.MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const id = ++orbId.current;
    setOrbs((o) => [...o.slice(-12), { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    window.setTimeout(() => setOrbs((o) => o.filter((x) => x.id !== id)), 1000);
  };

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center overflow-hidden px-4 pt-28 pb-32 sm:px-6">
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className="anim-float pointer-events-none absolute"
          style={
            {
              left: p.l,
              top: p.t,
              width: p.s,
              height: p.s,
              background: p.c,
              opacity: 0.55,
              boxShadow: `0 0 18px ${p.c}`,
              "--t": p.d,
              "--r": p.r,
              animationDelay: `${i * 0.4}s`,
            } as CSSProperties
          }
        />
      ))}

      <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <Reveal>
            <div className="font-mc inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] py-1.5 pr-4 pl-2 text-[0.7rem] text-emerald-100/80 backdrop-blur">
              <span className="rounded-full bg-emerald-300 px-2 py-0.5 text-[0.62rem] font-bold text-emerald-950">FAN</span>
              Неофициальный сайт о канале @Aves_gree
            </div>
          </Reveal>
          <Reveal delay={90}>
            <h1 className="font-mc mt-6 text-[2.7rem] leading-[0.98] font-black text-gradient mc-shadow sm:text-[4.6rem] lg:text-[5.4rem]">
              Как там
              <br />
              <span className="text-gradient-lime">Авес</span>
              <span className="text-emerald-300" style={{ animation: "blink 1s steps(1) infinite" }}>
                ?
              </span>
            </h1>
          </Reveal>
          <Reveal delay={180}>
            <p className="mt-6 max-w-xl text-[1.02rem] leading-relaxed text-emerald-100/70 sm:text-lg">
              Вся вселенная канала Aves в одном месте: <b className="text-white">{CHANNEL.videos} видео</b>, рубрики, сюжетные сериалы, стримы, шортсы — и
              досье с теориями по историям, которые ещё не закончились.
            </p>
          </Reveal>
          <Reveal delay={260} className="mt-8 flex flex-wrap gap-3">
            <button onClick={check} className="btn btn-primary !px-6 !py-3.5 !text-[0.9rem]">
              <Sparkles size={16} /> Проверить, как там Авес
            </button>
            <button onClick={() => goto("series")} className="btn btn-ghost !px-5 !py-3.5">
              <Play size={14} /> Сериалы
            </button>
            <button onClick={() => goto("theories")} className="btn btn-ghost !px-5 !py-3.5">
              <PixelIcon name="eye" size={18} /> Теории
            </button>
          </Reveal>

          <Reveal delay={340} className="mt-10 grid max-w-xl grid-cols-3 gap-3">
            {[
              { n: CHANNEL.subs, label: "подписчиков", fmt: (n: number) => (n / 1000).toFixed(2).replace(".", ",") + " тыс." },
              { n: CHANNEL.views, label: "просмотров", fmt: (n: number) => fmtNum(n) },
              { n: CHANNEL.videos, label: "видео и шортсов", fmt: (n: number) => fmtNum(n) },
            ].map((s) => (
              <div key={s.label} className="glass rounded-2xl px-3 py-3.5 sm:px-4">
                <div className="font-mc text-[1.02rem] font-bold text-white sm:text-2xl">
                  <CountUp to={s.n} format={s.fmt} />
                </div>
                <div className="mt-1 text-[0.7rem] text-emerald-100/55 sm:text-xs">{s.label}</div>
              </div>
            ))}
          </Reveal>
        </div>

        {/* Status card */}
        <Reveal delay={200}>
          <div
            ref={card}
            onMouseMove={onMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            className="glass-strong relative mx-auto w-full max-w-md rounded-[2rem] p-5 transition-transform duration-200 ease-out sm:p-6"
            style={{ transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
          >
            <div className="flex items-center gap-4">
              <button
                onClick={onAvatar}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.6rem] ring-2 ring-emerald-300/60 transition active:scale-95 sm:h-28 sm:w-28"
                style={{ animation: "pulseRing 2.4s ease-out infinite" }}
                aria-label="Кликни по Авесу — получишь опыт"
                title="Кликни — получишь опыт"
              >
                <img src={CHANNEL.avatar} alt="Авес" className="h-full w-full object-cover" draggable={false} />
                {orbs.map((o) => (
                  <span
                    key={o.id}
                    className="pointer-events-none absolute h-3 w-3 rounded-full"
                    style={{
                      left: o.x - 6,
                      top: o.y - 6,
                      background: "radial-gradient(circle at 30% 30%, #f4ffb0, #8fe02a 60%, #3f8f0e)",
                      boxShadow: "0 0 12px #b6f25b",
                      animation: "drift 1s ease-out forwards",
                    }}
                  />
                ))}
              </button>
              <div className="min-w-0">
                <div className="font-mc text-xl font-bold text-white mc-shadow-sm sm:text-2xl">Aves</div>
                <div className="text-sm text-emerald-100/60">{CHANNEL.handle} · Кирилл</div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-300">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
                  </span>
                  {days <= 7 ? "онлайн" : "офлайн"} · {days} {ruPlural(days, ["день", "дня", "дней"])} с загрузки
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[0.7rem] text-emerald-100/55">
                  <span className="font-mc">Здоровье канала</span>
                  <span>{hp}/10</span>
                </div>
                <Hearts filled={hp} size={19} />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[0.7rem] text-emerald-100/55">
                  <span className="font-mc">Опыт до цели {fmtNum(nextGoal.n)}</span>
                  <span>
                    {fmtNum(CHANNEL.subs)} / {fmtNum(nextGoal.n)}
                  </span>
                </div>
                <div className="relative h-4 overflow-hidden rounded-[4px] border-2 border-black bg-[#162419]">
                  <div
                    className="h-full"
                    style={{
                      width: `${xp}%`,
                      background: "repeating-linear-gradient(90deg,#9fe83a 0 6px,#7ccc22 6px 8px)",
                      boxShadow: "inset 0 2px 0 rgba(255,255,255,.4)",
                      transition: "width 1.4s cubic-bezier(.2,.8,.2,1)",
                    }}
                  />
                  <div className="font-mc absolute inset-0 flex items-center justify-center text-[0.6rem] text-white mc-shadow-sm">{xp}%</div>
                </div>
              </div>
            </div>

            {/* chat */}
            <div className="mt-5 min-h-[9.5rem] rounded-2xl border border-white/10 bg-black/45 p-3.5 font-mc text-[0.72rem] leading-relaxed text-white/90">
              {phase === "idle" && (
                <div className="text-emerald-100/55">
                  <span className="text-emerald-300">[Система]</span> Нажми «Проверить, как там Авес» — и мы узнаем всё по свежим данным канала
                  <span style={{ animation: "blink 1s steps(1) infinite" }}>_</span>
                </div>
              )}
              {phase === "loading" && (
                <div className="flex items-center gap-2 text-emerald-300">
                  <RefreshCw size={13} className="animate-spin" /> Ищем Авеса в мире…
                </div>
              )}
              {phase === "done" && (
                <ul className="space-y-1.5">
                  {lines.map((l, i) => (
                    <li key={i} className="mc-shadow-sm" style={{ animation: "popIn .35s ease both" }}>
                      <span className={cn(i === 0 ? "text-yellow-300" : "text-emerald-300")}>{i === 0 ? "" : "[Авес] "}</span>
                      <span className={i === 0 ? "text-yellow-300" : ""}>{l}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {phase === "done" && (
              <button onClick={check} className="btn btn-ghost btn-sm mt-3">
                <RefreshCw size={12} /> Проверить ещё раз
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── Latest uploads strip ───────────── */
export function Latest() {
  const { openVideo } = useActions();
  const latest = useMemo(() => [...VIDEOS].sort((a, b) => b.ts - a.ts).slice(0, 14), []);
  return (
    <section className="relative px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Свежее"
          title="Последние загрузки"
          sub="Что Авес выкладывал в последнее время — нажми, и видео откроется прямо здесь."
          right={
            <a href={CHANNEL.url + "/videos"} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
              Весь канал <ArrowUpRight size={13} />
            </a>
          }
        />
      </div>
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="mx-auto flex max-w-6xl snap-x snap-mandatory gap-4 pb-4">
          {latest.map((v, i) => (
            <LatestCard key={v.id} v={v} i={i} onOpen={() => openVideo(v)} />
          ))}
        </div>
      </div>
    </section>
  );
}

function LatestCard({ v, i, onOpen }: { v: Video; i: number; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="glass card-hover group w-[17rem] shrink-0 snap-start overflow-hidden rounded-3xl text-left sm:w-72"
      style={{ animation: `popIn .6s ${i * 40}ms cubic-bezier(.2,.9,.25,1.1) both` }}
    >
      <div className="relative aspect-video overflow-hidden bg-black">
        <img src={thumb(v.id)} alt="" loading="lazy" className={cn("h-full w-full transition duration-500 group-hover:scale-105", v.type === "short" ? "object-contain" : "object-cover")} />
        <span className="font-mc absolute top-2 left-2 rounded-md bg-black/65 px-1.5 py-1 text-[0.6rem] text-white backdrop-blur">
          {v.type === "short" ? "SHORT" : v.type === "stream" ? "СТРИМ" : "ВИДЕО"}
        </span>
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100">
          <span className="rounded-full bg-emerald-300 p-3 text-emerald-950 shadow-xl">
            <Play size={18} fill="currentColor" />
          </span>
        </span>
      </div>
      <div className="p-4">
        <div className="line-clamp-2 min-h-[2.6rem] text-[0.9rem] leading-snug font-semibold text-white">{v.title}</div>
        <div className="mt-2 text-xs text-emerald-100/55">
          {fmtDate(v.date)} · {fmtNum(v.views)} просм.
        </div>
      </div>
    </button>
  );
}
