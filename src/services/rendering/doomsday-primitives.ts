import { BRAND } from "@/config/brand";
import { BASE_HEIGHT, BASE_WIDTH, type CanvasFonts, drawCoverImage } from "./primitives";

/**
 * Official THE DOOMSDAY ARCHIVE emerald-gothic color system.
 * Strictly obsidian black, forest green, emerald green, ethereal green,
 * gunmetal, ancient gold, and metallic silver.
 * Red is strictly reserved for an optional tiny incidental warning LED dot (≤5px).
 */
export const EMERALD = {
  obsidian: "#080B09",
  obsidianSoft: "#0C120F",
  forest: "#123D2B",
  forestDeep: "#0B2419",
  emerald: "#176B46",
  emeraldGlow: "#238F5F",
  ethereal: "#A2B98A",
  etherealBright: "#C5D8B1",
  gunmetal: "#303B35",
  gunmetalDark: "#1B231F",
  gold: "#B59A62",
  goldBright: "#D8BE82",
  goldDeep: "#7E693D",
  silver: "#D0D0C5",
  silverBright: "#ECECE4",
  silverDim: "#8B938C",
  parchment: "#DDD7C3",
  parchmentDark: "#BEB79E",
  ink: "#0E1612",
  inkMuted: "#3E4A42",
  // Tiny incidental warning LED ONLY (never a dominant color or fill!)
  warnDot: "#A63434",
} as const;

export function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function chamferRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: number | [number, number, number, number]
) {
  const [tl, tr, br, bl] = Array.isArray(c) ? c : [c, c, c, c];
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.lineTo(x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.lineTo(x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.lineTo(x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.closePath();
}

/**
 * Authentic pointed Gothic lancet arch path.
 * `archH` controls how far down from `y` the springline begins.
 */
export function gothicArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  archH?: number
) {
  const springY = y + (archH ?? Math.min(h * 0.42, w * 0.56));
  const cx = x + w / 2;
  ctx.beginPath();
  ctx.moveTo(cx, y);
  ctx.bezierCurveTo(
    cx + w * 0.3,
    y + (springY - y) * 0.22,
    x + w,
    springY - (springY - y) * 0.34,
    x + w,
    springY
  );
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, springY);
  ctx.bezierCurveTo(
    x,
    springY - (springY - y) * 0.34,
    cx - w * 0.3,
    y + (springY - y) * 0.22,
    cx,
    y
  );
  ctx.closePath();
}

/**
 * Double-pointed / sovereign shield badge path (pointed gothic arch top, subtly tapered bottom).
 */
export function gothicShieldPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const cx = x + w / 2;
  const topSpring = y + 115;
  const botStart = y + h - 58;
  ctx.beginPath();
  ctx.moveTo(cx, y);
  ctx.bezierCurveTo(cx + w * 0.34, y + 12, x + w, topSpring - 42, x + w, topSpring);
  ctx.lineTo(x + w, botStart);
  ctx.lineTo(x + w - 42, y + h - 18);
  ctx.lineTo(cx, y + h);
  ctx.lineTo(x + 42, y + h - 18);
  ctx.lineTo(x, botStart);
  ctx.lineTo(x, topSpring);
  ctx.bezierCurveTo(x, topSpring - 42, cx - w * 0.34, y + 12, cx, y);
  ctx.closePath();
}

export function drawSilverGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#F3F3EC");
  g.addColorStop(0.32, "#D0D0C5");
  g.addColorStop(0.58, "#8F968F");
  g.addColorStop(0.84, "#DFDFD5");
  g.addColorStop(1, "#A8B0A7");
  return g;
}

export function drawAncientGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#E7D29D");
  g.addColorStop(0.32, "#B59A62");
  g.addColorStop(0.62, "#877041");
  g.addColorStop(0.88, "#D4BA7E");
  g.addColorStop(1, "#9E8550");
  return g;
}

export function drawEmeraldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#0C291D");
  g.addColorStop(0.38, "#176B46");
  g.addColorStop(0.72, "#1E7F54");
  g.addColorStop(1, "#0E3323");
  return g;
}

export function drawEmeraldGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#176B46");
  g.addColorStop(0.5, "#A2B98A");
  g.addColorStop(1, "#D8BE82");
  return g;
}

