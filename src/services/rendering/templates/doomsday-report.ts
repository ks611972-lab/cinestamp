import { BRAND } from "@/config/brand";
import { clamp, formatDisplayDate } from "@/lib/utils";
import type { DesignStyle, MovieNightWrappedData } from "@/types";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  type CanvasFonts,
  drawCoverImage,
  drawFittedSingleLine,
  drawWrappedText,
  loadImageCached,
} from "../primitives";
import {
  chamferRectPath,
  drawAllFiligreeCorners,
  drawAncientGoldGradient,
  drawArcaneAstrolabe,
  drawArcaneRunicRing,
  drawEmeraldGoldGradient,
  drawEmeraldGradient,
  drawEmeraldTimelineGraph,
  drawGothicStamp,
  drawHexRivet,
  drawParchmentSheet,
  drawPatinaPlate,
  drawPhotoCorner,
  drawQuatrefoil,
  drawRuneStrip,
  drawSilverGradient,
  drawSovereignDivider,
  drawSovereignPortrait,
  drawSubtleScanlines,
  drawWaxSeal,
  EMERALD,
} from "../doomsday-primitives";

/**
 * TEMPLATE 4 — doom-rep-analysis
 * "Arcane Telemetry Chronicle": Refined green technical-interface command slate
 * floating over the emerald-and-gold dimensional vortex.
 */
