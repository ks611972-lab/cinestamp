import { BRAND } from "@/config/brand";
import { formatDisplayDate } from "@/lib/utils";
import type { DesignStyle, LastSquadStandingData, SquadMember } from "@/types";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  type CanvasFonts,
  drawCoverImage,
  drawFittedSingleLine,
  loadImageCached,
} from "../primitives";
import {
  chamferRectPath,
  drawAllFiligreeCorners,
  drawAncientGoldGradient,
  drawArcaneRunicRing,
  drawEmeraldGradient,
  drawGothicStamp,
  drawHexRivet,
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
  gothicArchPath,
} from "../doomsday-primitives";

const ROMAN = ["I", "II", "III", "IV", "V"];

function normalizeMembers(members: SquadMember[]): SquadMember[] {
  const valid = members.filter((m) => m.name.trim()).slice(0, 5);
  if (valid.length > 0) return valid;
  return [
    { name: "MEERA", role: "THE PLANNER" },
    { name: "KABIR", role: "THE PANIC BUTTON" },
    { name: "TARA", role: "THE LAST BRAIN CELL" },
  ];
}

/**
 * TEMPLATE 7 — doom-sq-poster
 * "Cathedral Ensemble Poster": Prestige theatrical one-sheet set inside a grand
 * emerald-lit gothic sanctuary. Frames a panoramic group photo in a monumental
 * pointed arch, OR interlocking gothic lancet stained-glass windows when
 * individual member portraits are supplied without a group photo.
 */
