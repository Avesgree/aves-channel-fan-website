import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Dices, Frown, HelpCircle, ThumbsUp } from "lucide-react";
import { DOSSIERS, type Theory } from "../data/theories";
import { SNAPSHOT, VIDEOS, daysBetween, ruPlural } from "../data/videos";
import { useAch } from "../ctx";
import { PixelIcon } from "./PixelArt";
import { Reveal, SectionHead, Spice } from "./ui";
import { goto } from "./Nav";
import { cn } from "../utils/cn";

type Vote = "yes" | "maybe" | "no";
const LS = "aves-votes-v1";

const VOTES: { id: Vote; label: string; icon: typeof ThumbsUp; cls: string }[] = [
  { id: "yes", label: "Верю", icon: ThumbsUp, cls: "border-emerald-300/50 bg-emerald-300/20 text-emerald-200" },
  { id: "maybe", label: "Сомневаюсь", icon: HelpCircle, cls: "border-amber-300/50 bg-amber-300/20 text-amber-200" },
  { id: "no", label: "Бред", icon: Frown, cls: "border-rose-300/50 bg-rose-300/20 text-rose-200" },
];

export function Theories({ request }: { request: { id: string; nonce: number } | null }) {
  const { unlock } = useAch();
  const [active, setActive] = useState(DOSSIERS[0].id);
  const [votes, setVotes] = useState<Record<string, Vote>>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS) || "{}");
    } catch {
      return {};
    }
  });
  const [spot, setSpot] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (request && DOSSIERS.some((d) => d.id === request.id)) {
      setActive(request.id);
      goto("theories");
    }
  }, [request]);

  const vote = (id: string, v: Vote) => {
    setVotes((prev) => {
      const next = { ...prev };
      if (next[id] === v) delete next[id];
      else next[id] = v;
      try {
        localStorage.setItem(LS, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
    unlock("detective");
  };

  const dossier = DOSSIERS.find((d) => d.id === active)!;
  const days = useMemo(() => {
    const vs = VIDEOS.filter((v) => dossier.seriesIds.includes(v.series));
    if (!vs.length) return 0;
    const last = vs.reduce((a, b) => (b.ts > a.ts ? b : a));
    return daysBetween(new Date(last.date + "T12:00:00Z"), SNAPSHOT);
  }, [dossier]);

  const roll = () => {
    const all = DOSSIERS.flatMap((d) => d.theories.map((t) => ({ d, t })));
    const pick = all[Math.floor(Math.random() * all.length)];
    setActive(pick.d.id);
    setSpot(pick.t.id);
    unlock("fortune");
    window.setTimeout(() => {
      document.getElementById("th-" + pick.t.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    window.setTimeout(() => setSpot(null), 3800);
  };

  const mine = Object.keys(votes).length;
  const total = DOSSIERS.reduce((s, d) => s + d.theories.length, 0);

  return (
    <section id="theories" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker="Досье и теории"
          title="Истории без финала — и наши догадки"
          sub="Мы взяли каждый сериал, который ещё не закончился, и придумали, что в нём может происходить на самом деле. Это фан-теории по названиям серий и датам, а не инсайды: Авес их не подтверждал."
          right={
            <button onClick={roll} className="btn btn-primary !px-5 !py-3">
              <Dices size={16} /> Теория дня
            </button>
          }
        />

        {/* dossier tabs */}
        <Reveal className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {DOSSIERS.map((d) => (
            <button
              key={d.id}
              onClick={() => setActive(d.id)}
              aria-pressed={active === d.id}
              className={cn(
                "font-mc shrink-0 rounded-2xl border px-4 py-3 text-left text-[0.78rem] transition",
                active === d.id ? "border-emerald-300/60 bg-emerald-300/15 text-white shadow-[0_0_30px_-8px_#34e07a]" : "border-white/10 bg-white/[0.04] text-emerald-100/65 hover:bg-white/10",
              )}
            >
              <div className="flex items-center gap-2">
                <PixelIcon name={active === d.id ? "eye" : "book"} size={16} />
                {d.title}
              </div>
              <div className="mt-1 text-[0.66rem] text-emerald-100/45">{d.theories.length} {ruPlural(d.theories.length, ["теория", "теории", "теорий"])}</div>
            </button>
          ))}
        </Reveal>

        <div ref={panelRef} key={dossier.id} className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[0.8fr_1.4fr]" style={{ animation: "popIn .5s cubic-bezier(.2,.9,.25,1.1) both" }}>
          {/* evidence board */}
          <div className="glass relative h-fit overflow-hidden rounded-[2rem] p-6 lg:sticky lg:top-24">
            <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-emerald-400/20 blur-3xl" />
            <div className="font-mc text-[0.66rem] tracking-widest text-emerald-300 uppercase">Дело №{DOSSIERS.indexOf(dossier) + 1}</div>
            <h3 className="font-mc mt-2 text-2xl leading-tight font-black text-white mc-shadow-sm">{dossier.title}</h3>
            <p className="mt-2 text-[0.95rem] text-emerald-100/70">{dossier.tagline}</p>
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-3.5">
              <div className="font-mc text-3xl font-black text-gradient-lime">{days}</div>
              <div className="text-xs leading-snug text-emerald-100/60">
                {ruPlural(days, ["день", "дня", "дней"])} без новой серии
                <br />
                (на 21 декабря 2026)
              </div>
            </div>
            <div className="mt-5">
              <div className="font-mc mb-2 text-xs text-white">Что известно</div>
              <ul className="space-y-2.5">
                {dossier.known.map((k, i) => (
                  <li key={i} className="flex gap-2.5 text-[0.84rem] leading-relaxed text-emerald-100/65">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[2px] bg-emerald-300" />
                    {k}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5 rounded-2xl border border-amber-200/20 bg-amber-200/[0.07] p-3.5 text-[0.82rem] leading-relaxed text-amber-100/80">
              <b className="font-mc text-[0.72rem] text-amber-200">Открытые вопросы: </b>
              {dossier.open}
            </div>
            <div className="mt-5 text-xs text-emerald-100/45">
              Ты отметил {mine} из {total} теорий — голоса хранятся только в твоём браузере.
            </div>
          </div>

          {/* theories */}
          <div className="space-y-4">
            {dossier.theories.map((t, i) => (
              <TheoryCard key={t.id} t={t} i={i} vote={votes[t.id]} onVote={(v) => vote(t.id, v)} spot={spot === t.id} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TheoryCard({ t, i, vote, onVote, spot }: { t: Theory; i: number; vote?: Vote; onVote: (v: Vote) => void; spot: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <article
      id={"th-" + t.id}
      className={cn("glass relative overflow-hidden rounded-[2rem] p-6 transition-all duration-500", spot && "ring-2 ring-yellow-300 shadow-[0_0_60px_-10px_#ffd24a]")}
      style={{ animation: `popIn .5s ${i * 80}ms cubic-bezier(.2,.9,.25,1.1) both` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mc flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-300 text-sm font-black text-emerald-950">{i + 1}</span>
          <h4 className="font-mc max-w-[18rem] text-[1.02rem] leading-snug font-bold text-white sm:max-w-none sm:text-lg">{t.title}</h4>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-emerald-100/55">
          безумие <Spice n={t.spice} />
        </div>
      </div>

      <p className="mt-4 text-[0.95rem] leading-relaxed text-emerald-50/85">{t.body}</p>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-[0.7rem] text-emerald-100/55">
          <span className="font-mc">Индекс Авесоверия</span>
          <span className="font-mc text-white">{t.plaus}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-[3px] border-2 border-black bg-[#142218]">
          <div
            className="h-full"
            style={{
              width: `${Math.max(4, t.plaus)}%`,
              background: `repeating-linear-gradient(90deg, ${t.plaus > 50 ? "#9fe83a" : t.plaus > 20 ? "#ffd24a" : "#ff6b7a"} 0 6px, rgba(0,0,0,.22) 6px 8px)`,
              boxShadow: "inset 0 2px 0 rgba(255,255,255,.35)",
              transition: "width 1s cubic-bezier(.2,.8,.2,1)",
            }}
          />
        </div>
      </div>

      <button onClick={() => setOpen(!open)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200" aria-expanded={open}>
        Улики ({t.clues.length}) <ChevronDown size={16} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="mt-3 space-y-2" style={{ animation: "popIn .3s both" }}>
          {t.clues.map((c, k) => (
            <li key={k} className="flex gap-2.5 rounded-xl bg-black/25 px-3 py-2.5 text-[0.85rem] leading-relaxed text-emerald-100/75">
              <span className="font-mc mt-0.5 text-xs text-yellow-300">#{k + 1}</span>
              {c}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
        {VOTES.map((v) => {
          const I = v.icon;
          const on = vote === v.id;
          return (
            <button
              key={v.id}
              onClick={() => onVote(v.id)}
              aria-pressed={on}
              className={cn(
                "font-mc inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.72rem] transition active:scale-95",
                on ? v.cls : "border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white",
              )}
            >
              <I size={14} /> {v.label}
            </button>
          );
        })}
      </div>
    </article>
  );
}