export async function renderDoomRepAnalysis(
  ctx: CanvasRenderingContext2D,
  data: MovieNightWrappedData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, metal, parchment, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-emerald-rift.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached("/assets/doomsday/bg-parchment.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
  ctx.fillStyle = "rgba(6,10,8,0.46)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const mx = 52, my = 52, mw = BASE_WIDTH - 104;

  // Header slate with ancient gold border & single tiny incidental warning dot
  drawPatinaPlate(ctx, mx, my, mw, 158, 18, metal, {
    alpha: 0.9,
    borderColor: drawAncientGoldGradient(ctx, mx, my, mx + mw, my + 158),
    borderWidth: 2.2,
  });
  drawAllFiligreeCorners(ctx, mx + 10, my + 10, mw - 20, 138, 22, EMERALD.gold, 1.4);

  const stability = (data.timelineStability || "FAILED").toUpperCase();
  // Tiny incidental 4.5px red dot — the ONLY red element on the entire piece
  ctx.fillStyle = EMERALD.warnDot;
  ctx.beginPath(); ctx.arc(mx + 42, my + 40, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText(
    `THE DOOMSDAY ARCHIVE  ·  TIMELINE ${stability}  ·  ${formatDisplayDate(data.eventDate).toUpperCase()}`,
    mx + 58,
    my + 40
  );

  drawFittedSingleLine(
    ctx,
    isFun ? "THE ROYAL DEBRIEF (WE ARE RUINED)" : "THE FINAL NIGHT REPORT",
    mx + 38,
    my + 118,
    mw - 76,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 52,
      minSize: 28,
      color: isFun
        ? drawAncientGoldGradient(ctx, mx, my + 60, mx + 860, my + 125)
        : drawSilverGradient(ctx, mx, my + 60, mx + 860, my + 125),
    }
  );
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.gold;
  ctx.font = `600 12px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "ARCANE TELEMETRY CONSOLE  ·  THERAPY STRONGLY DECREED"
      : "POST-CONVERGENCE EVENT ANALYSIS  ·  ARCANE TELEMETRY INTERFACE",
    mx + 38,
    my + 130
  );

  // UPPER ROW: Left Dual-Ring Astrolabe Gauge + Right Subject Card with Green LCD Stat Bars
  const rowY = my + 184;
  const dmg = clamp(data.emotionalDamage, 0, 100);
  const rating = clamp(data.entertainmentRating, 1, 10);
  const brainLeft = clamp(100 - data.brainCellsLost, 0, 100);

  drawPatinaPlate(ctx, mx, rowY, 376, 366, 18, metal, {
    alpha: 0.88,
    borderColor: "rgba(181,154,98,0.48)",
    borderWidth: 1.8,
  });

  const gcx = mx + 188, gcy = rowY + 190;
  drawArcaneRunicRing(ctx, gcx, gcy, 152, "rgba(162,185,138,0.28)", 24, 11, 5);
  drawArcaneAstrolabe(
    ctx,
    gcx,
    gcy,
    114,
    22,
    dmg,
    "rgba(255,255,255,0.07)",
    drawEmeraldGoldGradient(ctx, gcx - 120, gcy - 120, gcx + 120, gcy + 120),
    EMERALD.gold,
    36
  );

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("EMOTIONAL DAMAGE", gcx, rowY + 18);

  ctx.textBaseline = "middle";
  ctx.font = `700 72px ${fonts.serif}`;
  ctx.fillStyle = isFun ? EMERALD.goldBright : EMERALD.silverBright;
  ctx.fillText(`${dmg}`, gcx, gcy - 4);
  ctx.font = `700 15px ${fonts.mono}`;
  ctx.fillStyle = EMERALD.gold;
  ctx.fillText("/ 100", gcx, gcy + 44);

  // Right Subject & 3 LCD Stat Bars
  const rx = mx + 400, rw = mw - 400;
  drawPatinaPlate(ctx, rx, rowY, rw, 366, 18, metal, {
    alpha: 0.88,
    borderColor: "rgba(162,185,138,0.34)",
    borderWidth: 1.8,
  });

  if (photo) {
    drawSovereignPortrait(ctx, photo, data.customerName, rx + rw - 138, rowY + 22, 114, 114, fonts, {
      shape: "circle",
      borderColor: EMERALD.gold,
      borderWidth: 3,
      grade: "emerald",
    });
  }

  const tw = photo ? rw - 174 : rw - 52;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.gold;
  ctx.font = `700 11px ${fonts.mono}`;
  ctx.fillText("SUBJECT", rx + 26, rowY + 26);
  drawFittedSingleLine(
    ctx,
    (data.customerName || "UNKNOWN WITNESS").toUpperCase(),
    rx + 26,
    rowY + 80,
    tw,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 38,
      minSize: 20,
      color: EMERALD.silverBright,
    }
  );
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 11px ${fonts.mono}`;
  ctx.fillText("EVENT  ·  SITE", rx + 26, rowY + 98);
  drawFittedSingleLine(
    ctx,
    `${(data.eventName || "THE CONVERGENCE").toUpperCase()}${data.venue ? ` · ${data.venue.toUpperCase()}` : ""}`,
    rx + 26,
    rowY + 132,
    tw,
    {
      fontFamily: fonts.tech,
      weight: 700,
      maxSize: 18,
      minSize: 12,
      color: EMERALD.silver,
    }
  );

  ctx.fillStyle = "rgba(181,154,98,0.28)";
  ctx.fillRect(rx + 26, rowY + 150, rw - 52, 1);

  const lcdBars = [
    {
      k: "ENTERTAINMENT",
      v: `${rating}/10`,
      pct: rating * 10,
      col: EMERALD.goldBright,
    },
    {
      k: isFun ? "BRAIN CELLS (EXILED)" : "BRAIN CELLS REMAINING",
      v: `${brainLeft}%`,
      pct: Math.max(3, brainLeft),
      col: EMERALD.etherealBright,
    },
    {
      k: `SQUAD PRESENT · REGRETS: ${clamp(data.regrets, 0, 10)}`,
      v: `${clamp(data.friendsAttending, 1, 50)} ALLIES`,
      pct: clamp(data.friendsAttending * 18, 18, 100),
      col: EMERALD.emeraldGlow,
    },
  ];
  lcdBars.forEach((b, i) => {
    const by = rowY + 170 + i * 60;
    ctx.textAlign = "left";
    ctx.fillStyle = EMERALD.silverDim;
    ctx.font = `700 11px ${fonts.mono}`;
    ctx.fillText(b.k, rx + 26, by);
    ctx.textAlign = "right";
    ctx.fillStyle = b.col;
    ctx.font = `700 18px ${fonts.tech}`;
    ctx.fillText(b.v, rx + rw - 26, by - 4);

    // Segmented emerald LCD track
    const trackW = rw - 52;
    const segs = 22;
    const sGap = 4;
    const sw = (trackW - sGap * (segs - 1)) / segs;
    const lit = Math.round((b.pct / 100) * segs);
    for (let s = 0; s < segs; s++) {
      ctx.fillStyle = s < lit ? b.col : "rgba(255,255,255,0.06)";
      ctx.fillRect(rx + 26 + s * (sw + sGap), by + 22, sw, 14);
    }
  });

  // MIDDLE: Wide Emerald-Phosphor Timeline Fracture Graph
  const midY = rowY + 392;
  chamferRectPath(ctx, mx, midY, mw, 266, 16);
  ctx.fillStyle = "rgba(8, 13, 10, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(162,185,138,0.34)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  drawAllFiligreeCorners(ctx, mx + 8, midY + 8, mw - 16, 250, 18, EMERALD.gold, 1.3);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "SANITY & TIMELINE COHERENCE  (OPENING CREDITS → RUIN)"
      : "TIMELINE STABILITY TELEMETRY  ·  T-00 TO CONVERGENCE",
    mx + 28,
    midY + 20
  );
  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.fillText(`TIMELINE: ${stability}`, mx + mw - 28, midY + 20);

  drawEmeraldTimelineGraph(ctx, mx + 28, midY + 52, mw - 56, 174, dmg, isFun);

  ctx.textAlign = "left";
  ctx.fillStyle = EMERALD.silverDim;
  ctx.font = `600 11px ${fonts.mono}`;
  ctx.fillText("I · OPENING", mx + 28, midY + 238);
  ctx.textAlign = "center";
  ctx.fillStyle = EMERALD.gold;
  ctx.fillText("◆ FRACTURE POINT", mx + mw * 0.6, midY + 238);
  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.etherealBright;
  ctx.fillText(`Ω · ${stability}`, mx + mw - 28, midY + 238);

  // BOTTOM 2-COLUMN SPLIT: Left Aged-Parchment Quote + Right Embossed Gold Verdict Plate
  const botY = midY + 294;
  const leftW = 540;
  drawParchmentSheet(ctx, mx, botY, leftW, 240, parchment, "aged");
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(mx, botY, leftW, 240);
  ctx.strokeStyle = "rgba(18,61,43,0.4)";
  ctx.lineWidth = 1;
  ctx.strokeRect(mx + 10, botY + 10, leftW - 20, 220);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.forest;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("RECORDED ANOMALY · FAVOURITE MOMENT", mx + 30, botY + 28);
  drawWrappedText(
    ctx,
    `“${data.favouriteMoment?.trim() || "The entire hall fell silent when the final portal opened."}”`,
    mx + 30,
    botY + 58,
    leftW - 60,
    34,
    4,
    { font: `italic 600 28px ${fonts.editorial}`, color: EMERALD.ink }
  );

  // Right Embossed Gold & Emerald Verdict Plate
  const vx = mx + leftW + 24, vw = mw - leftW - 24;
  drawPatinaPlate(ctx, vx, botY, vw, 240, 16, metal, {
    tint: isFun ? "rgba(181,154,98,0.16)" : "rgba(18,61,43,0.34)",
    borderColor: drawAncientGoldGradient(ctx, vx, botY, vx + vw, botY + 240),
    borderWidth: 2.5,
  });

  ctx.textAlign = "center";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("FINAL VERDICT", vx + vw / 2, botY + 28);

  drawWrappedText(
    ctx,
    (data.personalVerdict?.trim() || "WORTH EVERY SECOND.").toUpperCase(),
    vx + vw / 2,
    botY + 64,
    vw - 56,
    40,
    3,
    {
      font: `800 34px ${fonts.serif}`,
      color: EMERALD.silverBright,
      align: "center",
    }
  );

  drawWaxSeal(
    ctx,
    vx + vw / 2,
    botY + 216,
    46,
    "gold",
    fonts,
    -10,
    "VERDICT",
    "SEALED"
  );

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(162,185,138,0.6)";
  ctx.font = `600 11px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  USER-SELECTED FICTIONAL STATS  ·  ENTERTAINMENT ONLY`,
    540,
    1274
  );
  drawSubtleScanlines(ctx, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0.04, 4);
}

