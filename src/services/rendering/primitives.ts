import { BRAND } from "@/config/brand";

export const BASE_WIDTH = 1080;
export const BASE_HEIGHT = 1350;

export interface CanvasFonts {
  sans: string;
  serif: string;
  editorial: string;
  poster: string;
  heavy: string;
  tech: string;
  fun: string;
  mono: string;
}

export function getCanvasFonts(): CanvasFonts {
  if (typeof window === "undefined") {
    return {
      sans: "Inter, system-ui, sans-serif",
      serif: "Cinzel, Georgia, serif",
      editorial: "'Cormorant Garamond', Georgia, serif",
      poster: "Oswald, Impact, sans-serif",
      heavy: "Anton, Impact, sans-serif",
      tech: "'Chakra Petch', system-ui, sans-serif",
      fun: "'Bricolage Grotesque', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    };
  }
  const style = getComputedStyle(document.documentElement);
  const read = (varName: string, fallback: string) => {
    const val = style.getPropertyValue(varName).trim();
    return val ? `${val}, ${fallback}` : fallback;
  };
  return {
    sans: read("--font-inter", "Inter, system-ui, sans-serif"),
    serif: read("--font-cinzel", "Cinzel, Georgia, serif"),
    editorial: read("--font-cormorant", "Georgia, serif"),
    poster: read("--font-oswald", "Oswald, Impact, sans-serif"),
    heavy: read("--font-anton", "Anton, Impact, sans-serif"),
    tech: read("--font-chakra", "'Chakra Petch', system-ui, sans-serif"),
    fun: read("--font-bricolage", "system-ui, sans-serif"),
    mono: read("--font-jetbrains-mono", "ui-monospace, monospace"),
  };
}

export async function ensureFontsLoaded(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    await document.fonts.ready;
    const fonts = getCanvasFonts();
    await Promise.allSettled([
      document.fonts.load(`700 48px ${fonts.serif}`),
      document.fonts.load(`800 64px ${fonts.serif}`),
      document.fonts.load(`italic 600 32px ${fonts.editorial}`),
      document.fonts.load(`600 32px ${fonts.editorial}`),
      document.fonts.load(`700 64px ${fonts.poster}`),
      document.fonts.load(`400 72px ${fonts.heavy}`),
      document.fonts.load(`700 36px ${fonts.tech}`),
      document.fonts.load(`800 56px ${fonts.fun}`),
      document.fonts.load(`700 32px ${fonts.sans}`),
      document.fonts.load(`600 24px ${fonts.mono}`),
    ]);
  } catch {
    // Proceed with loaded/fallback fonts
  }
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function loadImageCached(
  src: string | null | undefined
): Promise<HTMLImageElement | null> {
  if (!src || typeof window === "undefined") return Promise.resolve(null);
  const cached = imageCache.get(src);
  if (cached) return cached;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

  // Only cache same-origin static assets indefinitely; keep user data URLs bounded
  if (!src.startsWith("data:") || imageCache.size < 16) {
    imageCache.set(src, promise);
  }
  return promise;
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0,
  alignY = 0.5
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) * alignY;
  }

  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

export function drawGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, "#FCE2A6");
  grad.addColorStop(0.35, "#F0A93B");
  grad.addColorStop(0.7, "#D98A1C");
  grad.addColorStop(1, "#F7C86A");
  return grad;
}