export function drawPatinaPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  chamfer: number | [number, number, number, number],
  metalImg: HTMLImageElement | null,
  opts?: {
    tint?: string;
    borderColor?: string | CanvasGradient;
    borderWidth?: number;
    alpha?: number;
  }
) {
  ctx.save();
  chamferRectPath(ctx, x, y, w, h, chamfer);
  const a = opts?.alpha ?? 0.92;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, `rgba(22, 34, 28, ${a})`);
  g.addColorStop(0.5, `rgba(11, 18, 14, ${a})`);
  g.addColorStop(1, `rgba(20, 29, 23, ${a})`);
  ctx.fillStyle = g;
  ctx.fill();

  if (metalImg) {
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.24;
    drawCoverImage(ctx, metalImg, x, y, w, h);
    if (opts?.tint) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = opts.tint;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  } else if (opts?.tint) {
    ctx.fillStyle = opts.tint;
    ctx.fill();
  }

  // Subtle top bevel sheen
  ctx.save();
  ctx.clip();
  const shine = ctx.createLinearGradient(x, y, x, y + 64);
  shine.addColorStop(0, "rgba(208, 208, 197, 0.08)");
  shine.addColorStop(1, "rgba(208, 208, 197, 0)");
  ctx.fillStyle = shine;
  ctx.fillRect(x, y, w, 64);
  ctx.restore();

  if (opts?.borderColor) {
    ctx.strokeStyle = opts.borderColor;
    ctx.lineWidth = opts.borderWidth ?? 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFiligreeCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  corner: "tl" | "tr" | "br" | "bl",
  color: string | CanvasGradient,
  lw = 2.2
) {
  const sx = corner === "tl" || corner === "bl" ? 1 : -1;
  const sy = corner === "tl" || corner === "tr" ? 1 : -1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "square";

  // Outer stepped L bracket
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, size * 0.28);
  ctx.lineTo(size * 0.28, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  // Inner fine echo line
  ctx.lineWidth = Math.max(1, lw * 0.55);
  ctx.beginPath();
  ctx.moveTo(size * 0.22, size * 0.72);
  ctx.lineTo(size * 0.22, size * 0.36);
  ctx.lineTo(size * 0.36, size * 0.22);
  ctx.lineTo(size * 0.72, size * 0.22);
  ctx.stroke();

  // Tiny corner diamond rivet
  const d = size * 0.1;
  ctx.beginPath();
  ctx.moveTo(size * 0.14, size * 0.04);
  ctx.lineTo(size * 0.14 + d, size * 0.14);
  ctx.lineTo(size * 0.14, size * 0.14 + d);
  ctx.lineTo(size * 0.04, size * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAllFiligreeCorners(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  size: number,
  color: string | CanvasGradient,
  lw = 2.2
) {
  drawFiligreeCorner(ctx, x, y, size, "tl", color, lw);
  drawFiligreeCorner(ctx, x + w, y, size, "tr", color, lw);
  drawFiligreeCorner(ctx, x + w, y + h, size, "br", color, lw);
  drawFiligreeCorner(ctx, x, y + h, size, "bl", color, lw);
}

/**
 * Ornate horizontal sword-filigree divider tapering to fine points
 * with a faceted emerald & gold diamond centerpiece.
 */
export function drawSovereignDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfW: number,
  goldColor: string = EMERALD.gold,
  gemColor: string = EMERALD.emeraldGlow
) {
  ctx.save();
  const g = ctx.createLinearGradient(cx - halfW, y, cx + halfW, y);
  g.addColorStop(0, "rgba(181,154,98,0)");
  g.addColorStop(0.22, goldColor);
  g.addColorStop(0.5, "#E8D3A0");
  g.addColorStop(0.78, goldColor);
  g.addColorStop(1, "rgba(181,154,98,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - halfW, y - 1, halfW * 2, 2);

  // Subtle double flanking dots
  ctx.fillStyle = goldColor;
  for (const dx of [-34, 34]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, y - 4);
    ctx.lineTo(cx + dx + 5, y);
    ctx.lineTo(cx + dx, y + 4);
    ctx.lineTo(cx + dx - 5, y);
    ctx.closePath();
    ctx.fill();
  }

  // Center diamond gem
  ctx.beginPath();
  ctx.moveTo(cx, y - 11);
  ctx.lineTo(cx + 15, y);
  ctx.lineTo(cx, y + 11);
  ctx.lineTo(cx - 15, y);
  ctx.closePath();
  ctx.fillStyle = gemColor;
  ctx.fill();
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Inner bright sparkle facet
  ctx.beginPath();
  ctx.moveTo(cx, y - 5);
  ctx.lineTo(cx + 6, y);
  ctx.lineTo(cx, y + 5);
  ctx.lineTo(cx - 6, y);
  ctx.closePath();
  ctx.fillStyle = EMERALD.etherealBright;
  ctx.fill();
  ctx.restore();
}

export function drawQuatrefoil(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  strokeColor: string,
  fillColor?: string,
  lw = 1.6
) {
  ctx.save();
  ctx.translate(cx, cy);
  const d = r * 0.48;
  const lr = r * 0.56;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.moveTo(Math.cos(a) * d + lr, Math.sin(a) * d);
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, lr, 0, Math.PI * 2);
  }
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a single original, angular, geometric arcane rune glyph centered at (0,0)
 * inside a bounding box of [-s/2, s/2] × [-h/2, h/2].
 * Purely invented vector geometry — never missing-glyph Unicode boxes, never copied IP.
 */
