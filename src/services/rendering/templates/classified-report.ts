import { BRAND } from "@/config/brand";
import { clamp, formatDisplayDate } from "@/lib/utils";
import type { ClassifiedReportData } from "@/types";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  type CanvasFonts,
  drawCineStampEmblem,
  drawCornerBrackets,
  drawCoverImage,
  drawDecorativeDiamonds,
  drawFallbackMonogram,
  drawFittedSingleLine,
  drawGoldGradient,
  drawPopCard,
  drawRubberStamp,
  drawWrappedText,
  loadImageCached,
  roundRectPath,
} from "../primitives";

export async function renderClassifiedCinematic(
  ctx: CanvasRenderingContext2D,
  data: ClassifiedReportData,
  fonts: CanvasFonts,
  collectionName: string
) {
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/bg-cinematic-dossier.png"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = "#0C0F14";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);

  const shade = ctx.createRadialGradient(540, 620, 200, 540, 675, 860);
  shade.addColorStop(0, "rgba(14, 17, 23, 0.45)");
  shade.addColorStop(1, "rgba(6, 8, 11, 0.94)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Dossier container
  roundRectPath(ctx, 64, 68, BASE_WIDTH - 128, BASE_HEIGHT - 148, 22);
  ctx.fillStyle = "rgba(15, 18, 24, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 169, 59, 0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  drawCornerBrackets(ctx, 50, 54, BASE_WIDTH - 100, BASE_HEIGHT - 120, 34, "#F0A93B", 3);

  // Top classification stripe
  roundRectPath(ctx, 96, 100, BASE_WIDTH - 192, 54, 10);
  ctx.fillStyle = "rgba(255, 109, 112, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 109, 112, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawFittedSingleLine(
    ctx,
    "CLASSIFIED  //  FICTIONAL ENTERTAINMENT REPORT  //  ARCHIVE",
    BASE_WIDTH / 2,
    128,
    840,
    {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 18,
      minSize: 12,
      align: "center",
      baseline: "middle",
      color: "#FF8A8C",
    }
  );

  // File header row
  drawCineStampEmblem(ctx, 98, 182, 48, "#F0A93B", "#0C0F14");
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#F4F5F7";
  ctx.font = `700 22px ${fonts.serif}`;
  ctx.fillText(`${BRAND.name.toUpperCase()} ARCHIVE`, 162, 184);
  ctx.fillStyle = "#9BA1AD";
  ctx.font = `500 16px ${fonts.mono}`;
  ctx.fillText(collectionName.toUpperCase().slice(0, 30), 162, 212);

  ctx.textAlign = "right";
  ctx.fillStyle = "#F0A93B";
  ctx.font = `700 22px ${fonts.mono}`;
  ctx.fillText((data.caseCode || "FILE-094-PM").toUpperCase(), 980, 184);
  ctx.fillStyle = "#9BA1AD";
  ctx.font = `500 15px ${fonts.mono}`;
  ctx.fillText(`LOGGED: ${formatDisplayDate(data.eventDate).toUpperCase()}`, 980, 214);

  // Main title
  ctx.textAlign = "left";
  drawFittedSingleLine(ctx, "INCIDENT REPORT", 98, 326, 880, {
    fontFamily: fonts.poster,
    weight: 700,
    maxSize: 76,
    minSize: 44,
    color: drawGoldGradient(ctx, 98, 260, 680, 330),
  });

  // Redaction accent bar
  ctx.fillStyle = "rgba(240, 169, 59, 0.25)";
  ctx.fillRect(98, 344, 884, 2);

  // Subject Photo + Primary Identity Block
  const pSize = 236;
  const px = 98;
  const py = 378;
  if (photo) {
    drawCoverImage(ctx, photo, px, py, pSize, pSize, 14);
  } else {
    drawFallbackMonogram(ctx, data.subjectName, px, py, pSize, pSize, 14, "cinematic", fonts);
  }
  roundRectPath(ctx, px, py, pSize, pSize, 14);
  ctx.strokeStyle = "#F0A93B";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const ix = 370;
  const iw = 610;
  const fields = [
    { k: "SUBJECT NAME", v: (data.subjectName || "REDACTED").toUpperCase(), y: 382 },
    { k: "INCIDENT / EVENT", v: data.eventName || "Late-Night Premiere", y: 462 },
    { k: "LOCATION", v: data.city || "Undisclosed Sector", y: 542 },
  ];
  for (const f of fields) {
    ctx.fillStyle = "#9BA1AD";
    ctx.font = `600 15px ${fonts.mono}`;
    ctx.fillText(f.k, ix, f.y);
    drawFittedSingleLine(ctx, f.v, ix, f.y + 46, iw, {
      fontFamily: fonts.poster,
      weight: 600,
      maxSize: 34,
      minSize: 20,
      color: "#F4F5F7",
    });
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(ix, f.y + 60, iw, 1);
  }

  // Rubber stamp
  drawRubberStamp(ctx, "DECLASSIFIED*", 836, 424, 14, "rgba(255, 109, 112, 0.85)", fonts, 24);

  // Damage percentage meter card
  const dmg = clamp(data.damagePercent, 0, 100);
  roundRectPath(ctx, 98, 650, 884, 140, 18);
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 169, 59, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#9BA1AD";
  ctx.font = `600 17px ${fonts.mono}`;
  ctx.fillText("ESTIMATED EMOTIONAL DAMAGE (FICTIONAL)", 130, 676);
  ctx.textAlign = "right";
  ctx.fillStyle = dmg >= 75 ? "#FF6D70" : "#F0A93B";
  ctx.font = `700 54px ${fonts.poster}`;
  ctx.fillText(`${dmg}%`, 950, 666);

  // Segmented bar
  const segCount = 25;
  const barW = 820;
  const segGap = 6;
  const segW = (barW - segGap * (segCount - 1)) / segCount;
  const filledSegs = Math.round((dmg / 100) * segCount);
  for (let i = 0; i < segCount; i++) {
    ctx.fillStyle =
      i < filledSegs
        ? i > 18
          ? "#FF6D70"
          : "#F0A93B"
        : "rgba(255,255,255,0.08)";
    roundRectPath(ctx, 130 + i * (segW + segGap), 742, segW, 24, 4);
    ctx.fill();
  }

  // Dossier key-value rows
  const rows = [
    { label: "CLASSIFICATION", value: (data.classification || "LEVEL-4 CLIFFHANGER").toUpperCase(), accent: "#FCD385" },
    { label: "CURRENT STATUS", value: data.currentStatus || "Mentally unavailable", accent: "#F4F5F7" },
    { label: "SURVIVAL STATUS", value: data.survivalStatus || "Under investigation", accent: "#64D6C2" },
  ];

  rows.forEach((r, idx) => {
    const ry = 822 + idx * 78;
    roundRectPath(ctx, 98, ry, 884, 62, 12);
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#9BA1AD";
    ctx.font = `600 16px ${fonts.mono}`;
    ctx.fillText(r.label, 124, ry + 32);

    drawFittedSingleLine(ctx, r.value, 956, ry + 32, 540, {
      fontFamily: fonts.mono,
      weight: 700,
      maxSize: 21,
      minSize: 14,
      align: "right",
      baseline: "middle",
      color: r.accent,
    });
  });

  // Field statement / comment
  roundRectPath(ctx, 98, 1068, 884, 118, 16);
  ctx.fillStyle = "rgba(240, 169, 59, 0.07)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 169, 59, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#F0A93B";
  ctx.font = `600 15px ${fonts.mono}`;
  ctx.fillText("SUBJECT STATEMENT", 124, 1086);
  drawWrappedText(
    ctx,
    `“${data.personalComment || "Thought it was a quiet evening. I was entirely mistaken."}”`,
    124,
    1114,
    832,
    28,
    2,
    { font: `500 22px ${fonts.sans}`, color: "#F4F5F7" }
  );

  drawDecorativeDiamonds(ctx, 112, 1218, 10, 20, 8, "rgba(240,169,59,0.28)", "#F0A93B");
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(155,161,173,0.72)";
  ctx.font = `500 14px ${fonts.mono}`;
  ctx.fillText("*FICTIONAL PARODY DOCUMENT · FOR ENTERTAINMENT ONLY", 978, 1210);
}

