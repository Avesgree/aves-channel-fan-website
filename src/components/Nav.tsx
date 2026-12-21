import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { PixelIcon, type ArtName } from "./PixelArt";
import { CHANNEL } from "../data/meta";
import { ACHIEVEMENTS, ACH_ORDER, useAch } from "../ctx";
import { cn } from "../utils/cn";

export const NAV: { id: string; label: string; icon: ArtName }[] = [
  { id: "home", label: "Главная", icon: "grass" },
  { id: "rubrics", label: "Рубрики", icon: "chest" },
  { id: "series", label: "Сериалы", icon: "book" },
  { id: "theories", label: "Теории", icon: "eye" },
  { id: "videos", label: "Видео", icon: "disc" },
  { id: "eras", label: "Эпохи", icon: "clock" },
  { id: "crew", label: "Команда", icon: "creeper" },
  { id: "links", label: "Ссылки", icon: "emerald" },
];

export const goto = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

function useActiveSection() {
  const [active, setActive] = useState("home");
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

/* ───────────── Top bar ───────────── */
export function TopBar() {
  const { unlocked, openPanel, setOpenPanel } = useAch();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3">
      <div
        className={cn(
          "glass-strong flex w-full max-w-6xl items-center gap-3 rounded-full py-2 pr-2 pl-2.5 transition-all duration-500",
          scrolled ? "shadow-2xl shadow-black/60" : "bg-transparent",
        )}
        style={scrolled ? undefined : { background: "rgba(8,28,18,0.35)" }}
      >
        <button onClick={() => goto("home")} className="flex items-center gap-2.5 rounded-full pr-2 text-left" aria-label="На главную">
          <img src={CHANNEL.avatar} alt="Аватар Авеса" className="h-9 w-9 rounded-xl object-cover ring-1 ring-emerald-300/40" />
          <span className="font-mc text-[0.85rem] leading-none font-bold text-white mc-shadow-sm sm:text-[0.95rem]">
            Как там <span className="text-emerald-300">Авес?</span>
          </span>
        </button>

        <nav className="ml-2 hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="Разделы">
          {NAV.slice(1, 6).map((n) => (
            <button
              key={n.id}
              onClick={() => goto(n.id)}
              className="font-mc rounded-full px-3.5 py-2 text-[0.74rem] text-emerald-100/70 transition hover:bg-white/10 hover:text-white"
            >
              {n.label}
            </button>
          ))}
        </nav>
        <div className="flex-1 lg:hidden" />

        <div className="relative">
          <button
            onClick={() => setOpenPanel(!openPanel)}
            className="btn btn-ghost btn-sm !px-3"
            aria-expanded={openPanel}
            aria-label="Достижения"
          >
            <PixelIcon name="trophy" size={18} />
            <span>
              {unlocked.length}/{ACH_ORDER.length}
            </span>
          </button>
          {openPanel && <AchievementsPanel onClose={() => setOpenPanel(false)} />}
        </div>

        <a href={CHANNEL.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm hidden sm:inline-flex">
          YouTube <ArrowUpRight size={14} />
        </a>
      </div>
    </header>
  );
}

function AchievementsPanel({ onClose }: { onClose: () => void }) {
  const { unlocked } = useAch();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as HTMLElement).closest("[aria-label='Достижения']")) onClose();
    };
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, [onClose]);
  return (
    <div
      ref={ref}
      className="glass-strong absolute top-[calc(100%+12px)] right-0 w-[min(88vw,22rem)] rounded-3xl p-4"
      style={{ animation: "popIn .3s cubic-bezier(.2,.9,.25,1.2) both", transformOrigin: "top right" }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="font-mc text-sm font-bold text-white">Достижения</div>
          <div className="text-xs text-emerald-100/60">Прокачивай сайт как мир в Майнкрафте</div>
        </div>
        <button onClick={onClose} className="rounded-full bg-white/10 p-1.5 text-white/70 hover:bg-white/20" aria-label="Закрыть">
          <X size={14} />
        </button>
      </div>
      <ul className="no-scrollbar max-h-[55vh] space-y-1.5 overflow-y-auto">
        {ACH_ORDER.map((id) => {
          const a = ACHIEVEMENTS[id];
          const done = unlocked.includes(id);
          return (
            <li key={id} className={cn("flex items-center gap-3 rounded-2xl border px-2.5 py-2", done ? "border-emerald-300/25 bg-emerald-300/10" : "border-white/5 bg-white/[0.03]")}>
              <div className={cn("slot flex h-10 w-10 shrink-0 items-center justify-center rounded-md", !done && "opacity-40 grayscale")}>
                <PixelIcon name={a.icon} size={26} />
              </div>
              <div className="min-w-0">
                <div className={cn("font-mc truncate text-[0.74rem]", done ? "text-white" : "text-white/50")}>{done ? a.title : "???"}</div>
                <div className="truncate text-[0.72rem] text-emerald-100/55">{a.desc}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ───────────── Dock (macOS dock × Minecraft hotbar) ───────────── */
export function Dock() {
  const active = useActiveSection();
  const wrap = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [scales, setScales] = useState<number[]>(() => NAV.map(() => 1));
  const [hover, setHover] = useState<number | null>(null);

  const onMove = (e: React.MouseEvent) => {
    const next = refs.current.map((el) => {
      if (!el) return 1;
      const r = el.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      const k = Math.max(0, 1 - d / 120);
      return 1 + 0.62 * k * k;
    });
    setScales(next);
  };
  const reset = () => {
    setScales(NAV.map(() => 1));
    setHover(null);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-2" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div
        ref={wrap}
        onMouseMove={onMove}
        onMouseLeave={reset}
        className="glass-strong pointer-events-auto flex items-end gap-1 rounded-[1.6rem] px-2 py-2 sm:gap-1.5 sm:px-2.5"
        role="navigation"
        aria-label="Быстрая навигация"
      >
        {NAV.map((n, i) => {
          const isActive = active === n.id;
          return (
            <div key={n.id} className="relative flex flex-col items-center">
              {hover === i && (
                <div className="font-mc pointer-events-none absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-black/80 px-2.5 py-1.5 text-[0.7rem] text-white shadow-xl">
                  {n.label}
                </div>
              )}
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                onMouseEnter={() => setHover(i)}
                onClick={() => goto(n.id)}
                aria-label={n.label}
                aria-current={isActive ? "true" : undefined}
                style={{ transform: `translateY(${-(scales[i] - 1) * 18}px) scale(${scales[i]})`, transformOrigin: "bottom center" }}
                className={cn(
                  "slot flex h-10 w-10 items-center justify-center rounded-xl transition-[background,box-shadow] duration-200 will-change-transform sm:h-12 sm:w-12",
                  isActive && "!bg-emerald-900/70 ring-2 ring-emerald-300/80",
                )}
              >
                <PixelIcon name={n.icon} size={26} className="sm:scale-110" />
              </button>
              <span className={cn("mt-1 h-1 w-1 rounded-full transition-all", isActive ? "bg-emerald-300 shadow-[0_0_8px_#34e07a]" : "bg-transparent")} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