export async function renderDoomSqPoster(
  ctx: CanvasRenderingContext2D,
  data: LastSquadStandingData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const members = normalizeMembers(data.members);
  const [bg, groupPhoto, ...memberPhotos] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-throne-room.jpg"),
    loadImageCached(data.photoDataUrl),
    ...members.map((m) => loadImageCached(m.photoDataUrl)),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.25);

  // Subtle top dark veil for theatrical billing line
  const topV = ctx.createLinearGradient(0, 0, 0, 220);
  topV.addColorStop(0, "rgba(6,9,7,0.9)");
  topV.addColorStop(1, "rgba(6,9,7,0)");
  ctx.fillStyle = topV;
  ctx.fillRect(0, 0, BASE_WIDTH, 220);

  // Refined outer gold hairline poster frame
  ctx.strokeStyle = "rgba(181,154,98,0.44)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 36, BASE_WIDTH - 64, BASE_HEIGHT - 88);
  drawAllFiligreeCorners(ctx, 32, 36, BASE_WIDTH - 64, BASE_HEIGHT - 88, 34, EMERALD.gold, 2);

  // Top studio-style eyebrow & spaced cast names
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "THE DOOMSDAY ARCHIVE   ·   THE FELLOWSHIP OF ZERO PLANS"
      : "THE DOOMSDAY ARCHIVE   ·   ONE NIGHT. ONE COLLAPSING UNIVERSE.",
    540,
    56
  );

  const castRow = members.map((m) => m.name.toUpperCase()).join("    ◆    ");
  drawFittedSingleLine(ctx, castRow, 540, 108, 940, {
    fontFamily: fonts.serif,
    weight: 700,
    maxSize: 19,
    minSize: 12,
    align: "center",
    color: EMERALD.goldBright,
  });

  // HERO PHOTO COMPOSITION (y = 148 .. 728)
  const hasAnyIndividual = memberPhotos.some(Boolean);
  const hy = 152, hh = 574;

  if (groupPhoto) {
    // Monumental pointed gothic sanctuary arch framing the group photo
    const hx = 92, hw = BASE_WIDTH - 184;
    ctx.save();
    ctx.shadowColor = "rgba(23,107,70,0.48)";
    ctx.shadowBlur = 46;
    drawSovereignPortrait(ctx, groupPhoto, data.groupName, hx, hy, hw, hh, fonts, {
      shape: "arch",
      archH: 196,
      borderColor: drawAncientGoldGradient(ctx, hx, hy, hx + hw, hy + hh),
      borderWidth: 4,
      innerBorderColor: "rgba(162,185,138,0.48)",
      rimGlow: true,
      alignY: 0.36,
      grade: "emerald",
    });
    ctx.restore();

    // Keystone quatrefoil perched atop the arch apex
    drawQuatrefoil(ctx, 540, hy + 4, 20, EMERALD.goldBright, EMERALD.forestDeep, 2);

    // Smooth atmospheric blend into dark lower typography zone
    const blend = ctx.createLinearGradient(0, hy + hh - 190, 0, hy + hh + 20);
    blend.addColorStop(0, "rgba(8,11,9,0)");
    blend.addColorStop(1, "rgba(8,11,9,0.98)");
    ctx.fillStyle = blend;
    ctx.fillRect(hx - 4, hy + hh - 190, hw + 8, 212);
  } else {
    // Interlocking pointed Gothic lancet stained-glass portrait windows (1–5 members!)
    const hx = 68, hw = BASE_WIDTH - 136;
    const count = members.length;
    const gap = count >= 5 ? 10 : 16;
    const colW = (hw - gap * (count - 1)) / count;

    members.forEach((m, i) => {
      const x = hx + i * (colW + gap);
      const isCenter = count >= 3 && i === Math.floor(count / 2);
      const yOff = isCenter ? -18 : count === 5 && (i === 0 || i === 4) ? 20 : 6;
      const curY = hy + yOff;
      const curH = hh - yOff;

      drawSovereignPortrait(
        ctx,
        hasAnyIndividual ? memberPhotos[i] : null,
        m.name,
        x,
        curY,
        colW,
        curH,
        fonts,
        {
          shape: "arch",
          archH: Math.min(148, colW * 0.72),
          borderColor: isCenter
            ? drawAncientGoldGradient(ctx, x, curY, x + colW, curY + curH)
            : EMERALD.gold,
          borderWidth: isCenter ? 3.5 : 2.4,
          innerBorderColor: "rgba(162,185,138,0.4)",
          rimGlow: true,
          alignY: 0.34,
          grade: "emerald",
        }
      );
    });

    const blend = ctx.createLinearGradient(0, hy + hh - 170, 0, hy + hh + 20);
    blend.addColorStop(0, "rgba(8,11,9,0)");
    blend.addColorStop(1, "rgba(8,11,9,0.98)");
    ctx.fillStyle = blend;
    ctx.fillRect(0, hy + hh - 170, BASE_WIDTH, 190);
  }

  // Deep dramatic emerald-obsidian floor for monumental title
  const floor = ctx.createLinearGradient(0, 670, 0, BASE_HEIGHT);
  floor.addColorStop(0, "rgba(6,9,7,0)");
  floor.addColorStop(0.24, "rgba(6,9,7,0.92)");
  floor.addColorStop(1, "rgba(5,8,6,0.99)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 670, BASE_WIDTH, BASE_HEIGHT - 670);

  // Group Name sovereign crest ribbon
  const gn = (data.groupName || "SECTOR 7 REMNANTS").toUpperCase();
  chamferRectPath(ctx, 276, 684, 528, 42, 12);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, 276, 684, 804, 726)
    : drawEmeraldGradient(ctx, 276, 684, 804, 726);
  ctx.fill();
  ctx.strokeStyle = EMERALD.goldBright;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  drawFittedSingleLine(ctx, gn, 540, 706, 480, {
    fontFamily: fonts.serif,
    weight: 700,
    maxSize: 19,
    minSize: 12,
    align: "center",
    baseline: "middle",
    color: isFun ? EMERALD.obsidian : EMERALD.silverBright,
  });

  // Soaring 2-line Cinzel prestige theatrical title
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.95)";
  ctx.shadowBlur = 26;
  drawFittedSingleLine(ctx, "THE LAST SQUAD", 540, 814, 950, {
    fontFamily: fonts.serif,
    weight: 800,
    maxSize: 78,
    minSize: 44,
    align: "center",
    color: drawSilverGradient(ctx, 140, 740, 940, 824),
  });
  drawFittedSingleLine(ctx, "STANDING", 540, 906, 950, {
    fontFamily: fonts.serif,
    weight: 800,
    maxSize: 94,
    minSize: 52,
    align: "center",
    color: drawAncientGoldGradient(ctx, 200, 824, 880, 916),
  });
  ctx.restore();

  // Italic editorial supporting line
  const tag = isFun
    ? data.tagline === "NO PLAN. NO MERCY. NO SECOND CHANCES."
      ? "Zero plan. Maximum panic. Nobody remembered the snacks."
      : data.tagline || "Zero plan. Maximum panic."
    : data.tagline || "No plan. No mercy. No second chances.";
  drawFittedSingleLine(ctx, tag, 540, 950, 920, {
    fontFamily: fonts.editorial,
    weight: "italic 600",
    maxSize: 28,
    minSize: 16,
    align: "center",
    color: isFun ? EMERALD.goldBright : EMERALD.etherealBright,
  });

  drawSovereignDivider(ctx, 540, 976, 320, EMERALD.gold, EMERALD.emeraldGlow);

  // Gothic-bracketed member nameplate strip (up to 5, never overlapping!)
  const areaY = 1002;
  const cols = members.length <= 3 ? members.length : 3;
  const pGap = 16;
  const pillW = Math.floor((940 - pGap * (cols - 1)) / cols);
  const pillH = members.length <= 3 ? 98 : 80;

  members.forEach((m, idx) => {
    const row = Math.floor(idx / 3);
    const inRow = row === 0 ? Math.min(3, members.length) : members.length - 3;
    const col = idx % 3;
    const rowW = inRow * pillW + (inRow - 1) * pGap;
    const x = (BASE_WIDTH - rowW) / 2 + col * (pillW + pGap);
    const y = areaY + row * (pillH + 14);

    chamferRectPath(ctx, x, y, pillW, pillH, 10);
    ctx.fillStyle = "rgba(12, 22, 17, 0.9)";
    ctx.fill();
    ctx.strokeStyle = isFun ? EMERALD.goldBright : "rgba(181,154,98,0.48)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    drawFittedSingleLine(
      ctx,
      m.name.toUpperCase(),
      x + pillW / 2,
      y + (m.role ? pillH * 0.48 : pillH * 0.6),
      pillW - 26,
      {
        fontFamily: fonts.serif,
        weight: 800,
        maxSize: 27,
        minSize: 15,
        align: "center",
        color: EMERALD.silverBright,
      }
    );
    if (m.role) {
      drawFittedSingleLine(
        ctx,
        m.role.toUpperCase(),
        x + pillW / 2,
        y + pillH * 0.8,
        pillW - 22,
        {
          fontFamily: fonts.mono,
          weight: 700,
          maxSize: 12,
          minSize: 8.5,
          align: "center",
          color: EMERALD.goldBright,
        }
      );
    }
  });

  if (isFun) {
    drawGothicStamp(
      ctx,
      "RATED: UNHINGED",
      878,
      198,
      12,
      EMERALD.goldBright,
      fonts,
      17,
      "rgba(10, 32, 22, 0.92)"
    );
  }

  // Whisper-thin theatrical credit block
  const creditY = 1236;
  ctx.fillStyle = "rgba(181,154,98,0.28)";
  ctx.fillRect(72, creditY - 14, 936, 1);
  drawFittedSingleLine(
    ctx,
    `${(data.eventName || "THE CONVERGENCE").toUpperCase()}   ·   ${(data.city || "WORLDWIDE").toUpperCase()}   ·   ${formatDisplayDate(data.eventDate).toUpperCase()}   ·   ${BRAND.name.toUpperCase()}`,
    540,
    creditY + 12,
    940,
    {
      fontFamily: fonts.mono,
      weight: 600,
      maxSize: 13,
      minSize: 10,
      align: "center",
      color: EMERALD.silver,
    }
  );
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(162,185,138,0.52)";
  ctx.font = `500 10.5px ${fonts.mono}`;
  ctx.fillText(
    "ORIGINAL FAN-MADE KEEPSAKE POSTER · NOT AFFILIATED WITH ANY FILM STUDIO",
    540,
    1262
  );
}

