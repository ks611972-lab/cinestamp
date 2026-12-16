import { BRAND } from "@/config/brand";
import { formatDisplayDate } from "@/lib/utils";
import type { LastSquadStandingData } from "@/types";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  type CanvasFonts,
  drawCineStampEmblem,
  drawCornerBrackets,
  drawCoverImage,
  drawFittedSingleLine,
  drawGoldGradient,
  drawHalftoneDots,
  drawPopCard,
  drawWrappedText,
  loadImageCached,
  roundRectPath,
} from "../primitives";

export async function renderSquadCinematic(
  ctx: CanvasRenderingContext2D,
  data: LastSquadStandingData,
  fonts: CanvasFonts,
  collectionName: string
) {
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/bg-cinematic-crimson-gold.png"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = "#0B0C10";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Full-bleed atmospheric theatrical vignette
  const grad = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  grad.addColorStop(0, "rgba(8, 9, 13, 0.85)");
  grad.addColorStop(0.45, "rgba(11, 12, 16, 0.5)");
  grad.addColorStop(0.75, "rgba(9, 10, 14, 0.92)");
  grad.addColorStop(1, "rgba(7, 8, 11, 0.98)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Outer gold hairline poster border
  roundRectPath(ctx, 48, 48, BASE_WIDTH - 96, BASE_HEIGHT - 120, 26);
  ctx.strokeStyle = "rgba(240, 169, 59, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top poster billing line
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#F0A93B";
  ctx.font = `600 18px ${fonts.mono}`;
  ctx.fillText(
    `${BRAND.name.toUpperCase()} PRESENTS  ·  ${collectionName.toUpperCase().slice(0, 28)}`,
    BASE_WIDTH / 2,
    82
  );

  // Main Poster Title
  drawFittedSingleLine(ctx, "LAST SQUAD STANDING", BASE_WIDTH / 2, 178, 900, {
    fontFamily: fonts.serif,
    weight: 700,
    maxSize: 58,
    minSize: 34,
    align: "center",
    color: drawGoldGradient(ctx, 180, 120, 900, 185),
  });

  // Group Photo Frame (4:3 hero centerpiece)
  const frameX = 96;
  const frameY = 216;
  const frameW = 888;
  const frameH = 510;

  if (photo) {
    drawCoverImage(ctx, photo, frameX, frameY, frameW, frameH, 24);
    const fade = ctx.createLinearGradient(0, frameY + frameH - 160, 0, frameY + frameH);
    fade.addColorStop(0, "rgba(9,10,14,0)");
    fade.addColorStop(1, "rgba(9,10,14,0.88)");
    roundRectPath(ctx, frameX, frameY, frameW, frameH, 24);
    ctx.fillStyle = fade;
    ctx.fill();
  } else {
    // Artistic ensemble crest backdrop when no group photo uploaded
    roundRectPath(ctx, frameX, frameY, frameW, frameH, 24);
    const g = ctx.createRadialGradient(540, frameY + 250, 40, 540, frameY + 250, 480);
    g.addColorStop(0, "rgba(240, 169, 59, 0.18)");
    g.addColorStop(1, "rgba(18, 20, 27, 0.92)");
    ctx.fillStyle = g;
    ctx.fill();

    // Stylized silhouette rings representing each member
    const activeMembers = data.members.filter((m) => m.name.trim()).slice(0, 5);
    const count = Math.max(2, activeMembers.length);
    const spacing = Math.min(165, 720 / count);
    const startX = 540 - ((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i++) {
      const cx = startX + i * spacing;
      const cy = frameY + 240;
      const m = activeMembers[i];
      const init = (m?.name || `M${i + 1}`).trim().slice(0, 2).toUpperCase();
      ctx.beginPath();
      ctx.arc(cx, cy, 58, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(11, 12, 16, 0.85)";
      ctx.fill();
      ctx.strokeStyle = drawGoldGradient(ctx, cx - 58, cy - 58, cx + 58, cy + 58);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#FCD385";
      ctx.font = `700 34px ${fonts.serif}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(init, cx, cy + 2);
    }
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(155,161,173,0.75)";
    ctx.font = `500 17px ${fonts.mono}`;
    ctx.fillText("THE ENSEMBLE CAST", BASE_WIDTH / 2, frameY + 340);
  }

  roundRectPath(ctx, frameX, frameY, frameW, frameH, 24);
  ctx.strokeStyle = drawGoldGradient(ctx, frameX, frameY, frameX + frameW, frameY + frameH);
  ctx.lineWidth = 3;
  ctx.stroke();
  drawCornerBrackets(ctx, frameX - 12, frameY - 12, frameW + 24, frameH + 24, 28, "#F0A93B", 2.5);

  // Group Name overlapping bottom of frame
  drawFittedSingleLine(
    ctx,
    (data.groupName || "THE SQUAD").toUpperCase(),
    BASE_WIDTH / 2,
    784,
    880,
    {
      fontFamily: fonts.poster,
      weight: 700,
      maxSize: 78,
      minSize: 34,
      align: "center",
      color: "#F4F5F7",
    }
  );

  // Event + City + Date meta strip
  const metaLine = [
    data.eventName || "Opening Night",
    data.city || "Worldwide",
    formatDisplayDate(data.eventDate),
  ]
    .join("   ·   ")
    .toUpperCase();

  drawFittedSingleLine(ctx, metaLine, BASE_WIDTH / 2, 824, 860, {
    fontFamily: fonts.mono,
    weight: 600,
    maxSize: 19,
    minSize: 12,
    align: "center",
    color: "#F0A93B",
  });

  // Member Cast Grid (never overlaps, up to 5)
  const members = data.members.filter((m) => m.name.trim()).slice(0, 5);
  const displayMembers =
    members.length > 0
      ? members
      : [
          { name: "Member 1", role: "Lead" },
          { name: "Member 2", role: "Co-Lead" },
        ];

  const areaY = 860;
  const cols = displayMembers.length <= 3 ? displayMembers.length : 3;
  const pillGap = 20;
  const pillW = Math.floor((888 - pillGap * (cols - 1)) / cols);
  const pillH = displayMembers.length <= 3 ? 116 : 96;

  displayMembers.forEach((m, idx) => {
    const row = Math.floor(idx / 3);
    const inRowCount =
      row === 0 ? Math.min(3, displayMembers.length) : displayMembers.length - 3;
    const colIdx = idx % 3;
    const rowTotalW = inRowCount * pillW + (inRowCount - 1) * pillGap;
    const startX = (BASE_WIDTH - rowTotalW) / 2;
    const x = startX + colIdx * (pillW + pillGap);
    const y = areaY + row * (pillH + 18);

    roundRectPath(ctx, x, y, pillW, pillH, 16);
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    ctx.fill();
    ctx.strokeStyle = "rgba(240, 169, 59, 0.3)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawFittedSingleLine(
      ctx,
      m.name.toUpperCase(),
      x + pillW / 2,
      y + (m.role ? pillH * 0.48 : pillH * 0.6),
      pillW - 28,
      {
        fontFamily: fonts.poster,
        weight: 600,
        maxSize: 30,
        minSize: 17,
        align: "center",
        color: "#F4F5F7",
      }
    );

    if (m.role) {
      drawFittedSingleLine(
        ctx,
        m.role.toUpperCase(),
        x + pillW / 2,
        y + pillH * 0.78,
        pillW - 28,
        {
          fontFamily: fonts.mono,
          weight: 500,
          maxSize: 14,
          minSize: 11,
          align: "center",
          color: "#F0A93B",
        }
      );
    }
  });

  // Tagline
  const tagY = displayMembers.length <= 3 ? 1020 : 1094;
  drawWrappedText(
    ctx,
    data.tagline ? `“${data.tagline.trim()}”` : "“One ticket stub fades. The crew lives forever.”",
    BASE_WIDTH / 2,
    tagY,
    820,
    34,
    2,
    { font: `500 24px ${fonts.sans}`, color: "#D6DAE3", align: "center" }
  );

  // Bottom emblem credit
  drawCineStampEmblem(ctx, 412, 1202, 30, "#F0A93B", "#0B0C10");
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(155, 161, 173, 0.8)";
  ctx.font = `500 15px ${fonts.mono}`;
  ctx.fillText(`${BRAND.name.toUpperCase()} · KEEPSAKE POSTER`, 452, 1217);
}

export async function renderSquadFun(
  ctx: CanvasRenderingContext2D,
  data: LastSquadStandingData,
  fonts: CanvasFonts,
  collectionName: string
) {
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/bg-fun-pop.png"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = "#64D6C2";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
    ctx.restore();
  }

  drawHalftoneDots(ctx, 28, 28, 6, 6, 22, "#14141F", 5);
  drawHalftoneDots(ctx, 910, 1150, 6, 6, 22, "#14141F", 5);

  // Main poster sheet
  drawPopCard(ctx, 58, 58, BASE_WIDTH - 116, BASE_HEIGHT - 140, 36, "#FFFDF5", 14, "#14141F", "#14141F", 6);

  // Top yellow pill
  drawPopCard(ctx, 250, 92, 580, 50, 25, "#FFCB45", 5, "#14141F", "#14141F", 4);
  drawFittedSingleLine(
    ctx,
    `LAST SQUAD STANDING · ${collectionName.toUpperCase().slice(0, 18)}`,
    BASE_WIDTH / 2,
    118,
    540,
    {
      fontFamily: fonts.mono,
      weight: 800,
      maxSize: 17,
      minSize: 12,
      align: "center",
      baseline: "middle",
      color: "#14141F",
    }
  );

  // Group photo / zine frame
  const fx = 104;
  const fy = 172;
  const fw = 872;
  const fh = 472;
  drawPopCard(ctx, fx - 8, fy - 8, fw + 16, fh + 16, 28, "#FF6D70", 10, "#14141F", "#14141F", 5);
  if (photo) {
    drawCoverImage(ctx, photo, fx, fy, fw, fh, 20);
  } else {
    roundRectPath(ctx, fx, fy, fw, fh, 20);
    ctx.fillStyle = "#FFF4CC";
    ctx.fill();
    const active = data.members.filter((m) => m.name.trim()).slice(0, 5);
    const count = Math.max(2, active.length);
    const colors = ["#FFCB45", "#FF6D70", "#64D6C2", "#FFFFFF", "#FFCB45"];
    const spacing = Math.min(156, 700 / count);
    const sx = 540 - ((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i++) {
      const cx = sx + i * spacing;
      const cy = fy + 225;
      drawPopCard(ctx, cx - 54, cy - 54, 108, 108, 54, colors[i % colors.length], 6, "#14141F", "#14141F", 4.5);
      ctx.fillStyle = "#14141F";
      ctx.font = `800 38px ${fonts.fun}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText((active[i]?.name || `S${i + 1}`).slice(0, 2).toUpperCase(), cx, cy + 2);
    }
    ctx.textBaseline = "top";
    ctx.fillStyle = "#14141F";
    ctx.font = `800 20px ${fonts.mono}`;
    ctx.fillText("OFFICIAL CHAOS CREW", BASE_WIDTH / 2, fy + 324);
  }

  // Group Name
  drawFittedSingleLine(
    ctx,
    (data.groupName || "THE CHAOS CREW").toUpperCase(),
    BASE_WIDTH / 2,
    732,
    860,
    {
      fontFamily: fonts.fun,
      weight: 800,
      maxSize: 66,
      minSize: 30,
      align: "center",
      color: "#14141F",
    }
  );

  drawFittedSingleLine(
    ctx,
    `${data.eventName || "Movie Night"} · ${data.city || "Everywhere"} · ${formatDisplayDate(data.eventDate)}`,
    BASE_WIDTH / 2,
    770,
    860,
    {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 18,
      minSize: 12,
      align: "center",
      color: "#FF6D70",
    }
  );

  // Member Sticker Tiles
  const members = data.members.filter((m) => m.name.trim()).slice(0, 5);
  const displayMembers =
    members.length > 0
      ? members
      : [
          { name: "Friend 1", role: "Ticket Captain" },
          { name: "Friend 2", role: "Snack Thief" },
        ];
  const palette = ["#FFCB45", "#DDF7F2", "#FFE0E1", "#FFF4CC", "#64D6C2"];

  const cols = displayMembers.length <= 3 ? displayMembers.length : 3;
  const gap = 20;
  const tileW = Math.floor((872 - gap * (cols - 1)) / cols);
  const tileH = displayMembers.length <= 3 ? 132 : 108;
  const startY = 808;

  displayMembers.forEach((m, idx) => {
    const row = Math.floor(idx / 3);
    const inRow = row === 0 ? Math.min(3, displayMembers.length) : displayMembers.length - 3;
    const col = idx % 3;
    const totalW = inRow * tileW + (inRow - 1) * gap;
    const x = (BASE_WIDTH - totalW) / 2 + col * (tileW + gap);
    const y = startY + row * (tileH + 22);

    drawPopCard(ctx, x, y, tileW, tileH, 20, palette[idx % palette.length], 6, "#14141F", "#14141F", 4);
    drawFittedSingleLine(
      ctx,
      m.name,
      x + tileW / 2,
      y + (m.role ? tileH * 0.48 : tileH * 0.58),
      tileW - 26,
      {
        fontFamily: fonts.fun,
        weight: 800,
        maxSize: 30,
        minSize: 16,
        align: "center",
        color: "#14141F",
      }
    );
    if (m.role) {
      drawFittedSingleLine(ctx, m.role.toUpperCase(), x + tileW / 2, y + tileH * 0.78, tileW - 26, {
        fontFamily: fonts.mono,
        weight: 700,
        maxSize: 14,
        minSize: 10,
        align: "center",
        color: "#2C2E3F",
      });
    }
  });

  // Tagline bubble
  const tagY = displayMembers.length <= 3 ? 1004 : 1082;
  drawPopCard(ctx, 104, tagY, 872, 108, 22, "#14141F", 6, "#FFCB45", "#14141F", 4);
  drawWrappedText(
    ctx,
    data.tagline ? `“${data.tagline.trim()}”` : "“Best seats, worst takes, zero regrets.”",
    BASE_WIDTH / 2,
    tagY + 28,
    800,
    30,
    2,
    { font: `700 23px ${fonts.sans}`, color: "#FFFDF5", align: "center" }
  );

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20, 20, 31, 0.7)";
  ctx.font = `700 14px ${fonts.mono}`;
  ctx.fillText(`${BRAND.name.toUpperCase()} · ${BRAND.taglineUpper}`, BASE_WIDTH / 2, 1222);
}
