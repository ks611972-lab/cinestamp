import { BRAND } from "@/config/brand";
import { clamp, formatDisplayDate } from "@/lib/utils";
import type { DesignStyle, SurvivorIdData } from "@/types";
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
  drawEmeraldGradient,
  drawGothicStamp,
  drawParchmentSheet,
  drawPatinaPlate,
  drawQuatrefoil,
  drawRedactedLine,
  drawRoseWindowTracery,
  drawRuneStrip,
  drawSilverGradient,
  drawSovereignDivider,
  drawSovereignPortrait,
  drawSubtleScanlines,
  drawWaxSeal,
  EMERALD,
  gothicShieldPath,
} from "../doomsday-primitives";

/**
 * TEMPLATE 1 — doom-id-credential
 * "Sovereign Emerald Credential": Pointed gothic-arched oxidised gunmetal & emerald-enamel
 * shield badge suspended from an ornate ancient-gold crest medallion clasp over
 * the towering glowing emerald stained-glass cathedral.
 */
export async function renderDoomIdCredential(
  ctx: CanvasRenderingContext2D,
  data: SurvivorIdData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, metal, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-stained-glass.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  // 1. Emerald stained-glass cathedral backdrop
  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.35);
  ctx.fillStyle = isFun ? "rgba(8,14,10,0.48)" : "rgba(6,10,8,0.42)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Subtle ambient emerald-gold aura behind shield
  const aura = ctx.createRadialGradient(540, 620, 120, 540, 650, 580);
  aura.addColorStop(0, isFun ? "rgba(181,154,98,0.28)" : "rgba(23,107,70,0.36)");
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // 2. Ornate circular golden suspension ring & crest clasp at apex
  const sx = 96, sy = 112, sw = 888, sh = 1168;
  ctx.save();
  ctx.strokeStyle = drawAncientGoldGradient(ctx, 490, 28, 590, 118);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(540, 74, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = EMERALD.obsidian;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 3. Main pointed Gothic-arched oxidised gunmetal shield chassis
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowBlur = 54;
  ctx.shadowOffsetY = 20;
  gothicShieldPath(ctx, sx, sy, sw, sh);
  const sg = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  sg.addColorStop(0, isFun ? "rgba(16, 44, 31, 0.96)" : "rgba(16, 28, 22, 0.95)");
  sg.addColorStop(0.5, "rgba(9, 15, 12, 0.96)");
  sg.addColorStop(1, isFun ? "rgba(22, 46, 33, 0.97)" : "rgba(14, 24, 19, 0.96)");
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.restore();

  // Patina overlay clipped inside shield
  if (metal) {
    ctx.save();
    gothicShieldPath(ctx, sx, sy, sw, sh);
    ctx.clip();
    ctx.globalAlpha = 0.22;
    drawCoverImage(ctx, metal, sx, sy, sw, sh);
    // Faint glowing stained-glass crown bleed inside upper shield apex
    ctx.globalAlpha = 0.16;
    if (bg) drawCoverImage(ctx, bg, sx, sy - 60, sw, 680, 0, 0.25);
    ctx.restore();
  }

  // Outer burnished gold molding + inner silver hairline molding
  gothicShieldPath(ctx, sx, sy, sw, sh);
  ctx.strokeStyle = drawAncientGoldGradient(ctx, sx, sy, sx + sw, sy + sh);
  ctx.lineWidth = isFun ? 4.5 : 3.5;
  ctx.stroke();

  gothicShieldPath(ctx, sx + 14, sy + 16, sw - 28, sh - 32);
  ctx.strokeStyle = "rgba(208,208,197,0.32)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Keystone emblem at top apex of shield
  drawQuatrefoil(ctx, 540, sy + 52, 22, EMERALD.goldBright, EMERALD.forest, 2);

  // Twin vertical runic pilasters flanking the interior sides
  drawRuneStrip(ctx, sx + 48, sy + 210, 820, true, "rgba(181,154,98,0.45)", 18, 15, 7);
  drawRuneStrip(ctx, sx + sw - 48, sy + 210, 820, true, "rgba(181,154,98,0.45)", 18, 15, 29);

  // 4. Header inscription inside arched crown
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = isFun ? EMERALD.goldBright : EMERALD.ethereal;
  ctx.font = `700 15px ${fonts.mono}`;
  ctx.fillText(
    isFun ? "THE DOOMSDAY ARCHIVE  ·  ROYAL COURT OF CHAOS" : "THE DOOMSDAY ARCHIVE  ·  SEAL Ω",
    540,
    sy + 92
  );

  drawFittedSingleLine(
    ctx,
    isFun ? "ROYAL SURVIVOR PERMIT" : "SURVIVOR IDENTIFICATION",
    540,
    sy + 164,
    sw - 180,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 44,
      minSize: 26,
      align: "center",
      color: isFun
        ? drawAncientGoldGradient(ctx, 180, sy + 115, 900, sy + 170)
        : drawSilverGradient(ctx, 180, sy + 115, 900, sy + 170),
    }
  );

  drawSovereignDivider(ctx, 540, sy + 190, 310, EMERALD.gold, EMERALD.emeraldGlow);

  // 5. Pointed Gothic-Arch Portrait Window (centered centerpiece)
  const pw = 376, ph = 428;
  const px = (BASE_WIDTH - pw) / 2;
  const py = sy + 220;

  // Faint emerald stained-glass halo behind arch
  const pHalo = ctx.createRadialGradient(540, py + ph * 0.45, 40, 540, py + ph * 0.48, 270);
  pHalo.addColorStop(0, "rgba(23,107,70,0.45)");
  pHalo.addColorStop(0.6, "rgba(181,154,98,0.12)");
  pHalo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pHalo;
  ctx.fillRect(px - 90, py - 50, pw + 180, ph + 100);

  drawSovereignPortrait(ctx, photo, data.fullName, px, py, pw, ph, fonts, {
    shape: "arch",
    archH: 158,
    borderColor: drawAncientGoldGradient(ctx, px, py, px + pw, py + ph),
    borderWidth: 4,
    innerBorderColor: "rgba(162,185,138,0.5)",
    rimGlow: true,
    grade: "emerald",
  });

  // Flanking gothic quatrefoil rosettes left & right of portrait springline
  drawQuatrefoil(ctx, px - 72, py + 195, 28, "rgba(181,154,98,0.55)", "rgba(18,61,43,0.45)", 1.6);
  drawQuatrefoil(ctx, px + pw + 72, py + 195, 28, "rgba(181,154,98,0.55)", "rgba(18,61,43,0.45)", 1.6);

  // Subtle ID band seated at bottom of portrait arch
  ctx.fillStyle = "rgba(8,11,9,0.82)";
  ctx.fillRect(px + 20, py + ph - 44, pw - 40, 30);
  ctx.strokeStyle = "rgba(181,154,98,0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 20, py + ph - 44, pw - 40, 30);
  drawFittedSingleLine(
    ctx,
    `ID  ·  ${(data.idNumber || "DA-8429-ΩX").toUpperCase()}`,
    540,
    py + ph - 29,
    pw - 56,
    {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 15,
      minSize: 11,
      align: "center",
      baseline: "middle",
      color: EMERALD.goldBright,
    }
  );

  // 6. Embossed Hammered-Silver Nameplate
  const ny = py + ph + 32;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `600 13px ${fonts.mono}`;
  ctx.fillText(
    isFun ? "BEARER OF THIS UNWISE PERMIT" : "SUBJECT OF RECORD",
    540,
    ny
  );

  drawFittedSingleLine(
    ctx,
    (data.fullName || "UNKNOWN SURVIVOR").toUpperCase(),
    540,
    ny + 72,
    sw - 170,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 56,
      minSize: 24,
      align: "center",
      color: drawSilverGradient(ctx, sx + 80, ny + 18, sx + sw - 80, ny + 76),
    }
  );

  // 7. Interlocking Asymmetric 3-Tier Metallic Data Plates
  const gx = sx + 86, gw = sw - 172;
  const tier1Y = ny + 96;

  // Tier 1: Full-width Classification / Fun Title emerald ribbon
  chamferRectPath(ctx, gx, tier1Y, gw, 52, 12);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, gx, tier1Y, gx + gw, tier1Y + 52)
    : drawEmeraldGradient(ctx, gx, tier1Y, gx + gw, tier1Y + 52);
  ctx.fill();
  ctx.strokeStyle = isFun ? EMERALD.obsidian : EMERALD.gold;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const classLabel = isFun
    ? `TITLE: ${(data.classification || "MULTIVERSE SURVIVOR").toUpperCase()}  (PURE LUCK)`
    : `CLASSIFICATION  ·  ${(data.classification || "MULTIVERSE SURVIVOR").toUpperCase()}`;
  drawFittedSingleLine(ctx, classLabel, 540, tier1Y + 27, gw - 44, {
    fontFamily: fonts.serif,
    weight: 700,
    maxSize: 19,
    minSize: 12,
    align: "center",
    baseline: "middle",
    color: isFun ? EMERALD.obsidian : EMERALD.silverBright,
  });

  // Tier 2 & 3: 2x2 Engraved Gunmetal Plaques
  const gap = 14;
  const cw = (gw - gap) / 2;
  const ch = 78;
  const tier2Y = tier1Y + 66;

  const statusVal = isFun
    ? data.survivalStatus === "STILL ALIVE"
      ? "SOMEHOW ALIVE"
      : data.survivalStatus || "SOMEHOW ALIVE"
    : data.survivalStatus || "STILL ALIVE";

  const cells = isFun
    ? [
        { k: "REALM / LOCATION", v: (data.city || "EVERYWHERE").toUpperCase(), c: EMERALD.silverBright, dot: EMERALD.ethereal },
        { k: "DATE RECORDED", v: formatDisplayDate(data.eventDate).toUpperCase(), c: EMERALD.silverBright, dot: EMERALD.gold },
        { k: "SURVIVAL STATUS", v: statusVal.toUpperCase(), c: EMERALD.goldBright, dot: EMERALD.emeraldGlow },
        { k: "PANIC / CONDITION", v: `${clamp(data.panicLevel ?? 100, 0, 100)}% · ${(data.condition || "NEEDS THERAPY").toUpperCase()}`, c: EMERALD.etherealBright, dot: EMERALD.warnDot },
      ]
    : [
        { k: "LOCATION", v: (data.city || "WARD UNKNOWN").toUpperCase(), c: EMERALD.silverBright, dot: EMERALD.ethereal },
        { k: "EVENT DATE", v: formatDisplayDate(data.eventDate).toUpperCase(), c: EMERALD.silverBright, dot: EMERALD.gold },
        { k: "STATUS", v: statusVal.toUpperCase(), c: EMERALD.etherealBright, dot: EMERALD.emeraldGlow },
        { k: "REALITY STATUS", v: (data.realityStatus || "UNSTABLE").toUpperCase(), c: EMERALD.goldBright, dot: EMERALD.warnDot },
      ];

  cells.forEach((cell, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = gx + col * (cw + gap);
    const y = tier2Y + row * (ch + 12);

    chamferRectPath(ctx, x, y, cw, ch, 10);
    ctx.fillStyle = "rgba(8, 12, 10, 0.78)";
    ctx.fill();
    ctx.strokeStyle = "rgba(181, 154, 98, 0.36)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Subtle status jewel dot (tiny incidental 4px accent)
    ctx.fillStyle = cell.dot;
    ctx.beginPath();
    ctx.arc(x + 20, y + 21, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = EMERALD.silverDim;
    ctx.font = `700 11px ${fonts.mono}`;
    ctx.fillText(cell.k, x + 32, y + 15);

    drawFittedSingleLine(ctx, cell.v, x + 18, y + 58, cw - 34, {
      fontFamily: fonts.tech,
      weight: 700,
      maxSize: 23,
      minSize: 13,
      color: cell.c,
    });
  });

  // 8. Embossed Ancient-Gold Wax Seal nestled cleanly on lower-right corner of portrait
  drawWaxSeal(
    ctx,
    px + pw + 72,
    py + ph - 38,
    56,
    isFun ? "gold" : "emerald",
    fonts,
    -14,
    "DOOMSDAY ARCHIVE",
    isFun ? "ROYAL PANIC" : "SEAL OMEGA",
    true
  );

  if (isFun) {
    drawGothicStamp(
      ctx,
      "STILL HERE*",
      px - 10,
      py + 128,
      -13,
      EMERALD.goldBright,
      fonts,
      19,
      "rgba(12, 36, 25, 0.92)"
    );
  }

  // 9. Footer runic cipher & disclaimer inside tapered shield point
  const fy = tier2Y + 2 * (ch + 12) + 18;
  drawRuneStrip(ctx, 540 - 150, fy, 300, false, "rgba(162,185,138,0.48)", 13, 13, 41);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.silverDim;
  ctx.font = `600 11px ${fonts.mono}`;
  ctx.fillText(
    `${data.venue ? `${data.venue.toUpperCase().slice(0, 30)} · ` : ""}${BRAND.name.toUpperCase()}`,
    540,
    fy + 22
  );
  ctx.fillText("ORIGINAL FICTIONAL KEEPSAKE · NOT AN OFFICIAL ID", 540, fy + 38);
}