function strokeOriginalRune(
  ctx: CanvasRenderingContext2D,
  variant: number,
  w: number,
  h: number
) {
  const hw = w * 0.42;
  const hh = h * 0.46;
  const v = Math.abs(variant) % 12;
  ctx.beginPath();
  switch (v) {
    case 0: // Spire spear
      ctx.moveTo(0, -hh); ctx.lineTo(0, hh);
      ctx.moveTo(-hw, -hh * 0.25); ctx.lineTo(0, -hh); ctx.lineTo(hw, -hh * 0.25);
      ctx.moveTo(-hw * 0.65, hh * 0.35); ctx.lineTo(hw * 0.65, hh * 0.35);
      break;
    case 1: // Hourglass diamond
      ctx.moveTo(-hw, -hh); ctx.lineTo(hw, -hh); ctx.lineTo(-hw, hh); ctx.lineTo(hw, hh); ctx.closePath();
      break;
    case 2: // Twin chevron & stave
      ctx.moveTo(0, -hh); ctx.lineTo(0, hh);
      ctx.moveTo(-hw, -hh * 0.15); ctx.lineTo(0, hh * 0.35); ctx.lineTo(hw, -hh * 0.15);
      ctx.moveTo(-hw * 0.8, -hh * 0.65); ctx.lineTo(hw * 0.8, -hh * 0.65);
      break;
    case 3: // Gothic lozenge
      ctx.moveTo(0, -hh); ctx.lineTo(hw, 0); ctx.lineTo(0, hh); ctx.lineTo(-hw, 0); ctx.closePath();
      ctx.moveTo(0, -hh); ctx.lineTo(0, hh);
      break;
    case 4: // Bifurcated staff
      ctx.moveTo(-hw * 0.4, -hh); ctx.lineTo(-hw * 0.4, hh);
      ctx.moveTo(-hw * 0.4, -hh * 0.3); ctx.lineTo(hw, -hh * 0.85);
      ctx.moveTo(-hw * 0.4, hh * 0.1); ctx.lineTo(hw, hh * 0.55);
      break;
    case 5: // Crowned pillar
      ctx.moveTo(-hw, -hh * 0.7); ctx.lineTo(0, -hh); ctx.lineTo(hw, -hh * 0.7);
      ctx.moveTo(-hw * 0.6, -hh * 0.7); ctx.lineTo(-hw * 0.6, hh);
      ctx.moveTo(hw * 0.6, -hh * 0.7); ctx.lineTo(hw * 0.6, hh);
      ctx.moveTo(-hw * 0.6, 0); ctx.lineTo(hw * 0.6, 0);
      break;
    case 6: // Slanted astrolabe
      ctx.moveTo(-hw, -hh); ctx.lineTo(hw, hh);
      ctx.moveTo(hw, -hh * 0.6); ctx.lineTo(-hw, hh * 0.6);
      ctx.moveTo(0, -hh); ctx.lineTo(0, hh);
      break;
    case 7: // Hex hook
      ctx.moveTo(-hw, hh); ctx.lineTo(-hw, -hh * 0.4); ctx.lineTo(0, -hh); ctx.lineTo(hw, -hh * 0.4); ctx.lineTo(hw, hh);
      ctx.moveTo(0, -hh * 0.3); ctx.lineTo(0, hh * 0.6);
      break;
    case 8: // Inverse prism
      ctx.moveTo(-hw, -hh * 0.6); ctx.lineTo(hw, -hh * 0.6); ctx.lineTo(0, hh); ctx.closePath();
      ctx.moveTo(0, -hh); ctx.lineTo(0, hh * 0.2);
      break;
    case 9: // Bound sigil
      ctx.moveTo(-hw, -hh); ctx.lineTo(hw, -hh * 0.2); ctx.lineTo(-hw, hh * 0.4); ctx.lineTo(hw, hh);
      ctx.moveTo(0, -hh); ctx.lineTo(0, hh);
      break;
    case 10: // Chalice glyph
      ctx.moveTo(-hw, -hh); ctx.lineTo(0, 0); ctx.lineTo(hw, -hh);
      ctx.moveTo(0, 0); ctx.lineTo(0, hh);
      ctx.moveTo(-hw * 0.7, hh); ctx.lineTo(hw * 0.7, hh);
      break;
    default: // Split diamond gate
      ctx.moveTo(-hw, -hh * 0.3); ctx.lineTo(0, -hh); ctx.lineTo(hw, -hh * 0.3);
      ctx.moveTo(-hw, hh * 0.3); ctx.lineTo(0, hh); ctx.lineTo(hw, hh * 0.3);
      ctx.moveTo(-hw * 0.6, 0); ctx.lineTo(hw * 0.6, 0);
      break;
  }
  ctx.stroke();
}