/**
 * TEMPLATE 8 — doom-sq-roster
 * "Order of Survivors Manifest": Regal oxidised-gunmetal chivalric roster over
 * vaulted gothic stone, stacking up to 5 metallic crest plaques with Roman numeral ranks,
 * individual portraits, engraved gold role ribbons, and runic affinity strips.
 */
export async function renderDoomSqRoster(
  ctx: CanvasRenderingContext2D,
  data: LastSquadStandingData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const members = normalizeMembers(data.members);
  const [bg, metal, groupPhoto, ...memberPhotos] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-oxidised-metal.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached(data.photoDataUrl),
    ...members.map((m) => loadImageCached(m.photoDataUrl)),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
  ctx.fillStyle = "rgba(6,10,8,0.44)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const mx = 54, mw = BASE_WIDTH - 108;

  // Top Sovereign Header Banner
  drawPatinaPlate(ctx, mx, 50, mw, 180, 18, metal, {
    alpha: 0.92,
    borderColor: drawAncientGoldGradient(ctx, mx, 50, mx + mw, 230),
    borderWidth: 2.5,
  });
  drawAllFiligreeCorners(ctx, mx + 10, 60, mw - 20, 160, 22, EMERALD.gold, 1.4);

  // Twin flanking heraldic quatrefoils
  drawQuatrefoil(ctx, mx + 64, 140, 26, EMERALD.gold, EMERALD.forestDeep, 1.8);
  drawWaxSeal(
    ctx,
    mx + mw - 78,
    140,
    52,
    isFun ? "gold" : "emerald",
    fonts,
    -10,
    "ORDER MANIFEST",
    `${ROMAN[members.length - 1] || members.length} SWORN`
  );

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText(
    isFun
      ? "THE DOOMSDAY ARCHIVE  ·  COUNCIL OF POOR DECISIONS"
      : `THE DOOMSDAY ARCHIVE  ·  ORDER OF SURVIVORS  ·  ${members.length} CONFIRMED`,
    540,
    72
  );
  drawFittedSingleLine(
    ctx,
    (data.groupName || "SECTOR 7 REMNANTS").toUpperCase(),
    540,
    148,
    mw - 290,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 48,
      minSize: 24,
      align: "center",
      color: isFun
        ? drawAncientGoldGradient(ctx, 200, 96, 880, 152)
        : drawSilverGradient(ctx, 200, 96, 880, 152),
    }
  );
  drawSovereignDivider(ctx, 540, 174, 240, EMERALD.gold, EMERALD.emeraldGlow);
  ctx.fillStyle = EMERALD.silver;
  ctx.font = `700 12px ${fonts.mono}`;
  ctx.fillText("THE LAST SQUAD STANDING  ·  CITADEL REGISTRY", 540, 194);

  // Stately arched/panoramic group vignette when <= 3 members and groupPhoto uploaded
  let startY = 256;
  if (groupPhoto && members.length <= 3) {
    const banH = 228;
    drawSovereignPortrait(ctx, groupPhoto, data.groupName, mx, startY, mw, banH, fonts, {
      shape: "chamfer",
      chamfer: 14,
      borderColor: EMERALD.gold,
      borderWidth: 2.2,
      rimGlow: true,
      alignY: 0.36,
      grade: "emerald",
    });
    // Subtle corner rivets on banner
    drawHexRivet(ctx, mx + 18, startY + 18, 6, EMERALD.goldBright);
    drawHexRivet(ctx, mx + mw - 18, startY + 18, 6, EMERALD.goldBright);
    ctx.fillStyle = "rgba(8,14,11,0.8)";
    ctx.fillRect(mx + 20, startY + banH - 36, 218, 24);
    ctx.strokeStyle = "rgba(181,154,98,0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(mx + 20, startY + banH - 36, 218, 24);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = EMERALD.etherealBright;
    ctx.font = `700 10.5px ${fonts.mono}`;
    ctx.fillText("◆ ARCHIVAL PORTRAIT · SEALED", mx + 30, startY + banH - 24);
    startY += banH + 20;
  }

  // Vertical stack of oxidised metallic crest plaques (1–5 members)
  const footerTop = 1094;
  const availH = footerTop - startY;
  const gap = 15;
  const rowH = Math.min(182, Math.floor((availH - gap * (members.length - 1)) / members.length));

  const funnyStatuses = [
    "PANICKING",
    "NEEDS SNACKS",
    "1% BATTERY",
    "LOST THE PLOT",
    "STILL CRYING",
  ];
  const cineStatuses = [
    "SEAL: VERIFIED",
    "OATH: UNBROKEN",
    "STATUS: INTACT",
    "WARD: ACTIVE",
    "WITNESS: LIVE",
  ];

  members.forEach((m, i) => {
    const y = startY + i * (rowH + gap);
    drawPatinaPlate(ctx, mx, y, mw, rowH, 12, metal, {
      alpha: 0.92,
      borderColor: i === 0 ? EMERALD.gold : "rgba(181,154,98,0.42)",
      borderWidth: i === 0 ? 2.2 : 1.6,
    });

    // Left Roman numeral rank column
    const rankW = 54;
    ctx.fillStyle = i === 0 ? EMERALD.forest : "rgba(18,61,43,0.48)";
    ctx.fillRect(mx + 2, y + 2, rankW, rowH - 4);
    ctx.fillStyle = "rgba(181,154,98,0.4)";
    ctx.fillRect(mx + rankW, y + 10, 1.2, rowH - 20);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = EMERALD.goldBright;
    ctx.font = `800 22px ${fonts.serif}`;
    ctx.fillText(ROMAN[i] || `${i + 1}`, mx + rankW / 2, y + rowH / 2);

    // Individual octagonal-chamfered portrait
    const pPad = 14;
    const pSize = rowH - pPad * 2;
    const px = mx + rankW + 18;
    const py = y + pPad;
    drawSovereignPortrait(ctx, memberPhotos[i] || null, m.name, px, py, pSize, pSize, fonts, {
      shape: "chamfer",
      chamfer: 14,
      borderColor: EMERALD.gold,
      borderWidth: 2,
      grade: "emerald",
    });

    // Member Name + Gold/Emerald Role Ribbon
    const tx = px + pSize + 24;
    const tw = mw - (tx - mx) - 226;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = EMERALD.ethereal;
    ctx.font = `700 11px ${fonts.mono}`;
    ctx.fillText(`BEARER · RANK ${ROMAN[i] || i + 1}`, tx, y + Math.max(14, rowH * 0.14));

    drawFittedSingleLine(
      ctx,
      m.name.toUpperCase(),
      tx,
      y + Math.round(rowH * 0.54),
      tw,
      {
        fontFamily: fonts.serif,
        weight: 800,
        maxSize: Math.min(40, Math.round(rowH * 0.28)),
        minSize: 20,
        color: EMERALD.silverBright,
      }
    );

    if (m.role) {
      const roleY = y + Math.round(rowH * 0.64);
      const roleH = 28;
      ctx.font = `700 12px ${fonts.mono}`;
      const rw = Math.min(tw, ctx.measureText(m.role.toUpperCase()).width + 26);
      chamferRectPath(ctx, tx, roleY, rw, roleH, 6);
      ctx.fillStyle = isFun ? EMERALD.gold : "rgba(23,107,70,0.42)";
      ctx.fill();
      ctx.strokeStyle = EMERALD.gold;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      drawFittedSingleLine(ctx, m.role.toUpperCase(), tx + rw / 2, roleY + 15, rw - 14, {
        fontFamily: fonts.mono,
        weight: 700,
        maxSize: 11.5,
        minSize: 8.5,
        align: "center",
        baseline: "middle",
        color: isFun ? EMERALD.obsidian : EMERALD.goldBright,
      });
    }

    // Right: Jewel status indicator + runic resonance strip
    const rx = mx + mw - 204;
    ctx.fillStyle = isFun ? EMERALD.goldBright : EMERALD.etherealBright;
    ctx.beginPath();
    ctx.arc(rx + 8, y + rowH * 0.36, 4.5, 0, Math.PI * 2);
    ctx.fill();
    drawFittedSingleLine(
      ctx,
      isFun ? funnyStatuses[i % funnyStatuses.length] : cineStatuses[i % cineStatuses.length],
      rx + 20,
      y + rowH * 0.36,
      168,
      {
        fontFamily: fonts.mono,
        weight: 700,
        maxSize: 12,
        minSize: 9.5,
        baseline: "middle",
        color: isFun ? EMERALD.goldBright : EMERALD.etherealBright,
      }
    );
    drawRuneStrip(ctx, rx + 6, y + rowH * 0.68, 168, false, "rgba(181,154,98,0.55)", 9, 14, i * 17 + 11);
  });

  // Footer stone-carved tagline frieze
  drawPatinaPlate(ctx, mx, 1116, mw, 134, 14, metal, {
    alpha: 0.94,
    borderColor: EMERALD.gold,
    borderWidth: 2,
  });
  drawFittedSingleLine(
    ctx,
    `“${data.tagline?.trim() || "No plan. No mercy. No second chances."}”`,
    540,
    1168,
    mw - 68,
    {
      fontFamily: fonts.editorial,
      weight: "italic 600",
      maxSize: 30,
      minSize: 18,
      align: "center",
      color: EMERALD.silverBright,
    }
  );
  drawFittedSingleLine(
    ctx,
    `REALM: ${(data.city || "UNKNOWN").toUpperCase()}   ·   EVENT: ${(data.eventName || "THE CONVERGENCE").toUpperCase()}   ·   ${formatDisplayDate(data.eventDate).toUpperCase()}`,
    540,
    1218,
    mw - 68,
    {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 13.5,
      minSize: 10,
      align: "center",
      color: EMERALD.goldBright,
    }
  );

  if (isFun) {
    drawGothicStamp(
      ctx,
      "ODDS: 3%",
      mx + mw - 122,
      1104,
      8,
      EMERALD.goldBright,
      fonts,
      18,
      "rgba(10,30,20,0.92)"
    );
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(162,185,138,0.55)";
  ctx.font = `600 10.5px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  THE DOOMSDAY ARCHIVE  ·  FICTIONAL ORDER MANIFEST`,
    540,
    1272
  );
}

