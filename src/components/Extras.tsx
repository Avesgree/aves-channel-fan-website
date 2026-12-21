import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { CREW, LINKS, MAPS_EMAIL, CHANNEL } from "../data/meta";
import { VIDEOS, fmtCompact, ruPlural } from "../data/videos";
import { useAch, useActions } from "../ctx";
import { PixelHead, PixelIcon } from "./PixelArt";
import { Reveal, SectionHead, useInView } from "./ui";
import { cn } from "../utils/cn";

/* ───────────── Crew ───────────── */
export function Crew() {
  const { openVideo } = useActions();
  const [open, setOpen] = useState<string | null>(null);

  const info = useMemo(
    () =>
      Object.fromEntries(
        CREW.map((c) => {
          const vs = VIDEOS.filter((v) => c.match.test(v.title));
          return [c.id, { n: vs.length, top: [...vs].sort((a, b) => b.views - a.views).slice(0, 3) }];
        }),
      ),
    [],
  );

  return (
    <section id="crew" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Команда"
          title="Друзья, коллабы и вечные жертвы"
          sub="Люди, которые регулярно мелькают в названиях видео и описаниях. Нажми на героя — покажем, где его искать."
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CREW.map((c, i) => {
            const n = info[c.id];
            const isOpen = open === c.id;
            return (
              <Reveal key={c.id} delay={(i % 5) * 60} className={cn("min-w-0", isOpen && "sm:col-span-2")}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setOpen(isOpen ? null : c.id)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen(isOpen ? null : c.id))}
                  className="glass card-hover group h-full cursor-pointer rounded-[1.8rem] p-5 outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4 sm:block">
                    <div className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                      <PixelHead seed={c.seed} size={64} />
                    </div>
                    <div className="sm:mt-4">
                      <div className="font-mc text-[1.02rem] font-bold text-white mc-shadow-sm">{c.name}</div>
                      <div className="text-xs font-semibold text-emerald-300/90">{c.role}</div>
                    </div>
                  </div>
                  <p className="mt-3 text-[0.8rem] leading-relaxed text-emerald-100/60">{c.note}</p>
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.68rem] text-emerald-100/70">
                    {n.n} {ruPlural(n.n, ["видео", "видео", "видео"])} с упоминанием в названии
                  </div>
                  {isOpen && n.top.length > 0 && (
                    <ul className="mt-4 space-y-1.5" style={{ animation: "popIn .3s both" }}>
                      {n.top.map((v) => (
                        <li key={v.id}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openVideo(v);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl bg-black/30 px-3 py-2 text-left text-[0.78rem] text-white/90 transition hover:bg-black/50"
                          >
                            <span className="min-w-0 flex-1 truncate">{v.title}</span>
                            <span className="font-mc shrink-0 text-[0.66rem] text-emerald-300">{fmtCompact(v.views)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Links ───────────── */
export function LinksSection() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MAPS_EMAIL);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = MAPS_EMAIL;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="links" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead kicker="Ссылки" title="Где найти Авеса" sub="Все официальные ссылки из описаний канала. Подписывайся — вдруг доберёмся до 5 000." />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LINKS.map((l, i) => (
            <Reveal key={l.label} delay={(i % 3) * 70}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "card-hover group flex items-center justify-between gap-3 rounded-[1.8rem] p-5",
                  l.tone === "primary" ? "bg-gradient-to-br from-emerald-300 to-green-500 text-emerald-950 shadow-[0_20px_60px_-20px_#17dd62]" : "glass",
                )}
              >
                <div className="min-w-0">
                  <div className={cn("font-mc text-base font-bold", l.tone === "primary" ? "text-emerald-950" : "text-white")}>{l.label}</div>
                  <div className={cn("text-sm", l.tone === "primary" ? "text-emerald-950/70" : "text-emerald-100/55")}>{l.hint}</div>
                </div>
                <span className={cn("rounded-full p-2.5 transition group-hover:rotate-45", l.tone === "primary" ? "bg-emerald-950/15" : "bg-white/10")}>
                  <ArrowUpRight size={18} />
                </span>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal className="glass mt-4 flex flex-col items-start justify-between gap-4 rounded-[1.8rem] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="slot flex h-12 w-12 shrink-0 items-center justify-center rounded-lg">
              <PixelIcon name="chest" size={30} />
            </div>
            <div>
              <div className="font-mc text-base font-bold text-white">Есть карта для прохождения?</div>
              <div className="text-sm text-emerald-100/60">
                Авес принимает карты от подписчиков на почту <b className="text-emerald-300">{MAPS_EMAIL}</b>
              </div>
            </div>
          </div>
          <button onClick={copy} className={cn("btn", copied ? "btn-primary" : "btn-ghost")}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Скопировано!" : "Скопировать почту"}
            <Mail size={14} className="opacity-60" />
          </button>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── Footer with a creeper ───────────── */
export function Footer() {
  const { unlock } = useAch();
  const [state, setState] = useState<"idle" | "hiss" | "boom">("idle");
  const [sentinel, seen] = useInView<HTMLDivElement>();

  useEffect(() => {
    if (seen) unlock("bottom");
  }, [seen, unlock]);

  const ignite = () => {
    if (state !== "idle") return;
    setState("hiss");
    window.setTimeout(() => {
      setState("boom");
      unlock("boom");
      document.body.style.animation = "shake .6s linear";
      window.setTimeout(() => {
        document.body.style.animation = "";
        setState("idle");
      }, 900);
    }, 1000);
  };

  return (
    <footer className="relative px-4 pt-10 pb-40 sm:px-6">
      {state === "boom" && <div className="pointer-events-none fixed inset-0 z-[130] bg-white" style={{ animation: "flash .9s ease-out forwards" }} />}
      <div className="mx-auto max-w-6xl">
        <div className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <img src={CHANNEL.avatar} alt="" className="h-11 w-11 rounded-xl ring-1 ring-emerald-300/40" />
                <div className="font-mc text-lg font-bold text-white">
                  Как там <span className="text-emerald-300">Авес?</span>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-emerald-100/55">
                Неофициальный фан-сайт, не связанный с автором канала. Данные (названия, даты, просмотры, лайки, длительности, плейлисты) собраны из открытых
                страниц YouTube-канала @Aves_gree по состоянию на 21 декабря 2026 — цифры на самом канале могут отличаться. Теории и оценки — авторские догадки
                фанатов и не являются информацией от Авеса. Все права на видео принадлежат автору.
              </p>
              <p className="mt-3 text-xs text-emerald-100/35">Шрифт — Monocraft (SIL OFL), Inter. Minecraft — торговая марка Mojang / Microsoft.</p>
            </div>
            <button
              onClick={ignite}
              className="group relative flex flex-col items-center gap-2 self-start md:self-auto"
              aria-label="Не нажимай на крипера"
              title="Не нажимай"
            >
              <span
                className="block"
                style={{ animation: state === "hiss" ? "hiss 1s ease-in forwards" : undefined, transition: "transform .3s" }}
              >
                <PixelIcon name="creeper" size={72} className="drop-shadow-[0_0_18px_rgba(95,207,74,.5)] transition group-hover:scale-110" />
              </span>
              <span className="font-mc text-[0.66rem] text-emerald-100/45">{state === "hiss" ? "ссссссс…" : "не нажимай"}</span>
            </button>
          </div>
        </div>
        <div ref={sentinel} className="font-mc mt-6 text-center text-[0.66rem] text-emerald-100/30">
          Бедрок. Ниже копать нельзя.
        </div>
      </div>
    </footer>
  );
}