export function drawArcaneRunicRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  count = 24,
  runeSize = 14,
  seed = 7
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.1, runeSize * 0.095);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -radius);
    strokeOriginalRune(ctx, i + seed, runeSize * 0.72, runeSize);
    ctx.restore();
  }
  ctx.restore();
}

export function drawRuneStrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  vertical: boolean,
  color: string,
  count = 14,
  runeSize = 15,
  seed = 19
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, runeSize * 0.1);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const step = length / Math.max(1, count - 1);
  for (let i = 0; i < count; i++) {
    ctx.save();
    if (vertical) ctx.translate(x, y + i * step);
    else ctx.translate(x + i * step, y);
    strokeOriginalRune(ctx, i * 3 + seed, runeSize * 0.72, runeSize);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Intricate procedural Gothic cathedral rose window radial tracery.
 */
export function drawRoseWindowTracery(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  goldColor: string,
  emeraldColor: string,
  petals = 12
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer carved concentric stone/gold moldings
  for (const [r, col, lw] of [
    [outerR, goldColor, 3],
    [outerR - 10, emeraldColor, 1.5],
    [outerR - 36, goldColor, 2],
    [innerR + 28, goldColor, 1.8],
    [innerR + 12, emeraldColor, 1.4],
  ] as Array<[number, string, number]>) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radial pointed lancet petals
  const midR = (outerR - 36 + innerR + 28) / 2;
  const span = (Math.PI * 2) / petals;
  for (let i = 0; i < petals; i++) {
    const a = i * span;
    ctx.save();
    ctx.rotate(a);

    // Subtle glowing stained-glass sector fill
    ctx.beginPath();
    ctx.moveTo(0, -(innerR + 28));
    ctx.quadraticCurveTo(
      Math.tan(span * 0.42) * midR,
      -midR,
      0,
      -(outerR - 42)
    );
    ctx.quadraticCurveTo(
      -Math.tan(span * 0.42) * midR,
      -midR,
      0,
      -(innerR + 28)
    );
    ctx.closePath();
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(23, 107, 70, 0.24)" : "rgba(181, 154, 98, 0.14)";
    ctx.fill();
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Small oculus trefoil circle inside each petal tip
    ctx.beginPath();
    ctx.arc(0, -(outerR - 23), 8.5, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? "rgba(162, 185, 138, 0.35)" : "rgba(181, 154, 98, 0.3)";
    ctx.fill();
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Radial mullion spoke
    ctx.rotate(span / 2);
    ctx.strokeStyle = emeraldColor;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -(innerR + 12));
    ctx.lineTo(0, -(outerR - 36));
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawOctagramWard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  lw = 1.5
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  const side = r * Math.SQRT2;
  ctx.strokeRect(-side / 2, -side / 2, side, side);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-side / 2, -side / 2, side, side);
  ctx.restore();
}

export function drawPhotoCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  corner: "tl" | "tr" | "br" | "bl",
  color: string = EMERALD.gold
) {
  const sx = corner === "tl" || corner === "bl" ? 1 : -1;
  const sy = corner === "tl" || corner === "tr" ? 1 : -1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.beginPath();
  ctx.moveTo(-3, -3);
  ctx.lineTo(size, -3);
  ctx.lineTo(-3, size);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "rgba(8,11,9,0.55)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function drawHexRivet(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r = 9,
  color: string = EMERALD.gold
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = EMERALD.gunmetalDark;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/**
 * Realistic embossed ancient-gold or emerald-bronze sovereign wax/brass seal
 * with organic scalloped rim, original gothic compass relief, and optional ribbon tails.
 */
export function drawWaxSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  variant: "gold" | "emerald" | "silver",
  fonts: CanvasFonts,
  angleDeg = -12,
  topText = "DOOMSDAY ARCHIVE",
  bottomText = "SEAL OF THE REALM",
  ribbons = false
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Optional fluttering dark-emerald silk ribbon tails behind seal
  if (ribbons) {
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(dir * 0.24);
      ctx.beginPath();
      ctx.moveTo(-16, radius * 0.5);
      ctx.lineTo(16, radius * 0.5);
      ctx.lineTo(22, radius * 1.95);
      ctx.lineTo(0, radius * 1.65);
      ctx.lineTo(-22, radius * 1.95);
      ctx.closePath();
      ctx.fillStyle = variant === "emerald" ? EMERALD.goldDeep : EMERALD.forest;
      ctx.fill();
      ctx.strokeStyle = EMERALD.gold;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.rotate((angleDeg * Math.PI) / 180);

  const pal =
    variant === "gold"
      ? { base: "#9C834E", light: "#DFC88E", dark: "#584826", ink: "#241C0C" }
      : variant === "emerald"
        ? { base: "#145A3B", light: "#2E9266", dark: "#09271A", ink: "#D8BE82" }
        : { base: "#8D948D", light: "#DFDFD6", dark: "#464D47", ink: "#121814" };

  // Scalloped organic wax rim
  const lobes = 18;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  for (let i = 0; i <= lobes * 4; i++) {
    const a = (i * Math.PI * 2) / (lobes * 4);
    const wave = 1 + Math.sin(a * lobes) * 0.045;
    const rx = Math.cos(a) * radius * wave;
    const ry = Math.sin(a) * radius * wave;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  const rg = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.1, 0, 0, radius * 1.1);
  rg.addColorStop(0, pal.light);
  rg.addColorStop(0.55, pal.base);
  rg.addColorStop(1, pal.dark);
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.restore();

  // Recessed stamped inner rings
  ctx.strokeStyle = pal.dark;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.84, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = pal.light;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.8, 0, Math.PI * 2); ctx.stroke();

  ctx.strokeStyle = pal.dark;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.56, 0, Math.PI * 2); ctx.stroke();

  // Original 8-point sovereign gothic compass rose
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 4 === 0 ? radius * 0.42 : i % 2 === 0 ? radius * 0.24 : radius * 0.11;
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();

  // Curved arc inscription
  const arcText = (str: string, r: number, step: number, flip: boolean) => {
    const fs = Math.max(7, Math.round(radius * 0.14));
    ctx.font = `700 ${fs}px ${fonts.serif}`;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const total = (str.length - 1) * step;
    for (let i = 0; i < str.length; i++) {
      const a = -total / 2 + i * step;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, flip ? r : -r);
      ctx.fillText(str[i], 0, 0);
      ctx.restore();
    }
  };
  arcText(topText, radius * 0.7, 0.155, false);
  arcText(bottomText, radius * 0.7, -0.15, true);

  ctx.restore();
}