export async function renderClassifiedFun(
  ctx: CanvasRenderingContext2D,
  data: ClassifiedReportData,
  fonts: CanvasFonts,
  collectionName: string
) {
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/bg-fun-pop.png"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = "#FFCB45";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
    ctx.restore();
  }

  // Manila folder tab at top-left
  drawPopCard(ctx, 64, 58, 360, 74, 20, "#FFFDF5", 8, "#14141F", "#14141F", 5);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#14141F";
  ctx.font = `800 20px ${fonts.mono}`;
  ctx.fillText((data.caseCode || "FILE-094-PM").toUpperCase(), 96, 94);

  // Main memo folder sheet
  drawPopCard(ctx, 64, 104, BASE_WIDTH - 128, BASE_HEIGHT - 190, 28, "#FFFDF5", 14, "#14141F", "#14141F", 6);

  // Top coral alert banner
  roundRectPath(ctx, 96, 136, BASE_WIDTH - 192, 62, 14);
  ctx.fillStyle = "#FF6D70";
  ctx.fill();
  ctx.strokeStyle = "#14141F";
  ctx.lineWidth = 4;
  ctx.stroke();
  drawFittedSingleLine(
    ctx,
    "TOP SECRET-ISH  ·  DRAMATIC INCIDENT MEMO",
    BASE_WIDTH / 2,
    168,
    830,
    {
      fontFamily: fonts.fun,
      weight: 800,
      maxSize: 25,
      minSize: 15,
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
    }
  );

  // Big headline + stamp
  ctx.textAlign = "left";
  drawFittedSingleLine(ctx, "CASE FILE", 104, 284, 520, {
    fontFamily: fonts.fun,
    weight: 800,
    maxSize: 68,
    minSize: 40,
    color: "#14141F",
  });
  ctx.fillStyle = "#4A4D60";
  ctx.font = `700 17px ${fonts.mono}`;
  ctx.textBaseline = "top";
  ctx.fillText(
    `${BRAND.name.toUpperCase()} · ${collectionName.toUpperCase().slice(0, 24)}`,
    104,
    296
  );

  drawRubberStamp(ctx, "VERY SERIOUS*", 824, 266, 10, "#FF6D70", fonts, 24);

  // Photo + Identity card
  drawPopCard(ctx, 102, 344, BASE_WIDTH - 204, 264, 24, "#DDF7F2", 8, "#14141F", "#14141F", 4.5);
  const pSize = 212;
  if (photo) {
    drawPopCard(ctx, 126, 366, pSize + 8, pSize + 8, 20, "#FFFFFF", 4, "#14141F", "#14141F", 4);
    drawCoverImage(ctx, photo, 130, 370, pSize, pSize, 16);
  } else {
    drawFallbackMonogram(ctx, data.subjectName, 130, 370, pSize, pSize, 18, "fun", fonts);
  }

  const rx = 376;
  const rw = 570;
  ctx.textAlign = "left";
  ctx.fillStyle = "#14141F";
  ctx.font = `800 16px ${fonts.mono}`;
  ctx.fillText("SUBJECT (WITNESS):", rx, 374);
  drawFittedSingleLine(ctx, data.subjectName || "Mystery Viewer", rx, 426, rw, {
    fontFamily: fonts.fun,
    weight: 800,
    maxSize: 38,
    minSize: 20,
    color: "#14141F",
  });

  ctx.fillStyle = "#FF6D70";
  ctx.font = `800 16px ${fonts.mono}`;
  ctx.fillText("INCIDENT:", rx, 456);
  drawFittedSingleLine(ctx, data.eventName || "Midnight Premiere", rx, 500, rw, {
    fontFamily: fonts.sans,
    weight: 800,
    maxSize: 27,
    minSize: 16,
    color: "#14141F",
  });

  ctx.fillStyle = "#14141F";
  ctx.font = `800 16px ${fonts.mono}`;
  ctx.fillText("CITY & DATE:", rx, 528);
  drawFittedSingleLine(
    ctx,
    `${data.city || "Somewhere Loud"} · ${formatDisplayDate(data.eventDate)}`,
    rx,
    568,
    rw,
    {
      fontFamily: fonts.sans,
      weight: 700,
      maxSize: 24,
      minSize: 15,
      color: "#2C2E3F",
    }
  );

  // Damage meter box
  const dmg = clamp(data.damagePercent, 0, 100);
  drawPopCard(ctx, 102, 636, BASE_WIDTH - 204, 150, 24, "#14141F", 8, "#64D6C2", "#14141F", 4.5);
  ctx.fillStyle = "#FFCB45";
  ctx.font = `800 18px ${fonts.mono}`;
  ctx.fillText("EMOTIONAL DAMAGE METER", 136, 666);
  ctx.textAlign = "right";
  ctx.fillStyle = "#FF6D70";
  ctx.font = `800 56px ${fonts.fun}`;
  ctx.fillText(`${dmg}%`, 944, 650);

  roundRectPath(ctx, 136, 728, 808, 30, 15);
  ctx.fillStyle = "#2E3142";
  ctx.fill();
  roundRectPath(ctx, 136, 728, Math.max(24, (808 * dmg) / 100), 30, 15);
  ctx.fillStyle = dmg >= 80 ? "#FF6D70" : "#64D6C2";
  ctx.fill();

  // Status stack
  const items = [
    { k: "TYPE", v: data.classification || "LEVEL-4 CLIFFHANGER", bg: "#FFF4CC" },
    { k: "CURRENT STATUS", v: data.currentStatus || "Mentally unavailable", bg: "#FFFFFF" },
    { k: "SURVIVAL STATUS", v: data.survivalStatus || "Under investigation", bg: "#FFE0E1" },
  ];
  items.forEach((it, idx) => {
    const y = 816 + idx * 78;
    drawPopCard(ctx, 102, y, BASE_WIDTH - 204, 62, 16, it.bg, 5, "#14141F", "#14141F", 3.5);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#14141F";
    ctx.font = `800 16px ${fonts.mono}`;
    ctx.fillText(it.k, 128, y + 32);
    drawFittedSingleLine(ctx, it.v, 952, y + 32, 560, {
      fontFamily: fonts.fun,
      weight: 800,
      maxSize: 22,
      minSize: 14,
      align: "right",
      baseline: "middle",
      color: "#14141F",
    });
  });

  // Statement box
  drawPopCard(ctx, 102, 1060, BASE_WIDTH - 204, 124, 22, "#FFFFFF", 7, "#14141F", "#14141F", 4.5);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#FF6D70";
  ctx.font = `800 16px ${fonts.mono}`;
  ctx.fillText("WITNESS QUOTE:", 130, 1080);
  drawWrappedText(
    ctx,
    `“${data.personalComment || "I need three business days to recover from that ending."}”`,
    130,
    1110,
    820,
    29,
    2,
    { font: `700 23px ${fonts.sans}`, color: "#14141F" }
  );

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20, 20, 31, 0.7)";
  ctx.font = `700 14px ${fonts.mono}`;
  ctx.fillText("*NOT ACTUALLY CLASSIFIED · FICTIONAL ENTERTAINMENT KEEPSAKE", BASE_WIDTH / 2, 1218);
}
