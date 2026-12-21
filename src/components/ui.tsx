import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import {
  Clapperboard,
  Crosshair,
  DoorOpen,
  FlaskConical,
  Flame,
  Ghost,
  Handshake,
  Pickaxe,
  Radio,
  Shapes,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import type { IconKey } from "../data/meta";
import { cn } from "../utils/cn";

const ICONS = {
  clapperboard: Clapperboard,
  door: DoorOpen,
  users: Users,
  shapes: Shapes,
  crosshair: Crosshair,
  ghost: Ghost,
  sparkles: Sparkles,
  pickaxe: Pickaxe,
  radio: Radio,
  handshake: Handshake,
  zap: Zap,
  flask: FlaskConical,
} satisfies Record<IconKey, unknown>;

export function RubricIcon({ k, className, size = 22 }: { k: IconKey; className?: string; size?: number }) {
  const I = ICONS[k];
  return <I className={className} size={size} strokeWidth={2.2} />;
}

export function useInView<T extends Element>(once = true, margin = "0px 0px -8% 0px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin: margin, threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, margin]);
  return [ref, inView] as const;
}

export function Reveal({
  children,
  delay = 0,
  className,
  as,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
}) {
  const [ref, inView] = useInView<HTMLElement>();
  const Tag = (as || "div") as ElementType;
  return (
    <Tag ref={ref} className={cn("reveal", inView && "in", className)} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

export function SectionHead({
  id,
  kicker,
  title,
  sub,
  right,
}: {
  id?: string;
  kicker: string;
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <Reveal className="mb-8 flex flex-col gap-4 sm:mb-10 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <div id={id} className="font-mc mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1.5 text-[0.7rem] uppercase tracking-wider text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
          {kicker}
        </div>
        <h2 className="font-mc text-[1.9rem] leading-[1.1] font-bold text-gradient mc-shadow-sm sm:text-5xl">{title}</h2>
        {sub && <p className="mt-4 max-w-2xl text-[0.98rem] leading-relaxed text-emerald-100/65 sm:text-lg">{sub}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </Reveal>
  );
}

export function CountUp({ to, duration = 1600, format }: { to: number; duration?: number; format?: (n: number) => string }) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return <span ref={ref}>{format ? format(val) : val.toLocaleString("ru-RU")}</span>;
}

export function Spice({ n }: { n: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex items-center gap-0.5" title={`Безумие: ${n} из 3`}>
      {[1, 2, 3].map((i) => (
        <Flame key={i} size={14} className={i <= n ? "text-orange-400" : "text-white/15"} fill={i <= n ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold", className)}>
      {children}
    </span>
  );
}