/**
 * TEMPLATE 5 — doom-rep-damage
 * "Illuminated Chronicle Folio": Authentic aged antique parchment manuscript
 * resting over the misty Latverian alpine gothic castle, with emerald & gold
 * illuminated border, brass-cornered portrait, and ribboned ancient-gold wax seal.
 */
export async function renderDoomRepDamage(
  ctx: CanvasRenderingContext2D,
  data: MovieNightWrappedData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, parchment, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-gothic-castle.jpg"),
    loadImageCached("/assets/doomsday/bg-parchment.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.35);
  ctx.fillStyle = "rgba(6,10,8,0.38)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Full-height aged parchment folio leaving atmospheric misty castle border visible
  const px = 76, py = 62, pw = BASE_WIDTH - 152, ph = BASE_HEIGHT - 128;
  drawParchmentSheet(ctx, px, py, pw, ph, parchment, isFun ? "gilded" : "aged");

  // Double engraved emerald & ancient-gold illuminated border
  ctx.strokeStyle = EMERALD.forest;
  ctx.lineWidth = 4;
  ctx.strokeRect(px + 18, py + 18, pw - 36, ph - 36);
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(px + 28, py + 28, pw - 56, ph - 56);
  drawAllFiligreeCorners(ctx, px + 28, py + 28, pw - 56, ph - 56, 36, EMERALD.forest, 2.2);

  // Faint watermarked rose compass behind center ledger
  ctx.save();
  ctx.globalAlpha = 0.09;
  drawArcaneRunicRing(ctx, 540, 680, 260, EMERALD.forest, 24, 18, 9);
  ctx.strokeStyle = EMERALD.forest;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(540, 680, 210, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  const ix = px + 62, iw = pw - 124;

  // Regal header
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.forest;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "BY OFFICIAL DECREE OF THE DOOMSDAY ARCHIVE  ·  MMXXVI"
      : "THE DOOMSDAY ARCHIVE  ·  CHRONICLE FOLIO  ·  MMXXVI",
    540,
    py + 54
  );

  // Dark forest banner stripe
  chamferRectPath(ctx, ix, py + 80, iw, 96, 12);
  ctx.fillStyle = EMERALD.forest;
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  drawFittedSingleLine(
    ctx,
    isFun ? "PROCLAMATION OF RUIN" : "THE FINAL NIGHT REPORT",
    540,
    py + 134,
    iw - 60,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 42,
      minSize: 24,
      align: "center",
      color: EMERALD.goldBright,
    }
  );
  ctx.fillStyle = EMERALD.etherealBright;
  ctx.font = `italic 600 18px ${fonts.editorial}`;
  ctx.fillText(
    isFun
      ? "Official Assessment of Emotional & Cognitive Fallout"
      : "Archival Ledger of a Collapsing Universe",
    540,
    py + 146
  );

  // Subject & Event block with optional brass-cornered sepia-emerald portrait
  const subY = py + 198;
  const textW = photo ? iw - 210 : iw;
  ctx.textAlign = "left";
  ctx.fillStyle = EMERALD.inkMuted;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("CHRONICLE SUBJECT", ix, subY + 8);
  drawFittedSingleLine(
    ctx,
    (data.customerName || "UNKNOWN WITNESS").toUpperCase(),
    ix,
    subY + 62,
    textW,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 44,
      minSize: 22,
      color: EMERALD.ink,
    }
  );
  drawFittedSingleLine(
    ctx,
    `${(data.eventName || "THE CONVERGENCE").toUpperCase()}`,
    ix,
    subY + 98,
    textW,
    {
      fontFamily: fonts.tech,
      weight: 700,
      maxSize: 24,
      minSize: 15,
      color: EMERALD.forest,
    }
  );
  ctx.fillStyle = EMERALD.inkMuted;
  ctx.font = `600 14px ${fonts.mono}`;
  drawFittedSingleLine(
    ctx,
    `${data.venue ? `${data.venue.toUpperCase()}  ·  ` : ""}${formatDisplayDate(data.eventDate).toUpperCase()}`,
    ix,
    subY + 132,
    textW,
    {
      fontFamily: fonts.mono,
      weight: 600,
      maxSize: 14,
      minSize: 10,
      color: EMERALD.inkMuted,
    }
  );

  if (photo) {
    const phX = ix + iw - 172, phY = subY, phS = 166;
    drawSovereignPortrait(ctx, photo, data.customerName, phX, phY, phS, phS, fonts, {
      shape: "rect",
      borderColor: EMERALD.forest,
      borderWidth: 2.5,
      grade: "warm",
    });
    drawPhotoCorner(ctx, phX, phY, 22, "tl", EMERALD.gold);
    drawPhotoCorner(ctx, phX + phS, phY, 22, "tr", EMERALD.gold);
    drawPhotoCorner(ctx, phX + phS, phY + phS, 22, "br", EMERALD.gold);
    drawPhotoCorner(ctx, phX, phY + phS, 22, "bl", EMERALD.gold);
  }

  drawSovereignDivider(ctx, 540, subY + 190, iw / 2, EMERALD.goldDeep, EMERALD.emerald);

  // Ornate 2×3 Archival Ledger Grid (huge engraved Cinzel numerals!)
  const gridY = subY + 216;
  const cols = 2, rows = 3;
  const gap = 18;
  const cw = (iw - gap) / cols;
  const ch = 132;
  const dmg = clamp(data.emotionalDamage, 0, 100);
  const rating = clamp(data.entertainmentRating, 1, 10);
  const brainLeft = clamp(100 - data.brainCellsLost, 0, 100);
  const stability = (data.timelineStability || "FAILED").toUpperCase();

  const tiles = [
    {
      k: "ENTERTAINMENT",
      v: `${rating}/10`,
      sub: isFun ? "ABSOLUTE CINEMA (BY DECREE)" : "CROWN RATING",
      dark: false,
    },
    {
      k: "EMOTIONAL DAMAGE",
      v: `${dmg}/100`,
      sub: isFun ? "SUMMON THE ROYAL PHYSICIAN" : "CRITICAL IMPACT",
      dark: true,
    },
    {
      k: "BRAIN CELLS LEFT",
      v: `${brainLeft}%`,
      sub: isFun ? "FLED THE KINGDOM" : "COGNITIVE RESERVE",
      dark: false,
    },
    {
      k: "TIMELINE STABILITY",
      v: stability,
      sub: isFun ? "SHATTERED BEYOND REPAIR" : "CONTINUUM STATE",
      dark: false,
    },
    {
      k: "ALLIES PRESENT",
      v: `${clamp(data.friendsAttending, 1, 50)}`,
      sub: isFun ? "BOUND BY SHARED TRAUMA" : "WITNESSES LOGGED",
      dark: false,
    },
    {
      k: "REGRETS",
      v: `${clamp(data.regrets, 0, 10)}`,
      sub: "MEMORIES: PRICELESS",
      dark: false,
    },
  ];

  tiles.forEach((t, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = ix + c * (cw + gap);
    const y = gridY + r * (ch + 16);

    ctx.fillStyle = t.dark ? EMERALD.forest : "rgba(255, 252, 240, 0.42)";
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = t.dark ? EMERALD.gold : "rgba(18, 61, 43, 0.55)";
    ctx.lineWidth = t.dark ? 2.5 : 1.6;
    ctx.strokeRect(x, y, cw, ch);
    ctx.strokeStyle = t.dark ? "rgba(216,190,130,0.4)" : "rgba(181,154,98,0.5)";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(x + 6, y + 6, cw - 12, ch - 12);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = t.dark ? EMERALD.etherealBright : EMERALD.inkMuted;
    ctx.font = `700 11px ${fonts.mono}`;
    ctx.fillText(t.k, x + cw / 2, y + 16);

    drawFittedSingleLine(ctx, t.v, x + cw / 2, y + 88, cw - 36, {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 54,
      minSize: 28,
      align: "center",
      color: t.dark ? EMERALD.goldBright : EMERALD.ink,
    });

    ctx.fillStyle = t.dark ? EMERALD.silver : EMERALD.forest;
    ctx.font = `700 10.5px ${fonts.mono}`;
    drawFittedSingleLine(ctx, t.sub, x + cw / 2, y + 112, cw - 28, {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 11,
      minSize: 9,
      align: "center",
      color: t.dark ? EMERALD.silver : EMERALD.forest,
    });
  });

  if (isFun) {
    drawGothicStamp(
      ctx,
      "UTTERLY COOKED",
      540,
      gridY + ch + 8,
      -9,
      EMERALD.forest,
      fonts,
      20,
      "rgba(230, 223, 200, 0.94)"
    );
  }

  // Favourite Moment & Final Verdict
  const qy = gridY + rows * (ch + 16) + 18;
  ctx.textAlign = "center";
  ctx.fillStyle = EMERALD.forest;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("NOTEWORTHY MOMENT", 540, qy);
  drawWrappedText(
    ctx,
    `“${data.favouriteMoment?.trim() || "The entire hall went silent when the final portal tore open."}”`,
    540,
    qy + 22,
    iw - 80,
    30,
    2,
    { font: `italic 600 26px ${fonts.editorial}`, color: EMERALD.ink, align: "center" }
  );

  // Verdict & Ribboned Wax Seal
  const vy = qy + 104;
  ctx.textAlign = "left";
  ctx.fillStyle = EMERALD.inkMuted;
  ctx.font = `700 11px ${fonts.mono}`;
  ctx.fillText("FINAL VERDICT:", ix, vy);
  drawFittedSingleLine(
    ctx,
    (data.personalVerdict?.trim() || "WORTH EVERY SECOND.").toUpperCase(),
    ix,
    vy + 52,
    iw - 190,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 38,
      minSize: 20,
      color: EMERALD.forest,
    }
  );
  ctx.fillStyle = EMERALD.goldDeep;
  ctx.fillRect(ix, vy + 66, iw - 210, 1.5);
  ctx.fillStyle = EMERALD.inkMuted;
  ctx.font = `600 10.5px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  FICTIONAL ENTERTAINMENT CHRONICLE`,
    ix,
    vy + 76
  );

  drawWaxSeal(
    ctx,
    ix + iw - 78,
    vy + 26,
    58,
    "gold",
    fonts,
    -12,
    "DOOMSDAY ARCHIVE",
    isFun ? "BY ROYAL DECREE" : "SO RECORDED",
    true
  );
}

