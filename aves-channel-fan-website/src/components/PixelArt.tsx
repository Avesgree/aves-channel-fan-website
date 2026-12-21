import { memo, useMemo } from "react";

interface Art {
  rows: string[];
  pal: Record<string, string>;
}

const HEART_ROWS = [
  ".RRR.RRR.",
  "RHHRRRRRR",
  "RHRRRRRRR",
  "RRRRRRRRr",
  ".RRRRRRr.",
  "..RRRRr..",
  "...RRr...",
  "....r....",
];

const GEM_ROWS = ["...ee...", "..eHHe..", ".eHHGGe.", "eHHGGGGe", "eHGGGGGe", ".eGGGGe.", "..eGGe..", "...ee..."];

export const ART = {
  grass: {
    rows: ["HGHGGHGH", "GgGGgGGg", "gGggGggG", "dDdeDdDd", "DdDDdDeD", "deDdDdDd", "dDdDeDdD", "DdeDdDDd"],
    pal: { H: "#86e05a", G: "#5cbf3a", g: "#3f9a2a", d: "#8a5a2e", D: "#6b4423", e: "#a8743c" },
  },
  chest: {
    rows: [".KKKKKK.", "KBBBBBBK", "KBbBBbBK", "KKKLLKKK", "KBBLLBBK", "KBbBBbBK", "KBBBBBBK", ".KKKKKK."],
    pal: { K: "#2b1a0c", B: "#b87a38", b: "#8e5a26", L: "#e6e6e6" },
  },
  book: {
    rows: [".KKKKKK.", "KGGGGGGK", "KGgYYgGK", "KGYYYYGK", "KGgYYgGK", "KGGGGGGK", "KWWWWWWK", ".KKKKKK."],
    pal: { K: "#0b2e13", G: "#2fae4e", g: "#1f7d37", Y: "#ffd84a", W: "#f5efd0" },
  },
  eye: {
    rows: ["..GGGG..", ".GggggG.", "GgEEEEgG", "GgEKKEgG", "GgEKKEgG", "GgEEEEgG", ".GggggG.", "..GGGG.."],
    pal: { G: "#0e4a31", g: "#1fa86a", E: "#aaf7c9", K: "#06281a" },
  },
  disc: {
    rows: ["..KKKK..", ".KkKKKK.", "KkKGGKKK", "KKGWWGKK", "KKGWWGKK", "KKKGGKKK", ".KKKKKK.", "..KKKK.."],
    pal: { K: "#16201a", k: "#3b4a40", G: "#2fe27a", W: "#ffffff" },
  },
  clock: {
    rows: ["..YYYY..", ".YWWKWY.", "YWWWKWWY", "YWWWKWWY", "YWWWKKWY", "YWWWWWWY", ".YWWWWY.", "..YYYY.."],
    pal: { Y: "#e0a92e", W: "#f3ecd0", K: "#3a2a10" },
  },
  creeper: {
    rows: ["GGgGGGgG", "GGGGgGGG", "GKKGGKKG", "gKKGGKKG", "GGGKKGGg", "GGKKKKGG", "GgKKKKGG", "GGKGGKGG"],
    pal: { G: "#5fcf4a", g: "#46b23a", K: "#0b2a0e" },
  },
  heart: {
    rows: HEART_ROWS,
    pal: { R: "#e5283a", H: "#ff8a96", r: "#a3141f" },
  },
  heartEmpty: {
    rows: HEART_ROWS,
    pal: { R: "#2b1519", H: "#3b1d22", r: "#1a0b0e" },
  },
  emerald: {
    rows: GEM_ROWS,
    pal: { e: "#0a6b2e", H: "#c4ffd8", G: "#23d160" },
  },
  diamond: {
    rows: GEM_ROWS,
    pal: { e: "#0b6f7a", H: "#d4fffb", G: "#3fe0e0" },
  },
  trophy: {
    rows: ["YYYYYYYY", "YWYYYYYY", ".YWYYYY.", "..YYYY..", "...YY...", "...YY...", "..KKKK..", ".KKKKKK."],
    pal: { Y: "#ffd24a", W: "#fff3b0", K: "#6b4a12" },
  },
} satisfies Record<string, Art>;

export type ArtName = keyof typeof ART;

function buildRects(art: Art) {
  const rects: { x: number; y: number; w: number; c: string }[] = [];
  art.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || !art.pal[ch]) {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      rects.push({ x, y, w, c: art.pal[ch] });
      x += w;
    }
  });
  return rects;
}

interface PixelIconProps {
  name: ArtName;
  size?: number;
  className?: string;
  title?: string;
}

export const PixelIcon = memo(function PixelIcon({ name, size = 32, className, title }: PixelIconProps) {
  const art = ART[name] as Art;
  const rects = useMemo(() => buildRects(art), [art]);
  const w = art.rows[0].length;
  const h = art.rows.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={(size * h) / w}
      shapeRendering="crispEdges"
      className={className}
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1.02} fill={r.c} transform={`translate(0 ${0})`} />
      ))}
    </svg>
  );
});

/** Minecraft-style hearts row, n of total filled */
export function Hearts({ filled, total = 10, size = 16 }: { filled: number; total?: number; size?: number }) {
  return (
    <div className="flex gap-[2px]" aria-label={`${filled} из ${total} сердец`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < filled ? "anim-heart" : ""} style={{ animationDelay: `${i * 90}ms` }}>
          <PixelIcon name={i < filled ? "heart" : "heartEmpty"} size={size} />
        </span>
      ))}
    </div>
  );
}

/** Deterministic Minecraft-like head from a seed */
export function PixelHead({ seed, size = 72 }: { seed: number; size?: number }) {
  const cells = useMemo(() => {
    let s = seed * 9301 + 49297;
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    const skins = ["#f2c29b", "#e0a981", "#c68863", "#f6d3b4", "#9c6a4a"];
    const hairs = ["#3b2a1a", "#1d1d1d", "#d9a441", "#7a3b1d", "#2fae4e", "#4a6cf0", "#e0e0e0", "#c1272d"];
    const eyes = ["#2a5bd7", "#1f7a3a", "#3b2a1a", "#6b3fa0"];
    const skin = skins[Math.floor(rnd() * skins.length)];
    const hair = hairs[Math.floor(rnd() * hairs.length)];
    const eye = eyes[Math.floor(rnd() * eyes.length)];
    const out: string[] = [];
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        let c = skin;
        if (y < 2) c = rnd() > 0.12 ? hair : skin;
        else if (y === 2 && (x < 1 || x > 6 || rnd() > 0.7)) c = hair;
        else if (y === 3 && (x === 1 || x === 2 || x === 5 || x === 6)) c = x === 2 || x === 5 ? eye : "#ffffff";
        else if (y === 5 && x > 2 && x < 5) c = "#a8554f";
        else if (y >= 2 && (x === 0 || x === 7) && y < 4) c = hair;
        else if (rnd() > 0.93) c = "rgba(0,0,0,0.08)";
        out.push(c);
      }
    }
    return out;
  }, [seed]);
  return (
    <svg viewBox="0 0 8 8" width={size} height={size} shapeRendering="crispEdges" className="rounded-md" aria-hidden>
      {cells.map((c, i) => (
        <rect key={i} x={i % 8} y={Math.floor(i / 8)} width={1.02} height={1.02} fill={c} />
      ))}
    </svg>
  );
}