/**
 * TEMPLATE 2 — doom-id-dossier
 * "Citadel Vault Record": Asymmetric emerald-glass & dark stone reliquary console
 * over Cologne Cathedral gothic vaulting.
 */
export async function renderDoomIdDossier(
  ctx: CanvasRenderingContext2D,
  data: SurvivorIdData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, metal, parchment, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-gothic-vault.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached("/assets/doomsday/bg-parchment.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.45);
  ctx.fillStyle = "rgba(6,10,8,0.46)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const mx = 52, my = 56, mw = BASE_WIDTH - 104, mh = BASE_HEIGHT - 120;

  // Outer oxidised iron reliquary frame
  drawPatinaPlate(ctx, mx, my, mw, mh, [26, 26, 12, 12], metal, {
    alpha: 0.88,
    borderColor: drawAncientGoldGradient(ctx, mx, my, mx + mw, my + mh),
    borderWidth: 2.5,
  });
  drawAllFiligreeCorners(ctx, mx + 12, my + 12, mw - 24, mh - 24, 34, EMERALD.gold, 1.8);

  // Top emerald technical header band
  ctx.fillStyle = "rgba(18, 61, 43, 0.72)";
  ctx.fillRect(mx + 22, my + 22, mw - 44, 42);
  ctx.strokeStyle = "rgba(181,154,98,0.4)";
  ctx.lineWidth = 1;
  ctx.strokeRect(mx + 22, my + 22, mw - 44, 42);

  // Tiny incidental emerald active LED
  ctx.fillStyle = EMERALD.etherealBright;
  ctx.beginPath(); ctx.arc(mx + 42, my + 43, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = EMERALD.silverBright;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "CITADEL VAULT // COURT OF CHAOS // WITNESS FILE 02"
      : "THE DOOMSDAY ARCHIVE // CITADEL VAULT // RECORD 02",
    mx + 58,
    my + 43
  );
  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.fillText((data.idNumber || "DA-8429-ΩX").toUpperCase(), mx + mw - 42, my + 43);

  // Monumental Header Title + Octagonal Monogram Emblem
  const ty = my + 90;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `600 14px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "CLASSIFICATION: EMOTIONAL CASUALTY · DIGNITY MISSING"
      : "MULTIVERSE CONTAINMENT ARCHIVE · EYES ONLY",
    mx + 38,
    ty
  );
  drawFittedSingleLine(
    ctx,
    isFun ? "COURT WITNESS FILE" : "CITADEL VAULT RECORD",
    mx + 38,
    ty + 78,
    mw - 190,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 54,
      minSize: 30,
      color: drawSilverGradient(ctx, mx, ty + 20, mx + 760, ty + 84),
    }
  );

  // Right octagonal engraved emblem
  const ex = mx + mw - 94, ey = ty + 46;
  chamferRectPath(ctx, ex - 44, ey - 44, 88, 88, 22);
  ctx.fillStyle = EMERALD.forestDeep;
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.font = `700 32px ${fonts.serif}`;
  ctx.fillText("Ω", ex, ey + 2);

  drawSovereignDivider(ctx, 540, ty + 106, mw / 2 - 42, EMERALD.gold, EMERALD.emerald);

  // LEFT SLIM RUNE BAR + TALL POINTED-ARCH 3:4 PORTRAIT
  const runeX = mx + 52;
  drawRuneStrip(ctx, runeX, ty + 150, 620, true, "rgba(162,185,138,0.4)", 15, 14, 13);

  const lx = mx + 82, ly = ty + 136, lw = 342, lh = 468;
  drawSovereignPortrait(ctx, photo, data.fullName, lx, ly, lw, lh, fonts, {
    shape: "arch",
    archH: 130,
    borderColor: drawAncientGoldGradient(ctx, lx, ly, lx + lw, ly + lh),
    borderWidth: 3.5,
    innerBorderColor: "rgba(162,185,138,0.45)",
    rimGlow: true,
    scanlines: !isFun,
    grade: "emerald",
  });

  // Below portrait: Compact dual emerald astrolabe / resonance strip
  const boxY = ly + lh + 20;
  chamferRectPath(ctx, lx, boxY, lw, 166, 12);
  ctx.fillStyle = "rgba(8, 14, 11, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(162,185,138,0.34)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const panic = clamp(data.panicLevel ?? 100, 0, 100);
  const gVal = isFun ? panic : 94;
  drawArcaneAstrolabe(
    ctx,
    lx + 78,
    boxY + 83,
    46,
    10,
    gVal,
    "rgba(255,255,255,0.08)",
    isFun ? EMERALD.goldBright : EMERALD.emeraldGlow,
    EMERALD.gold,
    24
  );
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = EMERALD.silverBright;
  ctx.font = `700 22px ${fonts.tech}`;
  ctx.fillText(`${gVal}%`, lx + 78, boxY + 83);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const subStats = isFun
    ? [
        { k: "PANIC INDEX", v: `${panic}% · ROYAL`, c: EMERALD.goldBright },
        { k: "COMPOSURE", v: `${Math.max(0, 100 - panic)}%`, c: EMERALD.ethereal },
        { k: "SNACK SUPPLY", v: "DEPLETED", c: EMERALD.silverBright },
      ]
    : [
        { k: "AETHER MATCH", v: "94.8%", c: EMERALD.etherealBright },
        { k: "WARD INTEGRITY", v: "FRACTURED", c: EMERALD.goldBright },
        { k: "TIMELINE LINK", v: "ANCHORED", c: EMERALD.silverBright },
      ];
  subStats.forEach((st, i) => {
    const sy = boxY + 24 + i * 44;
    ctx.fillStyle = EMERALD.ethereal;
    ctx.font = `700 10px ${fonts.mono}`;
    ctx.fillText(st.k, lx + 148, sy);
    ctx.fillStyle = st.c;
    ctx.font = `700 17px ${fonts.tech}`;
    ctx.fillText(st.v, lx + 148, sy + 14);
  });

  // RIGHT COLUMN: Refined emerald technical ledger with hairline ancient-gold rules
  const rx = lx + lw + 34, rw = mx + mw - rx - 38;
  const rows = isFun
    ? [
        { k: "I · SUBJECT", v: (data.fullName || "UNKNOWN").toUpperCase(), c: EMERALD.goldBright, big: true },
        { k: "II · VERDICT", v: "SOMEHOW ALIVE", c: EMERALD.etherealBright },
        { k: "III · CONDITION", v: (data.condition || "NEEDS THERAPY").toUpperCase(), c: EMERALD.silverBright },
        { k: "IV · REALM / CITY", v: (data.city || "THE CITADEL").toUpperCase(), c: EMERALD.silverBright },
        { k: "V · EVENT", v: (data.eventName || "THE CONVERGENCE").toUpperCase(), c: EMERALD.goldBright },
        { k: "VI · DATE", v: formatDisplayDate(data.eventDate).toUpperCase(), c: EMERALD.silverBright },
        { k: "VII · SANCTUM", v: (data.venue || "CLASSIFIED").toUpperCase(), c: EMERALD.silver },
        { k: "VIII · TRAIT", v: (data.personality || "POST-CREDITS LOYALIST").toUpperCase(), c: EMERALD.ethereal },
      ]
    : [
        { k: "I · SUBJECT", v: (data.fullName || "UNKNOWN").toUpperCase(), c: EMERALD.silverBright, big: true },
        { k: "II · CLASSIFICATION", v: (data.classification || "MULTIVERSE SURVIVOR").toUpperCase(), c: EMERALD.goldBright },
        { k: "III · STATUS", v: (data.survivalStatus || "STILL ALIVE").toUpperCase(), c: EMERALD.etherealBright },
        { k: "IV · REALITY STATUS", v: (data.realityStatus || "UNSTABLE").toUpperCase(), c: EMERALD.goldBright },
        { k: "V · LOCATION", v: (data.city || "WARD UNKNOWN").toUpperCase(), c: EMERALD.silverBright },
        { k: "VI · DATE RECORDED", v: formatDisplayDate(data.eventDate).toUpperCase(), c: EMERALD.silverBright },
        { k: "VII · SITE / VENUE", v: (data.venue || "UNDISCLOSED").toUpperCase(), c: EMERALD.silver },
        { k: "VIII · ARCHETYPE", v: (data.personality || "POST-CREDITS LOYALIST").toUpperCase(), c: EMERALD.ethereal },
      ];

  let curY = ly;
  rows.forEach((r) => {
    const rh = r.big ? 92 : 70;
    if (r.big) {
      chamferRectPath(ctx, rx, curY, rw, rh - 10, 10);
      ctx.fillStyle = "rgba(18, 61, 43, 0.45)";
      ctx.fill();
      ctx.strokeStyle = EMERALD.gold;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(181,154,98,0.2)";
      ctx.fillRect(rx, curY + rh - 10, rw, 1);
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = EMERALD.gold;
    ctx.font = `700 11px ${fonts.mono}`;
    ctx.fillText(r.k, r.big ? rx + 18 : rx + 4, curY + (r.big ? 12 : 8));

    drawFittedSingleLine(ctx, r.v, r.big ? rx + 18 : rx + 4, curY + (r.big ? 64 : 46), rw - (r.big ? 36 : 8), {
      fontFamily: r.big ? fonts.serif : fonts.tech,
      weight: r.big ? 800 : 700,
      maxSize: r.big ? 36 : 23,
      minSize: 14,
      color: r.c,
    });
    curY += rh;
  });

  // Measured redacted footer line inside right column
  const redY = curY + 26;
  drawRedactedLine(
    ctx,
    ["SEALED AT ", { redact: 92 }, " BY WARDEN ", { redact: 82 }],
    rx + 4,
    redY,
    `600 12.5px ${fonts.mono}`,
    EMERALD.silverDim
  );

  // Subtle gold archive stamp over empty right flank of row III/IV
  drawGothicStamp(
    ctx,
    isFun ? "NO DIGNITY" : "VERIFIED · Ω",
    rx + rw - 110,
    ly + 240,
    8,
    EMERALD.goldBright,
    fonts,
    18,
    "rgba(8, 16, 12, 0.88)"
  );

  // BOTTOM FULL-WIDTH: Aged parchment debrief quote ribbon!
  const qy = boxY + 190;
  drawParchmentSheet(ctx, mx + 38, qy, mw - 76, 134, parchment, isFun ? "gilded" : "aged");
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(mx + 38, qy, mw - 76, 134);
  ctx.strokeStyle = "rgba(18,61,43,0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(mx + 46, qy + 8, mw - 92, 118);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.forest;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText(
    isFun ? "SWORN TESTIMONY (SLIGHTLY DRAMATIC):" : "ARCHIVED STATEMENT  ·  FIELD DEBRIEF:",
    mx + 68,
    qy + 22
  );
  drawWrappedText(
    ctx,
    `“${data.tagline?.trim() || "When the stained glass shattered at midnight, we stayed through every credit."}”`,
    mx + 68,
    qy + 48,
    mw - 136,
    30,
    2,
    { font: `italic 600 28px ${fonts.editorial}`, color: EMERALD.ink }
  );

  drawRuneStrip(ctx, 540 - 210, qy + 178, 420, false, "rgba(181,154,98,0.48)", 17, 14, 71);
  ctx.textAlign = "center";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `600 11px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  WHEN THE UNIVERSE ENDS, YOUR STORY REMAINS.  ·  FICTIONAL RECORD`,
    540,
    qy + 210
  );
}

/**
 * TEMPLATE 3 — doom-id-eclipse (PREMIUM)
 * "Rose Window Sanctum ID": Full-bleed mystical rose-window monument haloing
 * a centered circular medallion portrait inside a 12-petal emerald & gold cathedral rose window.
 */
export async function renderDoomIdEclipse(
  ctx: CanvasRenderingContext2D,
  data: SurvivorIdData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-rose-window.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.3);

  // Subtle top dark veil for header legibility
  const topV = ctx.createLinearGradient(0, 0, 0, 220);
  topV.addColorStop(0, "rgba(6,9,7,0.88)");
  topV.addColorStop(1, "rgba(6,9,7,0)");
  ctx.fillStyle = topV;
  ctx.fillRect(0, 0, BASE_WIDTH, 220);

  // Delicate architectural hairline frame (full-bleed showcase!)
  ctx.strokeStyle = "rgba(181,154,98,0.42)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 40, BASE_WIDTH - 72, BASE_HEIGHT - 96);
  drawAllFiligreeCorners(ctx, 36, 40, BASE_WIDTH - 72, BASE_HEIGHT - 96, 38, EMERALD.goldBright, 2.2);

  // Top monumental serif header
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.silver;
  ctx.font = `700 15px ${fonts.serif}`;
  ctx.fillText(
    isFun
      ? "THE DOOMSDAY ARCHIVE   ·   CHOSEN BY ACCIDENT"
      : "THE DOOMSDAY ARCHIVE   ·   SANCTUM RECORD",
    540,
    60
  );
  ctx.fillStyle = EMERALD.goldBright;
  ctx.font = `italic 600 18px ${fonts.editorial}`;
  ctx.fillText("“When the universe ends, your story remains.”", 540, 86);

  // Intricate 12-petal procedural Gothic Rose Window centered at (540, 445)
  const cx = 540, cy = 445;
  const glow = ctx.createRadialGradient(cx, cy, 80, cx, cy, 380);
  glow.addColorStop(0, "rgba(216,190,130,0.42)");
  glow.addColorStop(0.45, "rgba(23,107,70,0.48)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 420, cy - 420, 840, 840);
  ctx.restore();

  drawRoseWindowTracery(
    ctx,
    cx,
    cy,
    308,
    176,
    isFun ? "rgba(216,190,130,0.82)" : "rgba(181,154,98,0.72)",
    "rgba(162,185,138,0.52)",
    12
  );
  drawArcaneRunicRing(ctx, cx, cy, 336, "rgba(181,154,98,0.42)", 32, 13, 21);

  // Outer dashed astrolabe sweep
  ctx.save();
  ctx.setLineDash([6, 12]);
  ctx.strokeStyle = "rgba(162,185,138,0.28)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 438, 126, -0.16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Centered luminous circular medallion portrait
  const pR = 172;
  drawSovereignPortrait(ctx, photo, data.fullName, cx - pR, cy - pR, pR * 2, pR * 2, fonts, {
    shape: "circle",
    borderColor: drawAncientGoldGradient(ctx, cx - pR, cy - pR, cx + pR, cy + pR),
    borderWidth: 5,
    rimGlow: true,
    grade: "emerald",
  });

  // Subtle emerald inner jewel ring around portrait
  ctx.strokeStyle = "rgba(162,185,138,0.68)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, pR + 9, 0, Math.PI * 2);
  ctx.stroke();

  if (isFun) {
    drawWaxSeal(
      ctx,
      834,
      258,
      54,
      "gold",
      fonts,
      16,
      "100% PURE LUCK",
      "NO REGRETS*"
    );
  }

  // Smooth deep obsidian-emerald mist across lower monument
  const fade = ctx.createLinearGradient(0, 660, 0, BASE_HEIGHT);
  fade.addColorStop(0, "rgba(6,9,7,0)");
  fade.addColorStop(0.28, "rgba(6,9,7,0.82)");
  fade.addColorStop(1, "rgba(5,8,6,0.98)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 660, BASE_WIDTH, BASE_HEIGHT - 660);

  // Subtle micro classification eyebrow
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 15px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "LAST ONE STANDING IN THE GROUP CHAT"
      : `${(data.classification || "MULTIVERSE SURVIVOR").toUpperCase()}   ·   ${(data.idNumber || "DA-8429-ΩX").toUpperCase()}`,
    540,
    804
  );

  // Monumental Cinzel display name in burnished silver-to-gold gradient
  drawFittedSingleLine(
    ctx,
    (data.fullName || "UNKNOWN SURVIVOR").toUpperCase(),
    540,
    908,
    920,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 78,
      minSize: 32,
      align: "center",
      color: isFun
        ? drawAncientGoldGradient(ctx, 140, 825, 940, 916)
        : drawSilverGradient(ctx, 140, 825, 940, 916),
    }
  );

  drawSovereignDivider(ctx, 540, 932, 340, EMERALD.gold, EMERALD.emeraldGlow);

  // Status scroll pill
  const pillW = 640, pillH = 44;
  chamferRectPath(ctx, (BASE_WIDTH - pillW) / 2, 956, pillW, pillH, 12);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, 220, 956, 860, 1000)
    : drawEmeraldGradient(ctx, 220, 956, 860, 1000);
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  drawFittedSingleLine(
    ctx,
    isFun
      ? `STATUS: SOMEHOW ALIVE   ·   PANIC: ${clamp(data.panicLevel ?? 100, 0, 100)}%`
      : `STATUS: ${(data.survivalStatus || "STILL ALIVE").toUpperCase()}   ·   REALITY: ${(data.realityStatus || "UNSTABLE").toUpperCase()}`,
    540,
    979,
    pillW - 44,
    {
      fontFamily: fonts.tech,
      weight: 700,
      maxSize: 19,
      minSize: 12,
      align: "center",
      baseline: "middle",
      color: isFun ? EMERALD.obsidian : EMERALD.silverBright,
    }
  );

  // Editorial italic quote
  drawWrappedText(
    ctx,
    isFun
      ? `“${data.tagline?.trim() || "Came for a quiet evening. Left questioning the entire multiverse."}”`
      : `“${data.tagline?.trim() || "One night. One collapsing universe. A memory that survives everything."}”`,
    540,
    1022,
    780,
    30,
    2,
    {
      font: `italic 600 26px ${fonts.editorial}`,
      color: EMERALD.silver,
      align: "center",
    }
  );

  // Architectural 3-column stone plinth footer
  const ly = 1118;
  ctx.fillStyle = "rgba(181,154,98,0.34)";
  ctx.fillRect(88, ly, 904, 1.2);
  ctx.fillRect(88, ly + 92, 904, 1.2);

  const cols = [
    { k: "LOCATION", v: (data.city || "UNKNOWN").toUpperCase(), x: 88, w: 300 },
    { k: "SANCTUM / VENUE", v: (data.venue || data.eventName || "ZERO HOUR").toUpperCase(), x: 390, w: 300 },
    { k: isFun ? "CONDITION" : "DATE INSCRIBED", v: isFun ? (data.condition || "NEEDS THERAPY").toUpperCase() : formatDisplayDate(data.eventDate).toUpperCase(), x: 692, w: 300 },
  ];
  cols.forEach((c, idx) => {
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = EMERALD.gold;
    ctx.font = `700 11px ${fonts.mono}`;
    ctx.fillText(c.k, c.x + c.w / 2, ly + 18);
    drawFittedSingleLine(ctx, c.v, c.x + c.w / 2, ly + 66, c.w - 28, {
      fontFamily: fonts.serif,
      weight: 700,
      maxSize: 19,
      minSize: 12,
      align: "center",
      color: EMERALD.silverBright,
    });
    if (idx < 2) {
      ctx.fillStyle = "rgba(181,154,98,0.28)";
      ctx.fillRect(c.x + c.w, ly + 18, 1.2, 56);
    }
  });

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(162,185,138,0.6)";
  ctx.font = `600 11px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  ORIGINAL FICTIONAL COLLECTIBLE  ·  NOT AN OFFICIAL ID`,
    540,
    1236
  );
  drawSubtleScanlines(ctx, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0.03, 5);
}