export function drawGothicStamp(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  angleDeg: number,
  color: string,
  fonts: CanvasFonts,
  fontSize = 22,
  bgTint?: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.font = `700 ${fontSize}px ${fonts.serif}`;
  const tw = ctx.measureText(text).width;
  const padX = Math.round(fontSize * 0.9);
  const padY = Math.round(fontSize * 0.45);
  const w = tw + padX * 2;
  const h = fontSize + padY * 2;

  chamferRectPath(ctx, -w / 2, -h / 2, w, h, 8);
  if (bgTint) {
    ctx.fillStyle = bgTint;
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();

  chamferRectPath(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 5);
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

export function drawParchmentSheet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  parchmentImg: HTMLImageElement | null,
  variant: "aged" | "gilded" | "dark" = "aged"
) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 16;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  if (variant === "dark") {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#121E18");
    g.addColorStop(0.5, "#0D1712");
    g.addColorStop(1, "#0A120E");
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, variant === "gilded" ? "#E6DFC8" : "#DDD7C3");
    g.addColorStop(0.55, variant === "gilded" ? "#D6CEA9" : "#CCC5AE");
    g.addColorStop(1, variant === "gilded" ? "#C2B88E" : "#B8B096");
    ctx.fillStyle = g;
  }
  ctx.fill();
  ctx.restore();

  if (parchmentImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.globalAlpha = variant === "dark" ? 0.14 : 0.65;
    ctx.globalCompositeOperation = variant === "dark" ? "overlay" : "multiply";
    drawCoverImage(ctx, parchmentImg, x, y, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    // Aged inner edge vignette
    const vig = ctx.createRadialGradient(
      x + w / 2,
      y + h / 2,
      Math.min(w, h) * 0.34,
      x + w / 2,
      y + h / 2,
      Math.max(w, h) * 0.72
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(
      1,
      variant === "dark" ? "rgba(0,0,0,0.52)" : "rgba(38, 42, 30, 0.38)"
    );
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
}

export function drawArcaneAstrolabe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  thickness: number,
  percent: number,
  trackColor: string,
  fillColor: string | CanvasGradient,
  goldColor: string = EMERALD.gold,
  segments = 36
) {
  const clamped = Math.max(0, Math.min(100, percent));
  const filled = Math.round((clamped / 100) * segments);
  const start = -Math.PI * 0.5;
  const gap = 0.04;
  const segArc = (Math.PI * 2) / segments - gap;

  ctx.save();
  // Outer brass astrolabe bezel
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + thickness * 0.75, 0, Math.PI * 2);
  ctx.stroke();

  // Inner brass ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius - thickness * 0.75, 0, Math.PI * 2);
  ctx.stroke();

  // Cardinal tick pointers
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const major = i % 3 === 0;
    const r0 = radius + thickness * 0.75;
    const r1 = r0 + (major ? 14 : 7);
    ctx.strokeStyle = major ? EMERALD.goldBright : goldColor;
    ctx.lineWidth = major ? 2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Segmented emerald/gold arc
  ctx.lineWidth = thickness;
  ctx.lineCap = "butt";
  for (let i = 0; i < segments; i++) {
    const a0 = start + i * (segArc + gap);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, a0, a0 + segArc);
    ctx.strokeStyle = i < filled ? fillColor : trackColor;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawEmeraldTimelineGraph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  damagePct: number,
  isFun = false
) {
  ctx.save();
  ctx.strokeStyle = "rgba(162, 185, 138, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gy = y + (h * i) / 4;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
  }
  for (let i = 0; i <= 8; i++) {
    const gx = x + (w * i) / 8;
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
  }

  const rand = seededRandom(Math.round(damagePct * 19) + 303);
  const steps = 44;
  const severity = Math.max(0.25, Math.min(1, damagePct / 100));
  const pts: Array<{ px: number; py: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let val = 0.78 + (rand() - 0.5) * 0.08;
    if (t > 0.45 && t <= 0.62) {
      val += (rand() - 0.5) * 0.36;
    } else if (t > 0.62) {
      const u = (t - 0.62) / 0.38;
      val = 0.78 * (1 - u * severity) + (rand() - 0.5) * (0.24 * (1 - u * 0.5));
    }
    val = Math.max(0.06, Math.min(0.94, val));
    pts.push({ px: x + t * w, py: y + (1 - val) * h });
  }

  const area = ctx.createLinearGradient(x, y, x + w, y);
  area.addColorStop(0, "rgba(23, 107, 70, 0.28)");
  area.addColorStop(0.58, "rgba(162, 185, 138, 0.2)");
  area.addColorStop(1, "rgba(181, 154, 98, 0.32)");
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  pts.forEach((p) => ctx.lineTo(p.px, p.py));
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = area;
  ctx.fill();

  const sg = ctx.createLinearGradient(x, y, x + w, y);
  sg.addColorStop(0, EMERALD.ethereal);
  sg.addColorStop(0.55, isFun ? EMERALD.goldBright : EMERALD.emeraldGlow);
  sg.addColorStop(1, EMERALD.goldBright);
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py)));
  ctx.strokeStyle = sg;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.stroke();

  const bp = pts[Math.floor(steps * 0.6)];
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(bp.px, y); ctx.lineTo(bp.px, y + h); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = EMERALD.goldBright;
  ctx.beginPath(); ctx.arc(bp.px, bp.py, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = EMERALD.obsidian;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawHarmonicWaveform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  primaryColor: string,
  secondaryColor: string,
  seed = 77
) {
  const rand = seededRandom(seed);
  const mid = y + h / 2;
  ctx.save();
  ctx.strokeStyle = "rgba(181, 154, 98, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, mid); ctx.lineTo(x + w, mid); ctx.stroke();

  // Smooth harmonic envelope ghost wave
  const n = 130;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const env = t < 0.72 ? Math.sin(t * Math.PI * 1.15) : Math.max(0.02, (1 - t) * 0.35);
    const amp = (Math.sin(t * 42) * 0.6 + Math.sin(t * 96) * 0.4) * (h * 0.42) * env;
    if (i === 0) ctx.moveTo(x + t * w, mid + amp);
    else ctx.lineTo(x + t * w, mid + amp);
  }
  ctx.strokeStyle = secondaryColor;
  ctx.lineWidth = 1.8;
  ctx.globalAlpha = 0.55;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Primary decaying ethereal wave
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const env =
      t < 0.65
        ? 0.22 + 0.78 * Math.abs(Math.sin(t * 8.8))
        : t < 0.8
          ? (0.8 - t) / 0.15
          : 0.015;
    const spike = t > 0.56 && t < 0.65 ? 1.25 : 1;
    const amp = (rand() - 0.5) * h * 0.86 * env * spike;
    if (i === 0) ctx.moveTo(x + t * w, mid + amp);
    else ctx.lineTo(x + t * w, mid + amp);
  }
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 2.8;
  ctx.shadowColor = primaryColor;
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.restore();
}