export function drawFittedSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  options: {
    fontFamily: string;
    weight?: string | number;
    maxSize: number;
    minSize: number;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    color?: string | CanvasGradient;
    letterSpacing?: number;
  }
): number {
  const clean = text.trim() || "—";
  let size = options.maxSize;
  const weight = options.weight ?? 700;

  ctx.save();
  ctx.textAlign = options.align ?? "left";
  ctx.textBaseline = options.baseline ?? "alphabetic";
  if (options.color) ctx.fillStyle = options.color;
  if ("letterSpacing" in ctx && options.letterSpacing !== undefined) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${options.letterSpacing}px`;
  }

  while (size > options.minSize) {
    ctx.font = `${weight} ${size}px ${options.fontFamily}`;
    if (ctx.measureText(clean).width <= maxWidth) break;
    size -= 2;
  }

  ctx.font = `${weight} ${size}px ${options.fontFamily}`;
  let output = clean;
  if (ctx.measureText(output).width > maxWidth) {
    while (output.length > 1 && ctx.measureText(`${output}…`).width > maxWidth) {
      output = output.slice(0, -1);
    }
    output = `${output}…`;
  }
  ctx.fillText(output, x, y);
  ctx.restore();
  return size;
}

export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const words = cleaned.split(" ");
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    let word = words[i];
    // Handle ultra-long single words without spaces
    if (ctx.measureText(word).width > maxWidth) {
      let chunk = "";
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > maxWidth - 10) {
          if (current) {
            lines.push(current);
            current = "";
          }
          lines.push(chunk);
          chunk = ch;
          if (lines.length >= maxLines) break;
        } else {
          chunk += ch;
        }
      }
      word = chunk;
    }

    if (lines.length >= maxLines) break;
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1 && i < words.length - 1) {
        // Combine rest and truncate on final line
        const rest = `${current} ${words.slice(i + 1).join(" ")}`;
        let clipped = rest;
        while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1);
        }
        lines.push(`${clipped.trim()}…`);
        return lines;
      }
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
  options: {
    font: string;
    color: string | CanvasGradient;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
  }
): number {
  ctx.save();
  ctx.font = options.font;
  ctx.fillStyle = options.color;
  ctx.textAlign = options.align ?? "left";
  ctx.textBaseline = options.baseline ?? "top";
  const lines = wrapTextLines(ctx, text, maxWidth, maxLines);
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  ctx.restore();
  return lines.length * lineHeight;
}

export function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  len: number,
  color: string | CanvasGradient,
  lineWidth = 3
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "square";

  const corners = [
    [x, y + len, x, y, x + len, y],
    [x + w - len, y, x + w, y, x + w, y + len],
    [x + w, y + h - len, x + w, y + h, x + w - len, y + h],
    [x + len, y + h, x, y + h, x, y + h - len],
  ];

  for (const [x1, y1, x2, y2, x3, y3] of corners) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFilmSprockets(
  ctx: CanvasRenderingContext2D,
  x: number,
  yStart: number,
  yEnd: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let y = yStart; y < yEnd; y += 34) {
    roundRectPath(ctx, x, y, 12, 20, 3);
    ctx.fill();
  }
  ctx.restore();
}

export function drawDecorativeDiamonds(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  count: number,
  gap: number,
  size: number,
  color: string,
  highlightColor?: string
) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const cx = x + i * gap;
    ctx.fillStyle =
      highlightColor && i % 4 === 0 ? highlightColor : color;
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    const s = i % 3 === 0 ? size : size * 0.65;
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.restore();
  }
  ctx.restore();
}

export function drawHalftoneDots(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cols: number,
  rows: number,
  spacing: number,
  color: string,
  maxRadius = 6
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dist = (r + c) / Math.max(1, rows + cols - 2);
      const rad = maxRadius * (1 - dist * 0.72);
      ctx.beginPath();
      ctx.arc(x + c * spacing, y + r * spacing, Math.max(1.5, rad), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number,
  fill: string,
  stroke?: string,
  lineWidth = 4
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRubberStamp(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  angleDeg: number,
  color: string,
  fonts: CanvasFonts,
  size = 24
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.font = `800 ${size}px ${fonts.poster}`;
  const metrics = ctx.measureText(text);
  const padX = 22;
  const padY = 12;
  const w = metrics.width + padX * 2;
  const h = size + padY * 2;

  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 8);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  roundRectPath(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 5);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

export function drawCineStampEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  primaryColor: string,
  bgColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  roundRectPath(ctx, 0, 0, size, size, size * 0.25);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = Math.max(2, size * 0.055);
  ctx.stroke();

  // Inner 4-point star
  const cx = size / 2;
  const cy = size / 2;
  const rOut = size * 0.3;
  const rIn = size * 0.1;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = primaryColor;
  ctx.fill();
  ctx.restore();
}

export function drawFallbackMonogram(
  ctx: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  mode: "cinematic" | "fun",
  fonts: CanvasFonts
) {
  const initials = (name || "CS")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "CS";

  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  if (mode === "cinematic") {
    const grad = ctx.createRadialGradient(
      x + w * 0.35,
      y + h * 0.3,
      20,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.75
    );
    grad.addColorStop(0, "#252936");
    grad.addColorStop(1, "#101218");
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle concentric rings
    ctx.strokeStyle = "rgba(240, 169, 59, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = `700 ${Math.round(Math.min(w, h) * 0.32)}px ${fonts.serif}`;
    ctx.fillStyle = drawGoldGradient(ctx, x, y, x + w, y + h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, x + w / 2, y + h / 2 + 4);
  } else {
    ctx.fillStyle = "#FFCB45";
    ctx.fill();
    ctx.strokeStyle = "#14141F";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.font = `800 ${Math.round(Math.min(w, h) * 0.34)}px ${fonts.fun}`;
    ctx.fillStyle = "#14141F";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, x + w / 2, y + h / 2 + 4);
  }
  ctx.restore();
}

export function drawWatermark(
  ctx: CanvasRenderingContext2D,
  mode: "cinematic" | "fun",
  fonts: CanvasFonts
) {
  ctx.save();
  const text = `${BRAND.watermarkText.toUpperCase()}  ·  FREE EDITION`;
  ctx.font = `600 18px ${fonts.mono}`;
  const tw = ctx.measureText(text).width;
  const pillW = tw + 46;
  const pillH = 38;
  const px = (BASE_WIDTH - pillW) / 2;
  const py = BASE_HEIGHT - 60;

  roundRectPath(ctx, px, py, pillW, pillH, 19);
  if (mode === "cinematic") {
    ctx.fillStyle = "rgba(11, 12, 16, 0.82)";
    ctx.fill();
    ctx.strokeStyle = "rgba(240, 169, 59, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "rgba(244, 245, 247, 0.82)";
  } else {
    ctx.fillStyle = "rgba(20, 20, 31, 0.92)";
    ctx.fill();
    ctx.fillStyle = "#FFFDF5";
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, BASE_WIDTH / 2, py + pillH / 2 + 1);
  ctx.restore();
}

export function drawPopCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill: string,
  shadowOffset = 8,
  shadowColor = "#14141F",
  borderColor = "#14141F",
  borderWidth = 4.5
) {
  ctx.save();
  roundRectPath(ctx, x + shadowOffset, y + shadowOffset, w, h, radius);
  ctx.fillStyle = shadowColor;
  ctx.fill();

  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = borderWidth;
  ctx.stroke();
  ctx.restore();
}
