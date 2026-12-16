import { BRAND } from "@/config/brand";
import { clamp, formatDisplayDate } from "@/lib/utils";
import type { ClassifiedReportData, DesignStyle } from "@/types";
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
  drawGothicStamp,
  drawHarmonicWaveform,
  drawHexRivet,
  drawOctagramWard,
  drawPatinaPlate,
  drawPhotoCorner,
  drawRedactedLine,
  drawRuneStrip,
  drawSilverGradient,
  drawSovereignDivider,
  drawSovereignPortrait,
  drawSubtleScanlines,
  drawWaxSeal,
  EMERALD,
} from "../doomsday-primitives";

/**
 * TEMPLATE 10 — doom-dos-gov
 * "Sovereign Classified File": Ultra-sophisticated dark emerald-charcoal intelligence
 * folder over the double-exposure hooded cloak gothic hall, featuring a brass-trimmed
 * tab, silver ruled table, measured redactions, runic margin, and ancient gold wax seal.
 */
export async function renderDoomDosGov(
  ctx: CanvasRenderingContext2D,
  data: ClassifiedReportData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, metal, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-cloaked-hall.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.42);
  ctx.fillStyle = "rgba(6,9,7,0.42)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const fx = 62, fy = 112, fw = BASE_WIDTH - 124, fh = BASE_HEIGHT - 178;

  // Stepped top-left brass-trimmed emerald archive folder tab
  chamferRectPath(ctx, fx, 54, 412, 68, [16, 24, 0, 0]);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, fx, 54, fx + 412, 122)
    : EMERALD.forest;
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = isFun ? EMERALD.obsidian : EMERALD.goldBright;
  ctx.font = `700 16px ${fonts.mono}`;
  ctx.fillText(`FILE // ${(data.caseCode || "ARC-094-Ω").toUpperCase()}`, fx + 28, 86);

  // Subtle top-right tiny incidental security indicator outside tab
  ctx.fillStyle = EMERALD.warnDot;
  ctx.beginPath(); ctx.arc(fx + fw - 178, 86, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.silver;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("EYES ONLY · SEAL Ω", fx + fw - 12, 86);

  // Main sophisticated dark obsidian-emerald folio body
  drawPatinaPlate(ctx, fx, fy, fw, fh, [0, 18, 18, 18], metal, {
    alpha: 0.92,
    borderColor: drawSilverGradient(ctx, fx, fy, fx + fw, fy + fh),
    borderWidth: 2.2,
  });

  // Inner fine ancient-gold frame
  chamferRectPath(ctx, fx + 12, fy + 12, fw - 24, fh - 24, 12);
  ctx.strokeStyle = "rgba(181,154,98,0.42)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Left vertical emerald runic security margin (replaces red-black hazard stripes!)
  ctx.fillStyle = "rgba(18,61,43,0.45)";
  ctx.fillRect(fx + 14, fy + 14, 34, fh - 28);
  drawRuneStrip(ctx, fx + 31, fy + 76, fh - 152, true, "rgba(181,154,98,0.58)", 22, 14, 53);

  const ix = fx + 68, iw = fw - 102;

  // Embossed forest-green & gold classification strip
  chamferRectPath(ctx, ix, fy + 28, iw, 48, 8);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, ix, fy + 28, ix + iw, fy + 76)
    : drawEmeraldGradient(ctx, ix, fy + 28, ix + iw, fy + 76);
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  drawFittedSingleLine(
    ctx,
    isFun
      ? "MOST CONFIDENTIAL  ·  DO NOT READ WITHOUT TEA  ·  FICTIONAL"
      : "TOP SECRET  ·  SOVEREIGN ARCHIVE  ·  CLEARANCE LEVEL Ω",
    ix + iw / 2,
    fy + 53,
    iw - 36,
    {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 16,
      minSize: 11,
      align: "center",
      baseline: "middle",
      color: isFun ? EMERALD.obsidian : EMERALD.silverBright,
    }
  );

  // Title + Right silver-cornered portrait
  const headY = fy + 102;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 12.5px ${fonts.mono}`;
  ctx.fillText("THE DOOMSDAY ARCHIVE  ·  CHANCELLERY ANOMALY DESK", ix, headY);

  drawFittedSingleLine(ctx, "DOOMSDAY", ix, headY + 80, iw - 234, {
    fontFamily: fonts.serif,
    weight: 800,
    maxSize: 64,
    minSize: 38,
    color: drawSilverGradient(ctx, ix, headY + 20, ix + 580, headY + 84),
  });
  drawFittedSingleLine(
    ctx,
    isFun ? "CRISIS DOSSIER" : "INCIDENT REPORT",
    ix,
    headY + 138,
    iw - 234,
    {
      fontFamily: fonts.serif,
      weight: 700,
      maxSize: 44,
      minSize: 26,
      color: EMERALD.goldBright,
    }
  );

  ctx.fillStyle = EMERALD.silverDim;
  ctx.font = `600 12px ${fonts.mono}`;
  ctx.fillText(
    `INSCRIBED: ${formatDisplayDate(data.eventDate).toUpperCase()}   ·   STATUS: DECLASSIFIED`,
    ix,
    headY + 162
  );

  // Right portrait with antique gold photo corners
  const px = ix + iw - 200, py = headY, pSize = 196;
  drawSovereignPortrait(ctx, photo, data.subjectName, px, py, pSize, pSize, fonts, {
    shape: "rect",
    borderColor: EMERALD.silver,
    borderWidth: 2,
    scanlines: !isFun,
    grade: "emerald",
  });
  drawPhotoCorner(ctx, px, py, 20, "tl", EMERALD.goldBright);
  drawPhotoCorner(ctx, px + pSize, py, 20, "tr", EMERALD.goldBright);
  drawPhotoCorner(ctx, px + pSize, py + pSize, 20, "br", EMERALD.goldBright);
  drawPhotoCorner(ctx, px, py + pSize, 20, "bl", EMERALD.goldBright);

  // Tilted ancient-gold stamp overlapping lower-left edge of portrait
  drawGothicStamp(
    ctx,
    isFun ? "COOKED" : "SEALED · Ω",
    px + 8,
    py + pSize - 18,
    -14,
    EMERALD.goldBright,
    fonts,
    20,
    "rgba(8, 16, 12, 0.9)"
  );

  // Refined Ruled Archival Data Table
  const ty = headY + 216;
  const dmgLevel = (data.damageLevel || "CRITICAL").toUpperCase();
  const tlStatus = (data.timelineStatus || "CORRUPTED").toUpperCase();
  const opEvent =
    data.eventName &&
    data.eventName.toUpperCase() !== (data.classification || "").toUpperCase()
      ? data.eventName
      : "MIDNIGHT CONVERGENCE";

  const tableRows = [
    { k: "FILE REFERENCE", v: (data.caseCode || "ARC-094-Ω").toUpperCase(), c: EMERALD.silverBright },
    { k: "SUBJECT", v: (data.subjectName || "REDACTED").toUpperCase(), c: EMERALD.goldBright, bold: true },
    { k: "LOCATION", v: (data.city || "UNDISCLOSED").toUpperCase(), c: EMERALD.silverBright },
    { k: "INCIDENT", v: (data.classification || "REALITY COLLAPSE").toUpperCase(), c: EMERALD.etherealBright },
    { k: "OPERATION", v: opEvent.toUpperCase(), c: EMERALD.silver },
    { k: "DAMAGE LEVEL", v: `${dmgLevel}  (${clamp(data.damagePercent, 0, 100)}%)`, c: EMERALD.goldBright },
    { k: "TIMELINE", v: tlStatus, c: EMERALD.etherealBright },
    { k: "CURRENT STATUS", v: (data.currentStatus || "MENTALLY UNAVAILABLE").toUpperCase(), c: EMERALD.silverBright },
    { k: "SURVIVABILITY", v: (data.survivalStatus || "UNKNOWN").toUpperCase(), c: EMERALD.gold },
  ];

  const rowH = 49;
  const keyW = 236;
  ctx.strokeStyle = "rgba(181,154,98,0.48)";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(ix, ty, iw, rowH * tableRows.length);

  tableRows.forEach((r, i) => {
    const ry = ty + i * rowH;
    ctx.fillStyle = i % 2 === 0 ? "rgba(18,61,43,0.18)" : "rgba(8,12,10,0.55)";
    ctx.fillRect(ix, ry, iw, rowH);
    ctx.fillStyle = "rgba(208,208,197,0.14)";
    ctx.fillRect(ix, ry + rowH, iw, 1);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = EMERALD.ethereal;
    ctx.font = `700 12px ${fonts.mono}`;
    ctx.fillText(r.k, ix + 18, ry + rowH / 2);

    drawFittedSingleLine(ctx, r.v, ix + keyW + 20, ry + rowH / 2 + 1, iw - keyW - 38, {
      fontFamily: r.bold ? fonts.serif : fonts.mono,
      weight: 700,
      maxSize: r.bold ? 22 : 16.5,
      minSize: 11,
      baseline: "middle",
      color: r.c,
    });
  });
  ctx.fillStyle = "rgba(181,154,98,0.38)";
  ctx.fillRect(ix + keyW, ty, 1.2, rowH * tableRows.length);

  // Exact pixel-measured redacted summary paragraph
  const redY = ty + rowH * tableRows.length + 22;
  ctx.fillStyle = "rgba(6,10,8,0.86)";
  ctx.fillRect(ix, redY, iw, 88);
  ctx.strokeStyle = "rgba(162,185,138,0.3)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(ix, redY, iw, 88);

  const redFont = `600 14px ${fonts.mono}`;
  if (isFun) {
    drawRedactedLine(
      ctx,
      ["SUMMARY: At ", { redact: 54 }, " hrs, subject beheld ", { redact: 148 }, " and surrendered"],
      ix + 18,
      redY + 28,
      redFont,
      EMERALD.silver
    );
    drawRedactedLine(
      ctx,
      ["all composure. Council marked them ", { redact: 164 }, " until further notice."],
      ix + 18,
      redY + 60,
      redFont,
      EMERALD.silver
    );
  } else {
    drawRedactedLine(
      ctx,
      ["SUMMARY: At ", { redact: 54 }, " hrs, subject witnessed ", { redact: 138 }, " inducing"],
      ix + 18,
      redY + 28,
      redFont,
      EMERALD.silver
    );
    drawRedactedLine(
      ctx,
      ["severe timeline drift. Wardens sealed ", { redact: 156 }, " pending decree."],
      ix + 18,
      redY + 60,
      redFont,
      EMERALD.silver
    );
  }

  // Final Remarks plaque + Ancient Gold Wax Seal
  const remY = redY + 108;
  chamferRectPath(ctx, ix, remY, iw - 186, 132, 10);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, ix, remY, ix + iw - 186, remY + 132)
    : "rgba(18,61,43,0.32)";
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = isFun ? EMERALD.obsidian : EMERALD.goldBright;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("FINAL REMARKS:", ix + 22, remY + 18);
  drawWrappedText(
    ctx,
    `“${data.personalComment?.trim() || "No further questions."}”`,
    ix + 22,
    remY + 46,
    iw - 230,
    32,
    2,
    {
      font: `italic 700 28px ${fonts.editorial}`,
      color: isFun ? EMERALD.ink : EMERALD.silverBright,
    }
  );

  drawWaxSeal(
    ctx,
    ix + iw - 86,
    remY + 52,
    52,
    "gold",
    fonts,
    -12,
    "DOOMSDAY ARCHIVE",
    "CLASSIFIED FILE",
    true
  );

  // Bottom authorization & disclaimer
  const sigY = remY + 156;
  ctx.fillStyle = "rgba(181,154,98,0.45)";
  ctx.fillRect(ix, sigY + 16, 290, 1.2);
  ctx.textAlign = "left";
  ctx.fillStyle = EMERALD.silverDim;
  ctx.font = `600 10.5px ${fonts.mono}`;
  ctx.fillText("SEALED BY: SOVEREIGN ARCHIVE (FICTIONAL)", ix, sigY + 24);
  ctx.textAlign = "right";
  ctx.fillText(`${BRAND.name.toUpperCase()} · ENTERTAINMENT DOCUMENT`, ix + iw, sigY + 24);
}

/**
 * TEMPLATE 11 — doom-dos-containment
 * "Dimensional Ward Monitor": Mystical emerald-and-silver containment HUD framing
 * the swirling emerald black-hole portal with octagram runic ward rings, radial arc,
 * and four flanking telemetry pods.
 */
export async function renderDoomDosContainment(
  ctx: CanvasRenderingContext2D,
  data: ClassifiedReportData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, metal, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-emerald-rift.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
  ctx.fillStyle = "rgba(6,10,8,0.34)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Outer octagonal-cornered perimeter HUD
  const pad = 38;
  ctx.strokeStyle = "rgba(181,154,98,0.42)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, BASE_WIDTH - pad * 2, BASE_HEIGHT - 96);
  drawAllFiligreeCorners(ctx, pad, pad, BASE_WIDTH - pad * 2, BASE_HEIGHT - 96, 32, EMERALD.goldBright, 2.2);

  // Left & right vertical degree tick rulers + runic accents
  ctx.strokeStyle = "rgba(162,185,138,0.4)";
  for (let y = 260; y <= 980; y += 30) {
    const major = y % 120 === 0;
    ctx.lineWidth = major ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(pad, y); ctx.lineTo(pad + (major ? 18 : 9), y);
    ctx.moveTo(BASE_WIDTH - pad, y); ctx.lineTo(BASE_WIDTH - pad - (major ? 18 : 9), y);
    ctx.stroke();
  }

  // Top emerald-glass warning header bar
  const bw = 920;
  chamferRectPath(ctx, (BASE_WIDTH - bw) / 2, 62, bw, 48, 12);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, 80, 62, 1000, 110)
    : drawEmeraldGradient(ctx, 80, 62, 1000, 110);
  ctx.fill();
  ctx.strokeStyle = EMERALD.gold;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Single tiny incidental crimson alert dot left & right
  ctx.fillStyle = isFun ? EMERALD.obsidian : EMERALD.warnDot;
  ctx.beginPath(); ctx.arc(116, 86, 4.5, 0, Math.PI * 2); ctx.arc(BASE_WIDTH - 116, 86, 4.5, 0, Math.PI * 2); ctx.fill();

  drawFittedSingleLine(
    ctx,
    isFun
      ? "WARD BREACH  ·  LEVEL: AUDIENCE CRYING"
      : "REALITY-CONTAINMENT REPORT  ·  WARD BREACH",
    540,
    87,
    740,
    {
      fontFamily: fonts.serif,
      weight: 700,
      maxSize: 20,
      minSize: 12,
      align: "center",
      baseline: "middle",
      color: isFun ? EMERALD.obsidian : EMERALD.silverBright,
    }
  );

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText(
    `THE DOOMSDAY ARCHIVE  ·  DIMENSIONAL WARD  ·  ${(data.caseCode || "ARC-094-Ω").toUpperCase()}`,
    540,
    130
  );

  // Central Concentric Arcane Containment Ring (540, 518)
  const cx = 540, cy = 518;
  const dmg = clamp(data.damagePercent, 0, 100);

  drawOctagramWard(ctx, cx, cy, 272, "rgba(181,154,98,0.28)", 1.4);
  drawArcaneRunicRing(ctx, cx, cy, 256, "rgba(162,185,138,0.52)", 30, 13, 47);

  drawArcaneAstrolabe(
    ctx,
    cx,
    cy,
    202,
    24,
    dmg,
    "rgba(255,255,255,0.07)",
    drawEmeraldGoldGradient(ctx, cx - 210, cy - 210, cx + 210, cy + 210),
    EMERALD.gold,
    40
  );

  if (photo) {
    drawSovereignPortrait(ctx, photo, data.subjectName, cx - 150, cy - 150, 300, 300, fonts, {
      shape: "circle",
      borderColor: EMERALD.goldBright,
      borderWidth: 3.5,
      rimGlow: true,
      scanlines: !isFun,
      grade: "emerald",
    });
    chamferRectPath(ctx, cx - 116, cy + 122, 232, 46, 10);
    ctx.fillStyle = EMERALD.obsidian;
    ctx.fill();
    ctx.strokeStyle = EMERALD.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawFittedSingleLine(ctx, `DAMAGE · ${dmg}%`, cx, cy + 146, 200, {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 24,
      minSize: 16,
      align: "center",
      baseline: "middle",
      color: EMERALD.goldBright,
    });
  } else {
    ctx.fillStyle = "rgba(8,12,10,0.74)";
    ctx.beginPath(); ctx.arc(cx, cy, 152, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = EMERALD.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = EMERALD.ethereal;
    ctx.font = `700 13px ${fonts.mono}`;
    ctx.fillText("DAMAGE LEVEL", cx, cy - 58);
    ctx.fillStyle = drawSilverGradient(ctx, cx - 100, cy - 40, cx + 100, cy + 50);
    ctx.font = `800 92px ${fonts.serif}`;
    ctx.fillText(`${dmg}%`, cx, cy + 4);
    ctx.fillStyle = EMERALD.goldBright;
    ctx.font = `700 16px ${fonts.tech}`;
    ctx.fillText((data.damageLevel || "CRITICAL").toUpperCase(), cx, cy + 66);
  }

  // 4 Floating Gunmetal-and-Gold Telemetry Pods
  const pods = [
    { x: 74, y: 204, k: "CLASSIFICATION", v: (data.classification || "REALITY COLLAPSE").toUpperCase(), c: EMERALD.goldBright },
    { x: 756, y: 204, k: "TIMELINE", v: (data.timelineStatus || "CORRUPTED").toUpperCase(), c: EMERALD.etherealBright },
    { x: 74, y: 744, k: "REALM / CITY", v: (data.city || "UNDISCLOSED").toUpperCase(), c: EMERALD.silverBright },
    { x: 756, y: 744, k: isFun ? "CHILL LEVEL" : "SURVIVABILITY", v: isFun ? "BANISHED" : (data.survivalStatus || "UNKNOWN").toUpperCase(), c: EMERALD.goldBright },
  ];
  pods.forEach((p) => {
    drawPatinaPlate(ctx, p.x, p.y, 250, 92, 12, metal, {
      alpha: 0.9,
      borderColor: "rgba(181,154,98,0.52)",
      borderWidth: 1.6,
    });
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x, p.y + 18, 3.5, 56);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = EMERALD.silverDim;
    ctx.font = `700 10.5px ${fonts.mono}`;
    ctx.fillText(p.k, p.x + 18, p.y + 16);
    drawFittedSingleLine(ctx, p.v, p.x + 18, p.y + 64, 214, {
      fontFamily: fonts.tech,
      weight: 700,
      maxSize: 21,
      minSize: 12,
      color: p.c,
    });
  });

  // Bottom Obsidian-Glass Subject Slab
  const sy = 882;
  drawPatinaPlate(ctx, 74, sy, 932, 344, 18, metal, {
    alpha: 0.92,
    borderColor: drawAncientGoldGradient(ctx, 74, sy, 1006, sy + 344),
    borderWidth: 2.2,
  });

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.gold;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("PRIMARY SUBJECT", 108, sy + 28);
  drawFittedSingleLine(
    ctx,
    (data.subjectName || "REDACTED").toUpperCase(),
    108,
    sy + 108,
    600,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 56,
      minSize: 26,
      color: drawSilverGradient(ctx, 108, sy + 46, 700, sy + 114),
    }
  );

  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.silverDim;
  ctx.font = `700 11px ${fonts.mono}`;
  ctx.fillText("DATE RECORDED", 972, sy + 28);
  ctx.fillStyle = EMERALD.silverBright;
  ctx.font = `700 18px ${fonts.mono}`;
  ctx.fillText(formatDisplayDate(data.eventDate).toUpperCase(), 972, sy + 48);

  ctx.fillStyle = EMERALD.silverDim;
  ctx.font = `700 11px ${fonts.mono}`;
  ctx.fillText("DAMAGE CLASS", 972, sy + 88);
  ctx.fillStyle = EMERALD.goldBright;
  ctx.font = `700 20px ${fonts.tech}`;
  ctx.fillText((data.damageLevel || "CRITICAL").toUpperCase(), 972, sy + 108);

  drawSovereignDivider(ctx, 540, sy + 148, 430, EMERALD.gold, EMERALD.emeraldGlow);

  ctx.textAlign = "left";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText(
    `INCIDENT: ${(data.eventName || "THE CONVERGENCE").toUpperCase()}   ·   STATUS: ${(data.currentStatus || "MENTALLY UNAVAILABLE").toUpperCase()}`,
    108,
    sy + 174
  );

  ctx.fillStyle = EMERALD.gold;
  ctx.fillText("FINAL REMARKS · INTERCEPTED:", 108, sy + 212);
  drawWrappedText(
    ctx,
    `“${data.personalComment?.trim() || "No further questions."}”`,
    108,
    sy + 240,
    864,
    34,
    2,
    { font: `italic 700 30px ${fonts.editorial}`, color: EMERALD.silverBright }
  );

  if (isFun) {
    drawGothicStamp(
      ctx,
      "SEND SNACKS",
      540,
      820,
      -4,
      EMERALD.obsidian,
      fonts,
      20,
      EMERALD.goldBright
    );
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(162,185,138,0.58)";
  ctx.font = `600 10.5px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  FICTIONAL CONTAINMENT ARCHIVE  ·  NOT OFFICIAL`,
    540,
    1256
  );
  drawSubtleScanlines(ctx, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0.06, 4);
}

/**
 * TEMPLATE 12 — doom-dos-transmission (PREMIUM)
 * "Ethereal Intercept Archive": Regal astral transmission folio over glowing
 * emerald stained glass, pairing a softly refracted Cinzel headline with a
 * decaying emerald-gold harmonic waveform and editorial transcript.
 */
export async function renderDoomDosTransmission(
  ctx: CanvasRenderingContext2D,
  data: ClassifiedReportData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const [bg, metal, photo] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-stained-glass.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) {
    ctx.save();
    ctx.globalAlpha = 0.65;
    drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.35);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(6,10,8,0.56)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Refined Dual-Band Metallic Forest & Gold Header Bar
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, 0, 0, BASE_WIDTH, 76)
    : drawEmeraldGradient(ctx, 0, 0, BASE_WIDTH, 76);
  ctx.fillRect(0, 0, BASE_WIDTH, 76);
  ctx.fillStyle = EMERALD.gold;
  ctx.fillRect(0, 76, BASE_WIDTH, 2.5);
  ctx.fillStyle = "rgba(6,10,8,0.92)";
  ctx.fillRect(0, 78.5, BASE_WIDTH, 42);
  ctx.fillStyle = "rgba(181,154,98,0.35)";
  ctx.fillRect(0, 120.5, BASE_WIDTH, 1);

  drawFittedSingleLine(
    ctx,
    isFun
      ? "ASTRAL BROADCAST   ·   THIS IS NOT A DRILL"
      : "ARCHIVAL INTERCEPT   ·   FINAL TRANSMISSION",
    540,
    39,
    980,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 32,
      minSize: 18,
      align: "center",
      baseline: "middle",
      color: isFun ? EMERALD.obsidian : EMERALD.silverBright,
    }
  );

  // Tiny incidental crimson REC dot
  ctx.fillStyle = EMERALD.warnDot;
  ctx.beginPath(); ctx.arc(54, 99, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = EMERALD.silver;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText("REC", 68, 100);
  ctx.textAlign = "center";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.fillText(
    `THE DOOMSDAY ARCHIVE  ·  FREQ 108.4 MHz  ·  ${(data.caseCode || "ARC-094-Ω").toUpperCase()}`,
    540,
    100
  );
  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.etherealBright;
  ctx.fillText(isFun ? "BAT: 2% · TEARS: YES" : "T-00:00:00", BASE_WIDTH - 52, 100);

  // Luminous Refracted Cinzel Serif Headline (ethereal green & ancient gold double refraction — NO red glitch!)
  ctx.save();
  ctx.font = `800 96px ${fonts.serif}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(23, 107, 70, 0.72)";
  ctx.fillText("SIGNAL LOST", 535, 278);
  ctx.fillStyle = "rgba(181, 154, 98, 0.58)";
  ctx.fillText("SIGNAL LOST", 545, 280);
  ctx.shadowColor = "rgba(162, 185, 138, 0.45)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = drawSilverGradient(ctx, 180, 190, 900, 290);
  ctx.fillText("SIGNAL LOST", 540, 279);
  ctx.restore();

  drawSovereignDivider(ctx, 540, 304, 340, EMERALD.gold, EMERALD.emeraldGlow);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.font = isFun
    ? `italic 700 22px ${fonts.editorial}`
    : `600 15px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "“I am not recovering from that ending. Send royal backup.”"
      : `INTERCEPTED ${formatDisplayDate(data.eventDate).toUpperCase()}  ·  TIMELINE: ${(data.timelineStatus || "CORRUPTED").toUpperCase()}`,
    540,
    324
  );

  // Ornate Wide Harmonic Waveform Console
  const ox = 56, oy = 384, ow = BASE_WIDTH - 112, oh = 242;
  drawPatinaPlate(ctx, ox, oy, ow, oh, 14, metal, {
    alpha: 0.88,
    borderColor: "rgba(181,154,98,0.52)",
    borderWidth: 1.8,
  });
  drawAllFiligreeCorners(ctx, ox + 8, oy + 8, ow - 16, oh - 16, 18, EMERALD.gold, 1.3);

  ctx.textAlign = "left";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `600 11.5px ${fonts.mono}`;
  ctx.fillText("AETHER CHANNEL I  ·  HARMONIC DECAY", ox + 26, oy + 18);
  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.goldBright;
  ctx.fillText(`RESONANCE LOSS: ${clamp(data.damagePercent, 0, 100)}%`, ox + ow - 26, oy + 18);

  drawHarmonicWaveform(
    ctx,
    ox + 22,
    oy + 44,
    ow - 44,
    162,
    EMERALD.etherealBright,
    EMERALD.gold,
    data.damagePercent + 42
  );

  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD.gold;
  ctx.font = `700 11px ${fonts.mono}`;
  ctx.fillText("SILENCE →", ox + ow - 26, oy + oh - 22);

  // Two-Column Dark-Glass Editorial Transcript
  const tx = 56, ty = 660, tw = BASE_WIDTH - 112, th = 458;
  drawPatinaPlate(ctx, tx, ty, tw, th, 16, metal, {
    alpha: 0.92,
    borderColor: "rgba(208,208,197,0.36)",
    borderWidth: 1.8,
  });

  // Left: Pointed-Arch Subject Portrait + Origin + Damage
  const pw = 236, ph = 264;
  drawSovereignPortrait(ctx, photo, data.subjectName, tx + 30, ty + 28, pw, ph, fonts, {
    shape: "arch",
    archH: 92,
    borderColor: EMERALD.gold,
    borderWidth: 2.5,
    innerBorderColor: "rgba(162,185,138,0.45)",
    rimGlow: true,
    grade: "emerald",
  });

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.gold;
  ctx.font = `700 10.5px ${fonts.mono}`;
  ctx.fillText("ORIGIN", tx + 30, ty + 310);
  drawFittedSingleLine(ctx, (data.city || "UNKNOWN").toUpperCase(), tx + 30, ty + 342, pw, {
    fontFamily: fonts.tech,
    weight: 700,
    maxSize: 19,
    minSize: 12,
    color: EMERALD.silverBright,
  });

  ctx.fillStyle = EMERALD.gold;
  ctx.font = `700 10.5px ${fonts.mono}`;
  ctx.fillText("DAMAGE READING", tx + 30, ty + 364);
  ctx.fillStyle = EMERALD.goldBright;
  ctx.font = `800 38px ${fonts.serif}`;
  ctx.fillText(`${clamp(data.damagePercent, 0, 100)}%`, tx + 30, ty + 382);

  // Right: Monospaced Header Ledger + Sweeping Italic Final Message
  const rx = tx + pw + 60, rw = tw - pw - 90;
  const headers = [
    ["FROM", (data.subjectName || "UNKNOWN").toUpperCase(), EMERALD.goldBright],
    ["RE", (data.eventName || "THE CONVERGENCE").toUpperCase(), EMERALD.silverBright],
    ["CLASS", (data.classification || "REALITY COLLAPSE").toUpperCase(), EMERALD.etherealBright],
    ["STATUS", (data.currentStatus || "MENTALLY UNAVAILABLE").toUpperCase(), EMERALD.silver],
    ["SURVIVABILITY", (data.survivalStatus || "UNKNOWN").toUpperCase(), EMERALD.gold],
  ];
  headers.forEach(([k, v, c], i) => {
    const yy = ty + 34 + i * 38;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = EMERALD.silverDim;
    ctx.font = `700 12px ${fonts.mono}`;
    ctx.fillText(`${k}:`, rx, yy + 10);
    drawFittedSingleLine(ctx, v, rx + 132, yy + 10, rw - 134, {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 15,
      minSize: 10.5,
      baseline: "middle",
      color: c,
    });
  });

  drawSovereignDivider(ctx, rx + rw / 2, ty + 240, rw / 2, EMERALD.gold, EMERALD.emerald);

  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.gold;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText(
    isFun ? "FINAL TRANSCRIPT (EMOTIONALLY SHATTERED):" : "FINAL RECORDED MESSAGE:",
    rx,
    ty + 266
  );

  drawWrappedText(
    ctx,
    `“${data.personalComment?.trim() || "No further questions."}”`,
    rx,
    ty + 298,
    rw,
    44,
    3,
    {
      font: `italic 700 38px ${fonts.editorial}`,
      color: EMERALD.silverBright,
    }
  );

  // Engraved Ancient-Gold END OF TRANSMISSION bar
  const ey = 1152;
  chamferRectPath(ctx, 56, ey, BASE_WIDTH - 112, 54, 10);
  ctx.fillStyle = drawAncientGoldGradient(ctx, 56, ey, BASE_WIDTH - 56, ey + 54);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = EMERALD.obsidian;
  ctx.font = `800 19px ${fonts.serif}`;
  ctx.fillText("◆   END OF TRANSMISSION   ◆", 540, ey + 28);

  drawRuneStrip(ctx, 64, ey + 78, 250, false, "rgba(181,154,98,0.52)", 12, 13, 99);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(162,185,138,0.58)";
  ctx.font = `600 10.5px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  FICTIONAL BROADCAST ARCHIVE  ·  ENTERTAINMENT ONLY`,
    BASE_WIDTH - 56,
    ey + 78
  );

  drawHexRivet(ctx, 76, ey + 27, 6, EMERALD.obsidian);
  drawHexRivet(ctx, BASE_WIDTH - 76, ey + 27, 6, EMERALD.obsidian);
  drawSubtleScanlines(ctx, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0.07, 4);
}