export function drawRedactedLine(
  ctx: CanvasRenderingContext2D,
  segments: Array<string | { redact: number }>,
  x: number,
  y: number,
  font: string,
  textColor: string,
  barColor = "#060907",
  barBorder = "rgba(162, 185, 138, 0.45)"
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  let curX = x;
  for (const seg of segments) {
    if (typeof seg === "string") {
      ctx.fillStyle = textColor;
      ctx.fillText(seg, curX, y);
      curX += ctx.measureText(seg).width;
    } else {
      ctx.fillStyle = barColor;
      ctx.fillRect(curX, y - 9, seg.redact, 18);
      ctx.strokeStyle = barBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(curX, y - 9, seg.redact, 18);
      curX += seg.redact;
    }
  }
  ctx.restore();
}

export function drawSubtleScanlines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.08,
  step = 4
) {
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  for (let py = y; py < y + h; py += step) {
    ctx.fillRect(x, py, w, 1.5);
  }
  ctx.restore();
}

export function drawSovereignPortrait(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  fallbackName: string,
  x: number,
  y: number,
  w: number,
  h: number,
  fonts: CanvasFonts,
  opts: {
    shape?: "rect" | "arch" | "circle" | "chamfer";
    archH?: number;
    chamfer?: number | [number, number, number, number];
    borderColor?: string | CanvasGradient;
    borderWidth?: number;
    innerBorderColor?: string;
    rimGlow?: boolean;
    scanlines?: boolean;
    alignY?: number;
    grade?: "emerald" | "warm" | "none";
  }
) {
  const shape = opts.shape ?? "rect";
  const clipShape = () => {
    if (shape === "circle") {
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
      ctx.closePath();
    } else if (shape === "arch") {
      gothicArchPath(ctx, x, y, w, h, opts.archH);
    } else if (shape === "chamfer") {
      chamferRectPath(ctx, x, y, w, h, opts.chamfer ?? 14);
    } else {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
    }
  };

  ctx.save();
  if (img) {
    ctx.save();
    clipShape();
    ctx.clip();
    drawCoverImage(ctx, img, x, y, w, h, 0, opts.alignY ?? 0.38);

    // Subtle regal emerald & ancient-gold atmospheric color grading (keeps skin natural & lush)
    if (opts.grade !== "none") {
      ctx.globalCompositeOperation = "multiply";
      const tint = ctx.createLinearGradient(x, y, x + w, y + h);
      if (opts.grade === "warm") {
        tint.addColorStop(0, "rgba(235, 224, 194, 0.92)");
        tint.addColorStop(1, "rgba(154, 174, 148, 0.86)");
      } else {
        tint.addColorStop(0, "rgba(210, 224, 206, 0.92)");
        tint.addColorStop(0.55, "rgba(182, 204, 186, 0.9)");
        tint.addColorStop(1, "rgba(128, 156, 134, 0.86)");
      }
      ctx.fillStyle = tint;
      ctx.fillRect(x, y, w, h);
      ctx.globalCompositeOperation = "source-over";
    }

    if (opts.rimGlow) {
      const fade = ctx.createLinearGradient(x, y + h * 0.55, x, y + h);
      fade.addColorStop(0, "rgba(8,11,9,0)");
      fade.addColorStop(1, "rgba(8,11,9,0.72)");
      ctx.fillStyle = fade;
      ctx.fillRect(x, y, w, h);
    }
    if (opts.scanlines) {
      drawSubtleScanlines(ctx, x, y, w, h, 0.14, 4);
    }
    ctx.restore();
  } else {
    // Regal emerald & gunmetal monogram crest fallback
    ctx.save();
    clipShape();
    ctx.clip();
    const g = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.38,
      12,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.72
    );
    g.addColorStop(0, "#174A34");
    g.addColorStop(0.55, "#0E281D");
    g.addColorStop(1, "#070B08");
    ctx.fillStyle = g;
    ctx.fill();

    const centerY = Math.min(w, h) >= 165 ? y + h * 0.45 : y + h / 2;
    // Subtle concentric runic emblem behind initials
    drawArcaneRunicRing(
      ctx,
      x + w / 2,
      centerY,
      Math.min(w, h) * 0.34,
      "rgba(181,154,98,0.3)",
      16,
      Math.max(8, Math.round(Math.min(w, h) * 0.05)),
      fallbackName.length + 5
    );
    ctx.strokeStyle = "rgba(181,154,98,0.36)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x + w / 2, centerY, Math.min(w, h) * 0.26, 0, Math.PI * 2);
    ctx.stroke();

    const initials =
      (fallbackName || "DA")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || "")
        .join("") || "DA";
    ctx.font = `700 ${Math.round(Math.min(w, h) * 0.26)}px ${fonts.serif}`;
    ctx.fillStyle = drawAncientGoldGradient(ctx, x, y, x + w, y + h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, x + w / 2, centerY);

    if (Math.min(w, h) >= 165) {
      ctx.font = `600 11px ${fonts.mono}`;
      ctx.fillStyle = "rgba(162,185,138,0.78)";
      ctx.fillText("PORTRAIT SEALED", x + w / 2, y + h * 0.84);
    }
    ctx.restore();
  }

  if (opts.borderColor) {
    clipShape();
    ctx.strokeStyle = opts.borderColor;
    ctx.lineWidth = opts.borderWidth ?? 3;
    ctx.stroke();
  }
  if (opts.innerBorderColor && shape === "arch") {
    ctx.save();
    gothicArchPath(ctx, x + 7, y + 8, w - 14, h - 15, (opts.archH ?? Math.min(h * 0.42, w * 0.56)) - 4);
    ctx.strokeStyle = opts.innerBorderColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawDoomsdayWatermark(
  ctx: CanvasRenderingContext2D,
  isFun: boolean,
  fonts: CanvasFonts,
  isPremiumTemplatePreview = false
) {
  ctx.save();
  const label = isPremiumTemplatePreview
    ? `${BRAND.watermarkText.toUpperCase()} · PREVIEW`
    : `${BRAND.watermarkText.toUpperCase()} · FREE EDITION`;
  ctx.font = `600 14px ${fonts.mono}`;
  const tw = ctx.measureText(label).width;
  const pw = tw + 36;
  const ph = 28;
  const px = (BASE_WIDTH - pw) / 2;
  const py = BASE_HEIGHT - 42;

  chamferRectPath(ctx, px, py, pw, ph, 7);
  ctx.fillStyle = "rgba(8, 11, 9, 0.9)";
  ctx.fill();
  ctx.strokeStyle = isFun
    ? "rgba(216, 190, 130, 0.65)"
    : "rgba(181, 154, 98, 0.52)";
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = isFun ? EMERALD.goldBright : "rgba(208, 208, 197, 0.84)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, BASE_WIDTH / 2, py + ph / 2 + 1);
  ctx.restore();
}