/**
 * TEMPLATE 6 — doom-rep-receipt (PREMIUM)
 * "Vault Dispatch Scroll": Narrow ornamental forest-vellum & silver archive scroll
 * draped over the emerald-lit medieval sanctuary throne room, flanked by vertical
 * glowing runic pillars.
 */
export async function renderDoomRepReceipt(
  ctx: CanvasRenderingContext2D,
  data: MovieNightWrappedData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, parchment, metal] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-throne-room.jpg"),
    loadImageCached("/assets/doomsday/bg-parchment.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.28);
  ctx.fillStyle = "rgba(6,10,8,0.28)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Flanking glowing vertical runic pillars outside the scroll (so the throne room frames both sides!)
  drawRuneStrip(ctx, 108, 180, 960, true, "rgba(181,154,98,0.52)", 18, 17, 3);
  drawRuneStrip(ctx, BASE_WIDTH - 108, 180, 960, true, "rgba(181,154,98,0.52)", 18, 17, 17);

  // Top & bottom metallic scroll dowel rods
  const sw = 684, sh = 1126;
  const sx = (BASE_WIDTH - sw) / 2;
  const sy = 88;

  for (const ry of [sy, sy + sh]) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.85)";
    ctx.shadowBlur = 18;
    const rg = drawAncientGoldGradient(ctx, sx - 44, ry - 10, sx + sw + 44, ry + 10);
    ctx.fillStyle = rg;
    ctx.fillRect(sx - 44, ry - 9, sw + 88, 18);
    ctx.restore();
    drawHexRivet(ctx, sx - 44, ry, 14, EMERALD.goldBright);
    drawHexRivet(ctx, sx + sw + 44, ry, 14, EMERALD.goldBright);
  }

  // Narrow draped scroll sheet (dark emerald vellum in Cinematic, warm gilded parchment in Fun)
  drawParchmentSheet(ctx, sx, sy, sw, sh, isFun ? parchment : metal, isFun ? "gilded" : "dark");

  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(sx, sy, sw, sh);
  ctx.strokeStyle = isFun ? "rgba(18,61,43,0.45)" : "rgba(162,185,138,0.34)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(sx + 18, sy + 20, sw - 36, sh - 40);

  const ink = isFun ? EMERALD.ink : EMERALD.silverBright;
  const inkMuted = isFun ? EMERALD.inkMuted : EMERALD.ethereal;
  const accent = isFun ? EMERALD.forest : EMERALD.goldBright;
  const left = sx + 54, right = sx + sw - 54, iw = sw - 108;
  let y = sy + 50;

  // Top quatrefoil crest
  drawQuatrefoil(ctx, 540, y + 18, 22, accent, isFun ? "rgba(18,61,43,0.12)" : EMERALD.forestDeep, 1.8);
  y += 54;

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = inkMuted;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText(
    isFun ? "·  THE ROYAL TAB  ·  NO REFUNDS ON SANITY  ·" : "·  SOVEREIGN VAULT DISPATCH  ·",
    540,
    y
  );
  y += 26;

  drawFittedSingleLine(ctx, "THE DOOMSDAY ARCHIVE", 540, y + 40, iw, {
    fontFamily: fonts.serif,
    weight: 800,
    maxSize: 40,
    minSize: 24,
    align: "center",
    color: isFun ? EMERALD.forest : drawSilverGradient(ctx, left, y, right, y + 44),
  });
  y += 48;

  ctx.fillStyle = inkMuted;
  ctx.font = `italic 600 19px ${fonts.editorial}`;
  ctx.fillText("The Final Night Report  ·  Scroll Ω-I", 540, y);
  y += 38;

  drawSovereignDivider(ctx, 540, y, iw / 2, EMERALD.gold, EMERALD.emerald);
  y += 28;

  // Metadata lines
  const meta = [
    ["SUBJECT", (data.customerName || "UNKNOWN").toUpperCase()],
    ["EVENT", (data.eventName || "THE CONVERGENCE").toUpperCase()],
    ["DATE", formatDisplayDate(data.eventDate).toUpperCase()],
    ["SANCTUM", (data.venue || "WARD I").toUpperCase()],
  ];
  for (const [k, v] of meta) {
    ctx.textAlign = "left";
    ctx.fillStyle = inkMuted;
    ctx.font = `700 13px ${fonts.mono}`;
    ctx.fillText(k, left, y);
    drawFittedSingleLine(ctx, v, right, y + 12, iw - 130, {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 14,
      minSize: 10,
      align: "right",
      color: ink,
    });
    y += 30;
  }

  y += 10;
  ctx.fillStyle = "rgba(181,154,98,0.4)";
  ctx.fillRect(left, y, iw, 1.2);
  y += 26;

  // Column header
  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("ENTRY", left, y);
  ctx.textAlign = "right";
  ctx.fillText("READING", right, y);
  y += 34;

  const brainLeft = clamp(100 - data.brainCellsLost, 0, 100);
  const stability = (data.timelineStability || "FAILED").toUpperCase();
  const rows = [
    { k: "ENTERTAINMENT", v: `${clamp(data.entertainmentRating, 1, 10)} / 10`, hi: false },
    { k: "EMOTIONAL DAMAGE", v: `${clamp(data.emotionalDamage, 0, 100)} / 100`, hi: true },
    { k: "BRAIN CELLS REMAINING", v: `${brainLeft}%`, hi: true },
    { k: "ALLIES PRESENT", v: `${clamp(data.friendsAttending, 1, 50)}`, hi: false },
    { k: "TIMELINE STABILITY", v: stability, hi: true },
    { k: "REGRETS RECORDED", v: `${clamp(data.regrets, 0, 10)}`, hi: false },
    { k: "COUNSEL REQUIRED", v: data.emotionalDamage >= 70 ? "YES" : "NO", hi: isFun },
  ];

  for (const r of rows) {
    ctx.textAlign = "left";
    ctx.fillStyle = ink;
    ctx.font = `700 16px ${fonts.mono}`;
    ctx.fillText(r.k, left, y);
    const kw = ctx.measureText(r.k).width;

    ctx.textAlign = "right";
    ctx.fillStyle = r.hi ? accent : ink;
    ctx.font = `700 18px ${fonts.tech}`;
    ctx.fillText(r.v, right, y - 1);
    const vw = ctx.measureText(r.v).width;

    if (iw - kw - vw > 24) {
      ctx.save();
      ctx.setLineDash([2, 6]);
      ctx.strokeStyle = isFun ? "rgba(18,61,43,0.3)" : "rgba(181,154,98,0.35)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(left + kw + 10, y + 11);
      ctx.lineTo(right - vw - 10, y + 11);
      ctx.stroke();
      ctx.restore();
    }
    y += 48;
  }

  y += 12;

  // Sovereign TOTAL bar (MEMORIES · PRICELESS)
  chamferRectPath(ctx, left, y, iw, 66, 10);
  ctx.fillStyle = isFun ? EMERALD.forest : drawEmeraldGradient(ctx, left, y, right, y + 66);
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = EMERALD.silverBright;
  ctx.font = `700 22px ${fonts.serif}`;
  ctx.fillText("MEMORIES", left + 26, y + 34);
  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.font = `800 28px ${fonts.serif}`;
  ctx.fillText("PRICELESS", right - 26, y + 34);
  y += 94;

  // Favourite Moment & Verdict
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = inkMuted;
  ctx.font = `700 11px ${fonts.mono}`;
  ctx.fillText("PEAK ANOMALY", 540, y);
  y += 20;
  drawWrappedText(
    ctx,
    data.favouriteMoment?.trim() || "The hall fell dead silent when the final portal tore open.",
    540,
    y,
    iw - 28,
    24,
    2,
    { font: `italic 600 22px ${fonts.editorial}`, color: ink, align: "center" }
  );
  y += 66;

  drawFittedSingleLine(
    ctx,
    `“${(data.personalVerdict?.trim() || "WORTH EVERY SECOND.").toUpperCase()}”`,
    540,
    y + 28,
    iw - 10,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 28,
      minSize: 16,
      align: "center",
      color: accent,
    }
  );
  y += 58;

  // Decorative non-scannable runic cipher strip (NOT a barcode!)
  drawRuneStrip(ctx, 540 - 155, y + 8, 310, false, isFun ? EMERALD.forest : EMERALD.ethereal, 14, 15, 67);
  y += 38;

  ctx.textAlign = "center";
  ctx.fillStyle = inkMuted;
  ctx.font = `600 10.5px ${fonts.mono}`;
  ctx.fillText("FICTIONAL ARCHIVE SCROLL · NOT AN ADMISSION TICKET", 540, y);
  ctx.fillText(`INSCRIBED VIA ${BRAND.name.toUpperCase()}`, 540, y + 16);

  // Embossed seal placed cleanly on bottom-right margin of scroll
  drawWaxSeal(
    ctx,
    sx + sw - 54,
    sy + sh - 86,
    54,
    isFun ? "emerald" : "gold",
    fonts,
    -15,
    isFun ? "NO REFUNDS" : "SEALED LOG",
    "ARCHIVE Ω"
  );
}
