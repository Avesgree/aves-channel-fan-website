import { useEffect, useState } from "react";
import { ExternalLink, Eye, ThumbsUp, Calendar, Clock, Play, X } from "lucide-react";
import { fmtDate, fmtDur, fmtNum, thumb, watchUrl, type Video } from "../data/videos";
import { RUBRIC_BY_ID, SERIES } from "../data/meta";
import { useActions } from "../ctx";
import { RubricIcon } from "./ui";
import { cn } from "../utils/cn";

export function VideoModal({ video, onClose }: { video: Video; onClose: () => void }) {
  const { filterRubric, openSeries } = useActions();
  const [play, setPlay] = useState(false);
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

  const rubric = RUBRIC_BY_ID[video.cat];
  const series = SERIES.find((s) => s.ids.includes(video.series));
  const vertical = video.type === "short";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-md sm:items-center sm:p-6"
      style={{ animation: "fadeIn .25s ease both" }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <div
        className={cn("glass-strong relative my-auto w-full overflow-hidden rounded-[2rem]", vertical ? "max-w-md" : "max-w-4xl")}
        style={{ animation: "sheetIn .45s cubic-bezier(.2,.9,.25,1.1) both" }}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 rounded-full bg-black/55 p-2 text-white backdrop-blur transition hover:bg-black/80"
          aria-label="Закрыть"
        >
          <X size={18} />
        </button>
        <div className={cn("relative w-full bg-black", vertical ? "mx-auto aspect-[9/14] max-h-[68vh]" : "aspect-video")}>
          {play ? (
            <iframe
              title={video.title}
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1${
                location.protocol.startsWith("http") ? `&origin=${encodeURIComponent(location.origin)}` : ""
              }`}
              className="h-full w-full"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button onClick={() => setPlay(true)} className="group absolute inset-0 flex items-center justify-center overflow-hidden" aria-label="Смотреть видео здесь">
              <img src={thumb(video.id)} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover opacity-60 blur-[2px] transition duration-500 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />
              <span className="relative flex flex-col items-center gap-3">
                <span className="rounded-full bg-emerald-300 p-5 text-emerald-950 shadow-[0_0_60px_-4px_#34e07a] transition group-hover:scale-110">
                  <Play size={30} fill="currentColor" />
                </span>
                <span className="font-mc rounded-full bg-black/55 px-3.5 py-1.5 text-[0.72rem] text-white backdrop-blur">Смотреть здесь</span>
              </span>
            </button>
          )}
        </div>
        <div className="p-5 sm:p-7">
          <h3 className="font-mc text-[1.05rem] leading-snug font-bold text-white sm:text-xl">{video.title}</h3>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-emerald-100/70">
            <span className="inline-flex items-center gap-1.5">
              <Eye size={15} /> {fmtNum(video.views)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ThumbsUp size={15} /> {fmtNum(video.likes)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={15} /> {fmtDate(video.date)}
            </span>
            {video.dur > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Clock size={15} /> {fmtDur(video.dur)}
              </span>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              className="chip"
              onClick={() => {
                onClose();
                filterRubric(video.cat);
              }}
            >
              <RubricIcon k={rubric.icon} size={14} /> {rubric.name}
            </button>
            {series && (
              <button
                className="chip"
                onClick={() => {
                  onClose();
                  openSeries(series.id);
                }}
              >
                Сериал: {series.title}
              </button>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={watchUrl(video.id)} target="_blank" rel="noreferrer" className="btn btn-primary">
              Открыть на YouTube <ExternalLink size={14} />
            </a>
            <button onClick={onClose} className="btn btn-ghost">
              Закрыть
            </button>
          </div>
          <p className="mt-3 text-xs text-emerald-100/40">Встроенный плеер — от YouTube. Если он показывает ошибку или автор отключил встраивание — откройте видео кнопкой выше.</p>
        </div>
      </div>
    </div>
  );
}
