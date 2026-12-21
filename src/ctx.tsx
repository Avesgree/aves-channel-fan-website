import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { CatId, Video } from "./data/videos";
import { PixelIcon, type ArtName } from "./components/PixelArt";

/* ───────────── Achievements ───────────── */
export type AchId = "welcome" | "ping" | "watch" | "detective" | "lore" | "search" | "time" | "boom" | "fortune" | "bottom";

export const ACHIEVEMENTS: Record<AchId, { title: string; desc: string; icon: ArtName }> = {
  welcome: { title: "Добро пожаловать в мир!", desc: "Вы открыли сайт «Как там Авес?»", icon: "grass" },
  ping: { title: "Проверка связи", desc: "Спросили у Авеса, как он там", icon: "heart" },
  watch: { title: "Киноман", desc: "Запустили первое видео", icon: "disc" },
  detective: { title: "Следователь", desc: "Проголосовали за теорию", icon: "eye" },
  lore: { title: "Хранитель лора", desc: "Открыли три сериала", icon: "book" },
  search: { title: "Картограф", desc: "Нашли видео через поиск", icon: "chest" },
  time: { title: "Путешественник во времени", desc: "Выбрали месяц на таймлайне", icon: "clock" },
  boom: { title: "Ссссс… БУМ!", desc: "Нашли крипера в подвале сайта", icon: "creeper" },
  fortune: { title: "Теоретик", desc: "Вытянули «Теорию дня»", icon: "emerald" },
  bottom: { title: "До самого дна", desc: "Долистали до бедрока", icon: "trophy" },
};
export const ACH_ORDER = Object.keys(ACHIEVEMENTS) as AchId[];

interface Toast {
  key: number;
  id: AchId;
  leaving: boolean;
}

interface AchCtx {
  unlock: (id: AchId) => void;
  unlocked: AchId[];
  openPanel: boolean;
  setOpenPanel: (v: boolean) => void;
}

const AchContext = createContext<AchCtx | null>(null);
export const useAch = () => {
  const c = useContext(AchContext);
  if (!c) throw new Error("AchProvider missing");
  return c;
};

const LS_KEY = "aves-ach-v1";

export function AchProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState<AchId[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || "[]") as AchId[];
    } catch {
      return [];
    }
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [openPanel, setOpenPanel] = useState(false);
  const keyRef = useRef(0);
  const ref = useRef(unlocked);
  ref.current = unlocked;

  const unlock = useCallback((id: AchId) => {
    if (ref.current.includes(id)) return;
    const next = [...ref.current, id];
    ref.current = next;
    setUnlocked(next);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    const key = ++keyRef.current;
    setToasts((t) => [...t, { key, id, leaving: false }]);
    window.setTimeout(() => setToasts((t) => t.map((x) => (x.key === key ? { ...x, leaving: true } : x))), 4300);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 4800);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => unlock("welcome"), 1200);
    return () => window.clearTimeout(t);
  }, [unlock]);

  const value = useMemo(() => ({ unlock, unlocked, openPanel, setOpenPanel }), [unlock, unlocked, openPanel]);

  return (
    <AchContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[120] flex flex-col items-center gap-2 px-3 sm:items-end sm:pr-5">
        {toasts.map((t) => {
          const a = ACHIEVEMENTS[t.id];
          return (
            <div
              key={t.key}
              className="mc-panel pointer-events-auto flex w-full max-w-[22rem] items-center gap-3 rounded-2xl px-3 py-2.5"
              style={{
                animation: t.leaving ? "toastOut .45s ease forwards" : "toastIn .55s cubic-bezier(.2,.9,.25,1.2) both",
                background: "linear-gradient(180deg,#26352b,#17211b)",
                borderRadius: 16,
              }}
              role="status"
            >
              <div className="slot flex h-12 w-12 shrink-0 items-center justify-center rounded-lg">
                <PixelIcon name={a.icon} size={32} />
              </div>
              <div className="min-w-0">
                <div className="font-mc text-[0.68rem] leading-tight text-yellow-300 mc-shadow-sm">Достижение получено!</div>
                <div className="font-mc mt-0.5 truncate text-[0.82rem] leading-tight text-white mc-shadow-sm">{a.title}</div>
                <div className="mt-0.5 truncate text-[0.72rem] text-emerald-100/70">{a.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AchContext.Provider>
  );
}

/* ───────────── Actions ───────────── */
interface Actions {
  openVideo: (v: Video) => void;
  openSeries: (id: string) => void;
  filterRubric: (c: CatId | null) => void;
  gotoTheory: (dossierId: string) => void;
}
export const ActionsContext = createContext<Actions | null>(null);
export const useActions = () => {
  const c = useContext(ActionsContext);
  if (!c) throw new Error("Actions missing");
  return c;
};