/**
 * TEMPLATE 9 — doom-sq-briefing (PREMIUM)
 * "Sanctum Triptych Gallery": Citadel war-table briefing over the misty Latverian
 * alpine fortress, pairing a brass-clasped group portrait with a celestial astrolabe
 * compass and arched member portrait medallions.
 */
export async function renderDoomSqBriefing(
  ctx: CanvasRenderingContext2D,
  data: LastSquadStandingData,
  style: DesignStyle,
  fonts: CanvasFonts
) {
  const isFun = style === "fun";
  const members = normalizeMembers(data.members);
  const [bg, metal, groupPhoto, ...memberPhotos] = await Promise.all([
    loadImageCached("/assets/doomsday/bg-gothic-castle.jpg"),
    loadImageCached("/assets/doomsday/metal-patina.jpg"),
    loadImageCached(data.photoDataUrl),
    ...members.map((m) => loadImageCached(m.photoDataUrl)),
  ]);

  ctx.fillStyle = EMERALD.obsidian;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0, 0.25);
  ctx.fillStyle = "rgba(6,11,8,0.48)";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Subtle architectural cartographic border
  ctx.strokeStyle = "rgba(181,154,98,0.38)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 34, BASE_WIDTH - 64, BASE_HEIGHT - 84);
  drawAllFiligreeCorners(ctx, 32, 34, BASE_WIDTH - 64, BASE_HEIGHT - 84, 30, EMERALD.gold, 2);

  const mx = 56;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 13px ${fonts.mono}`;
  ctx.fillText(
    "THE DOOMSDAY ARCHIVE  ·  CITADEL WAR-TABLE  ·  GALLERY SQ-09",
    mx,
    56
  );
  drawFittedSingleLine(
    ctx,
    isFun ? "EMERGENCY COUNCIL BRIEFING" : "LAST SQUAD STANDING",
    mx,
    136,
    BASE_WIDTH - mx * 2,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 58,
      minSize: 32,
      color: isFun
        ? drawAncientGoldGradient(ctx, mx, 80, 980, 140)
        : drawSilverGradient(ctx, mx, 80, 980, 140),
    }
  );
  drawSovereignDivider(ctx, 540, 160, BASE_WIDTH / 2 - mx, EMERALD.gold, EMERALD.emeraldGlow);

  // UPPER HALF: Left brass-clasped group frame + Right celestial astrolabe & decree card
  const topY = 192;
  const photoToShow = groupPhoto || memberPhotos.find(Boolean) || null;
  const cardW = 548, cardH = 446;

  drawPatinaPlate(ctx, mx, topY, cardW, cardH, 10, metal, {
    alpha: 0.96,
    borderColor: EMERALD.gold,
    borderWidth: 2.5,
  });
  drawSovereignPortrait(ctx, photoToShow, data.groupName, mx + 18, topY + 18, cardW - 36, 352, fonts, {
    shape: "rect",
    borderColor: "rgba(181,154,98,0.65)",
    borderWidth: 2,
    rimGlow: true,
    alignY: 0.36,
    grade: "emerald",
  });
  // Antique brass corner clasps (NOT tape!)
  drawPhotoCorner(ctx, mx + 18, topY + 18, 24, "tl", EMERALD.goldBright);
  drawPhotoCorner(ctx, mx + cardW - 18, topY + 18, 24, "tr", EMERALD.goldBright);
  drawPhotoCorner(ctx, mx + cardW - 18, topY + 370, 24, "br", EMERALD.goldBright);
  drawPhotoCorner(ctx, mx + 18, topY + 370, 24, "bl", EMERALD.goldBright);

  drawFittedSingleLine(
    ctx,
    `UNIT  ·  ${(data.groupName || "SECTOR 7 REMNANTS").toUpperCase()}`,
    mx + cardW / 2,
    topY + 412,
    cardW - 48,
    {
      fontFamily: fonts.serif,
      weight: 700,
      maxSize: 22,
      minSize: 14,
      align: "center",
      color: EMERALD.goldBright,
    }
  );

  // Right Celestial Astrolabe & Mission Decree Card
  const rx = mx + cardW + 24, rw = BASE_WIDTH - rx - mx;
  drawPatinaPlate(ctx, rx, topY, rw, cardH, 14, metal, {
    alpha: 0.9,
    borderColor: "rgba(181,154,98,0.5)",
    borderWidth: 1.8,
  });

  const rcx = rx + rw / 2, rcy = topY + 118, rr = 88;
  drawArcaneRunicRing(ctx, rcx, rcy, rr + 10, "rgba(181,154,98,0.42)", 18, 10, 31);
  ctx.strokeStyle = "rgba(162,185,138,0.45)";
  ctx.lineWidth = 1.4;
  for (const rad of [28, 56, 86]) {
    ctx.beginPath(); ctx.arc(rcx, rcy, rad, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(rcx - rr, rcy); ctx.lineTo(rcx + rr, rcy);
  ctx.moveTo(rcx, rcy - rr); ctx.lineTo(rcx, rcy + rr);
  ctx.stroke();

  const swg = ctx.createRadialGradient(rcx, rcy, 4, rcx, rcy, rr);
  swg.addColorStop(0, "rgba(23,107,70,0.58)");
  swg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = swg;
  ctx.beginPath(); ctx.moveTo(rcx, rcy); ctx.arc(rcx, rcy, rr, -0.95, -0.15); ctx.closePath(); ctx.fill();

  members.forEach((_, idx) => {
    const a = idx * 1.25 + 0.45;
    const d = 26 + ((idx * 19) % 48);
    ctx.fillStyle = idx === 0 ? EMERALD.goldBright : EMERALD.etherealBright;
    ctx.beginPath();
    ctx.arc(rcx + Math.cos(a) * d, rcy + Math.sin(a) * d, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const info = [
    ["OPERATION", (data.eventName || "THE CONVERGENCE").toUpperCase()],
    ["REALM / CITY", (data.city || "UNKNOWN").toUpperCase()],
    ["DATE", formatDisplayDate(data.eventDate).toUpperCase()],
    ["DECREE", isFun ? "MAXIMUM CHAOS" : "SEAL Ω · CRITICAL"],
  ];
  info.forEach(([k, v], idx) => {
    const iy = topY + 234 + idx * 50;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = EMERALD.gold;
    ctx.font = `700 10.5px ${fonts.mono}`;
    ctx.fillText(k, rx + 24, iy);
    drawFittedSingleLine(ctx, v, rx + 24, iy + 32, rw - 48, {
      fontFamily: fonts.tech,
      weight: 700,
      maxSize: 19,
      minSize: 12,
      color: idx === 3 ? EMERALD.goldBright : EMERALD.silverBright,
    });
  });

  if (isFun) {
    drawGothicStamp(
      ctx,
      "NO PLAN!",
      rx + rw - 88,
      topY + 42,
      12,
      EMERALD.goldBright,
      fonts,
      17,
      "rgba(12,34,24,0.92)"
    );
  }

  // LOWER HALF: Arched Gothic Lancet Gallery Cards (1–5 members)
  const gridY = 690;
  ctx.textAlign = "left";
  ctx.fillStyle = EMERALD.ethereal;
  ctx.font = `700 12.5px ${fonts.mono}`;
  ctx.fillText(
    `SWORN ALLIES  ·  ${members.length} CONFIRMED`,
    mx,
    gridY - 26
  );

  const fullW = BASE_WIDTH - mx * 2;
  const cols = members.length <= 3 ? members.length : 3;
  const gap = 18;
  const cw = Math.floor((fullW - gap * (cols - 1)) / cols);
  const ch = members.length <= 3 ? 416 : 206;
  const odds = isFun ? ["98%", "2%", "0%", "14%", "50%"] : ["I", "II", "III", "IV", "V"];

  members.forEach((m, idx) => {
    const row = Math.floor(idx / 3);
    const inRow = row === 0 ? Math.min(3, members.length) : members.length - 3;
    const col = idx % 3;
    const rowW = inRow * cw + (inRow - 1) * gap;
    const x = (BASE_WIDTH - rowW) / 2 + col * (cw + gap);
    const y = gridY + row * (ch + 16);

    ctx.save();
    if (members.length <= 3) {
      gothicArchPath(ctx, x, y, cw, ch, 84);
    } else {
      chamferRectPath(ctx, x, y, cw, ch, 12);
    }
    ctx.fillStyle = "rgba(10, 19, 15, 0.9)";
    ctx.fill();
    ctx.strokeStyle = isFun ? EMERALD.goldBright : "rgba(181,154,98,0.52)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Rank / Odds micro tag
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = EMERALD.goldBright;
    ctx.font = `700 11px ${fonts.mono}`;
    ctx.fillText(
      isFun ? `ODDS · ${odds[idx % odds.length]}` : `RANK · ${odds[idx % odds.length]}`,
      x + cw / 2,
      y + (members.length <= 3 ? 44 : 14)
    );

    const pImg = memberPhotos[idx];
    const thumbSize = members.length <= 3 ? 164 : 78;
    const thumbY = y + (members.length <= 3 ? 74 : 36);
    drawSovereignPortrait(
      ctx,
      pImg || null,
      m.name,
      x + (cw - thumbSize) / 2,
      thumbY,
      thumbSize,
      thumbSize,
      fonts,
      {
        shape: "circle",
        borderColor: EMERALD.gold,
        borderWidth: 3,
        grade: "emerald",
      }
    );

    const nameY = thumbY + thumbSize + (members.length <= 3 ? 54 : 36);
    drawFittedSingleLine(ctx, m.name.toUpperCase(), x + cw / 2, nameY, cw - 28, {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: members.length <= 3 ? 30 : 22,
      minSize: 14,
      align: "center",
      color: EMERALD.silverBright,
    });

    if (m.role) {
      drawFittedSingleLine(
        ctx,
        m.role.toUpperCase(),
        x + cw / 2,
        nameY + 28,
        cw - 26,
        {
          fontFamily: fonts.mono,
          weight: 700,
          maxSize: 12,
          minSize: 8.5,
          align: "center",
          color: EMERALD.goldBright,
        }
      );
    }

    if (members.length <= 3) {
      const barY = y + ch - 34;
      const barW = cw - 52;
      const pcts = [0.92, 0.24, 0.14];
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      ctx.fillRect(x + 26, barY, barW, 6);
      ctx.fillStyle = idx === 0 ? EMERALD.goldBright : EMERALD.emeraldGlow;
      ctx.fillRect(x + 26, barY, Math.max(12, barW * pcts[idx % pcts.length]), 6);
    }
  });

  // Ornate bottom double-gold decree ribbon
  const tickY = 1148;
  chamferRectPath(ctx, mx, tickY, fullW, 68, 12);
  ctx.fillStyle = isFun
    ? drawAncientGoldGradient(ctx, mx, tickY, mx + fullW, tickY + 68)
    : drawEmeraldGradient(ctx, mx, tickY, mx + fullW, tickY + 68);
  ctx.fill();
  ctx.strokeStyle = EMERALD.goldBright;
  ctx.lineWidth = 2;
  ctx.stroke();

  drawFittedSingleLine(
    ctx,
    `“${(data.tagline?.trim() || "NO PLAN. NO MERCY. NO SECOND CHANCES.").toUpperCase()}”`,
    540,
    tickY + 35,
    fullW - 60,
    {
      fontFamily: fonts.serif,
      weight: 800,
      maxSize: 28,
      minSize: 14,
      align: "center",
      baseline: "middle",
      color: isFun ? EMERALD.obsidian : EMERALD.silverBright,
    }
  );

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(162,185,138,0.58)";
  ctx.font = `600 10.5px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()}  ·  THE DOOMSDAY ARCHIVE  ·  FICTIONAL BRIEFING`,
    540,
    1240
  );
  drawSubtleScanlines(ctx, 0, 0, BASE_WIDTH, BASE_HEIGHT, 0.04, 5);
}
