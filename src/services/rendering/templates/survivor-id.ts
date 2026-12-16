import { BRAND } from "@/config/brand";
import { formatDisplayDate } from "@/lib/utils";
import type { SurvivorIdData } from "@/types";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  type CanvasFonts,
  drawCineStampEmblem,
  drawCornerBrackets,
  drawCoverImage,
  drawDecorativeDiamonds,
  drawFallbackMonogram,
  drawFilmSprockets,
  drawFittedSingleLine,
  drawGoldGradient,
  drawHalftoneDots,
  drawPopCard,
  drawRubberStamp,
  drawStarburst,
  drawWrappedText,
  loadImageCached,
  roundRectPath,
} from "../primitives";

export async function renderSurvivorIdCinematic(
  ctx: CanvasRenderingContext2D,
  data: SurvivorIdData,
  fonts: CanvasFonts,
  collectionName: string
) {
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/bg-cinematic-obsidian.png"),
    loadImageCached(data.photoDataUrl),
  ]);

  // Base background
  ctx.fillStyle = "#0B0C10";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) {
    drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
  }

  // Deep radial vignette for typography clarity
  const vig = ctx.createRadialGradient(540, 560, 180, 540, 675, 860);
  vig.addColorStop(0, "rgba(18, 20, 26, 0.12)");
  vig.addColorStop(1, "rgba(6, 7, 10, 0.88)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Subtle side film sprocket accents
  drawFilmSprockets(ctx, 22, 90, 1240, "rgba(240, 169, 59, 0.14)");
  drawFilmSprockets(ctx, BASE_WIDTH - 34, 90, 1240, "rgba(240, 169, 59, 0.14)");

  // Outer metallic collector card frame
  const cardX = 64;
  const cardY = 64;
  const cardW = BASE_WIDTH - 128;
  const cardH = BASE_HEIGHT - 144;

  roundRectPath(ctx, cardX, cardY, cardW, cardH, 34);
  const panelGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  panelGrad.addColorStop(0, "rgba(18, 20, 27, 0.88)");
  panelGrad.addColorStop(0.5, "rgba(13, 15, 21, 0.84)");
  panelGrad.addColorStop(1, "rgba(22, 19, 16, 0.9)");
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.strokeStyle = drawGoldGradient(ctx, cardX, cardY, cardX + cardW, cardY + cardH);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner hairline frame
  roundRectPath(ctx, cardX + 14, cardY + 14, cardW - 28, cardH - 28, 24);
  ctx.strokeStyle = "rgba(240, 169, 59, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Header bar
  drawCineStampEmblem(ctx, 108, 108, 56, "#F0A93B", "#0E1016");
  ctx.fillStyle = "#F4F5F7";
  ctx.font = `700 26px ${fonts.serif}`;
  ctx.textBaseline = "top";
  ctx.fillText(BRAND.name.toUpperCase(), 180, 110);
  ctx.fillStyle = "#9BA1AD";
  ctx.font = `500 17px ${fonts.mono}`;
  ctx.fillText(collectionName.toUpperCase().slice(0, 34), 180, 144);

  // Decorative top-right serial pill
  const serial = (data.idNumber || "CS-000000-XX").toUpperCase();
  roundRectPath(ctx, 680, 112, 290, 48, 24);
  ctx.fillStyle = "rgba(240, 169, 59, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 169, 59, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawFittedSingleLine(ctx, serial, 825, 137, 250, {
    fontFamily: fonts.mono,
    weight: 600,
    maxSize: 20,
    minSize: 13,
    align: "center",
    baseline: "middle",
    color: "#FCD385",
  });

  // Divider line
  const divGrad = ctx.createLinearGradient(108, 192, 972, 192);
  divGrad.addColorStop(0, "rgba(240,169,59,0)");
  divGrad.addColorStop(0.5, "rgba(240,169,59,0.65)");
  divGrad.addColorStop(1, "rgba(240,169,59,0)");
  ctx.fillStyle = divGrad;
  ctx.fillRect(108, 192, 864, 2);

  // Title banner
  ctx.fillStyle = "#F0A93B";
  ctx.font = `600 19px ${fonts.mono}`;
  ctx.textAlign = "center";
  ctx.fillText("FICTIONAL COLLECTOR EDITION  //  SERIES 01", BASE_WIDTH / 2, 224);

  drawFittedSingleLine(ctx, "SURVIVOR IDENTITY", BASE_WIDTH / 2, 300, 820, {
    fontFamily: fonts.serif,
    weight: 700,
    maxSize: 60,
    minSize: 36,
    align: "center",
    color: drawGoldGradient(ctx, 200, 250, 880, 310),
  });

  // Portrait Frame (centered hero visual)
  const pSize = 370;
  const px = (BASE_WIDTH - pSize) / 2;
  const py = 338;

  // Ambient glow behind portrait
  const glow = ctx.createRadialGradient(540, py + pSize / 2, 60, 540, py + pSize / 2, 280);
  glow.addColorStop(0, "rgba(240, 169, 59, 0.34)");
  glow.addColorStop(1, "rgba(240, 169, 59, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(px - 100, py - 80, pSize + 200, pSize + 160);

  if (photo) {
    drawCoverImage(ctx, photo, px, py, pSize, pSize, 28);
    // Subtle dark gradient at bottom edge of photo
    const photoFade = ctx.createLinearGradient(px, py + pSize - 90, px, py + pSize);
    photoFade.addColorStop(0, "rgba(11,12,16,0)");
    photoFade.addColorStop(1, "rgba(11,12,16,0.7)");
    roundRectPath(ctx, px, py, pSize, pSize, 28);
    ctx.fillStyle = photoFade;
    ctx.fill();
  } else {
    drawFallbackMonogram(ctx, data.fullName, px, py, pSize, pSize, 28, "cinematic", fonts);
  }

  roundRectPath(ctx, px, py, pSize, pSize, 28);
  ctx.strokeStyle = drawGoldGradient(ctx, px, py, px + pSize, py + pSize);
  ctx.lineWidth = 4;
  ctx.stroke();
  drawCornerBrackets(ctx, px - 14, py - 14, pSize + 28, pSize + 28, 30, "#F0A93B", 3);

  // Survival status ribbon overlapping bottom edge of portrait
  const statusText = (data.survivalStatus || "STILL PROCESSING").toUpperCase();
  roundRectPath(ctx, 310, py + pSize - 24, 460, 52, 26);
  ctx.fillStyle = drawGoldGradient(ctx, 310, py + pSize - 24, 770, py + pSize + 28);
  ctx.fill();
  drawFittedSingleLine(ctx, `STATUS: ${statusText}`, BASE_WIDTH / 2, py + pSize + 3, 420, {
    fontFamily: fonts.mono,
    weight: 700,
    maxSize: 19,
    minSize: 12,
    align: "center",
    baseline: "middle",
    color: "#0B0C10",
  });

  // Name & Personality
  drawFittedSingleLine(ctx, (data.fullName || "YOUR NAME").toUpperCase(), BASE_WIDTH / 2, 816, 820, {
    fontFamily: fonts.poster,
    weight: 700,
    maxSize: 66,
    minSize: 30,
    align: "center",
    color: "#F4F5F7",
  });

  if (data.personality) {
    drawFittedSingleLine(ctx, `ARCHETYPE  ·  ${data.personality.toUpperCase()}`, BASE_WIDTH / 2, 854, 780, {
      fontFamily: fonts.mono,
      weight: 500,
      maxSize: 20,
      minSize: 13,
      align: "center",
      color: "#F0A93B",
    });
  }

  // Metadata 3-column grid card
  roundRectPath(ctx, 114, 888, 852, 132, 20);
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const cols = [
    { label: "EVENT", value: data.eventName || "Premiere Night", x: 146, w: 260 },
    { label: "CITY", value: data.city || "Worldwide", x: 428, w: 210 },
    { label: "DATE", value: formatDisplayDate(data.eventDate), x: 662, w: 274 },
  ];

  for (const col of cols) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#9BA1AD";
    ctx.font = `600 16px ${fonts.mono}`;
    ctx.fillText(col.label, col.x, 916);
    drawFittedSingleLine(ctx, col.value, col.x, 976, col.w, {
      fontFamily: fonts.sans,
      weight: 700,
      maxSize: 26,
      minSize: 16,
      color: "#F4F5F7",
    });
  }

  // Vertical separators inside grid
  ctx.fillStyle = "rgba(240, 169, 59, 0.25)";
  ctx.fillRect(410, 912, 1.5, 84);
  ctx.fillRect(644, 912, 1.5, 84);

  // Venue + Tagline
  if (data.venue) {
    drawFittedSingleLine(ctx, `VENUE  //  ${data.venue}`, BASE_WIDTH / 2, 1054, 820, {
      fontFamily: fonts.mono,
      weight: 500,
      maxSize: 19,
      minSize: 13,
      align: "center",
      color: "#9BA1AD",
    });
  }

  const quote = data.tagline
    ? `“${data.tagline.trim()}”`
    : "“A night worth remembering, stamped forever.”";
  drawWrappedText(ctx, quote, BASE_WIDTH / 2, 1076, 780, 34, 2, {
    font: `500 24px ${fonts.sans}`,
    color: "#E2E5EC",
    align: "center",
  });

  // Footer decorative non-scannable diamonds & disclaimer
  drawDecorativeDiamonds(ctx, 130, 1188, 12, 22, 9, "rgba(240,169,59,0.28)", "#F0A93B");
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(155, 161, 173, 0.72)";
  ctx.font = `500 14px ${fonts.mono}`;
  ctx.fillText("DECORATIVE KEEPSAKE · NOT AN OFFICIAL ID", 954, 1180);
  ctx.fillText(`${BRAND.taglineUpper}`, 954, 1200);
}

export async function renderSurvivorIdFun(
  ctx: CanvasRenderingContext2D,
  data: SurvivorIdData,
  fonts: CanvasFonts,
  collectionName: string
) {
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/bg-fun-pop.png"),
    loadImageCached(data.photoDataUrl),
  ]);

  // Bright warm cream base
  ctx.fillStyle = "#FFFDF5";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
    ctx.restore();
  }

  // Playful graphic corners
  drawHalftoneDots(ctx, 36, 36, 7, 7, 22, "#64D6C2", 7);
  drawHalftoneDots(ctx, 880, 1120, 7, 7, 22, "#FF6D70", 7);

  // Diagonal mint & yellow accents
  ctx.save();
  ctx.fillStyle = "#FFCB45";
  ctx.beginPath();
  ctx.arc(980, 140, 160, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#64D6C2";
  ctx.beginPath();
  ctx.arc(90, 1180, 135, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Main offset-shadow badge card
  drawPopCard(ctx, 72, 108, BASE_WIDTH - 144, BASE_HEIGHT - 208, 40, "#FFFFFF", 14, "#14141F", "#14141F", 6);

  // Lanyard slot cutout illusion at top
  drawPopCard(ctx, 450, 78, 180, 56, 28, "#FF6D70", 5, "#14141F", "#14141F", 5);
  roundRectPath(ctx, 492, 98, 96, 16, 8);
  ctx.fillStyle = "#FFFDF5";
  ctx.fill();
  ctx.strokeStyle = "#14141F";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header strip inside badge
  roundRectPath(ctx, 102, 154, BASE_WIDTH - 204, 86, 22);
  ctx.fillStyle = "#14141F";
  ctx.fill();

  drawCineStampEmblem(ctx, 122, 171, 52, "#FFCB45", "#14141F");
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFCB45";
  ctx.font = `800 28px ${fonts.fun}`;
  ctx.fillText(BRAND.name.toUpperCase(), 188, 188);
  ctx.fillStyle = "#FFFDF5";
  ctx.font = `600 16px ${fonts.mono}`;
  ctx.fillText(collectionName.toUpperCase().slice(0, 28), 188, 218);

  const serial = (data.idNumber || "CS-000000-XX").toUpperCase();
  drawFittedSingleLine(ctx, serial, 954, 198, 240, {
    fontFamily: fonts.mono,
    weight: 700,
    maxSize: 20,
    minSize: 13,
    align: "right",
    baseline: "middle",
    color: "#64D6C2",
  });

  // Big playful headline
  drawFittedSingleLine(ctx, "I SURVIVED THIS!", BASE_WIDTH / 2, 314, 820, {
    fontFamily: fonts.fun,
    weight: 800,
    maxSize: 66,
    minSize: 36,
    align: "center",
    color: "#14141F",
  });

  // Subtitle pill
  roundRectPath(ctx, 310, 332, 460, 42, 21);
  ctx.fillStyle = "#64D6C2";
  ctx.fill();
  ctx.strokeStyle = "#14141F";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  drawFittedSingleLine(ctx, "UNOFFICIAL SURVIVOR BADGE", BASE_WIDTH / 2, 353, 420, {
    fontFamily: fonts.mono,
    weight: 700,
    maxSize: 18,
    minSize: 13,
    align: "center",
    baseline: "middle",
    color: "#14141F",
  });

  // Portrait with sticker shadow
  const pSize = 336;
  const px = (BASE_WIDTH - pSize) / 2;
  const py = 406;
  drawPopCard(ctx, px - 10, py - 10, pSize + 20, pSize + 20, 34, "#FFCB45", 12, "#14141F", "#14141F", 5);
  if (photo) {
    drawCoverImage(ctx, photo, px, py, pSize, pSize, 24);
  } else {
    drawFallbackMonogram(ctx, data.fullName, px, py, pSize, pSize, 24, "fun", fonts);
  }

  // Starburst sticker top-right of photo
  drawStarburst(ctx, px + pSize + 18, py + 36, 12, 74, 54, "#FF6D70", "#14141F", 4.5);
  ctx.save();
  ctx.translate(px + pSize + 18, py + 36);
  ctx.rotate(0.18);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 19px ${fonts.fun}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("100%", 0, -10);
  ctx.font = `800 15px ${fonts.mono}`;
  ctx.fillText("REAL*", 0, 12);
  ctx.restore();

  // Tilted personality sticker bottom-left of photo
  if (data.personality) {
    drawRubberStamp(
      ctx,
      data.personality.toUpperCase().slice(0, 22),
      268,
      py + pSize - 10,
      -8,
      "#14141F",
      fonts,
      20
    );
  }

  // Subject Name
  drawFittedSingleLine(ctx, (data.fullName || "YOUR NAME").toUpperCase(), BASE_WIDTH / 2, 830, 810, {
    fontFamily: fonts.fun,
    weight: 800,
    maxSize: 60,
    minSize: 28,
    align: "center",
    color: "#14141F",
  });

  // Info sticker pills
  drawPopCard(ctx, 118, 862, 405, 116, 22, "#FFF4CC", 6, "#14141F", "#14141F", 4);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#FF6D70";
  ctx.font = `800 16px ${fonts.mono}`;
  ctx.fillText("EVENT / NIGHT", 142, 882);
  drawFittedSingleLine(ctx, data.eventName || "Premiere Night", 142, 938, 355, {
    fontFamily: fonts.fun,
    weight: 800,
    maxSize: 27,
    minSize: 16,
    color: "#14141F",
  });

  drawPopCard(ctx, 557, 862, 405, 116, 22, "#DDF7F2", 6, "#14141F", "#14141F", 4);
  ctx.fillStyle = "#14141F";
  ctx.font = `800 16px ${fonts.mono}`;
  ctx.fillText("WHERE & WHEN", 581, 882);
  drawFittedSingleLine(
    ctx,
    `${data.city || "Earth"} · ${formatDisplayDate(data.eventDate)}`,
    581,
    938,
    355,
    {
      fontFamily: fonts.fun,
      weight: 800,
      maxSize: 25,
      minSize: 15,
      color: "#14141F",
    }
  );

  // Status banner
  drawPopCard(ctx, 118, 1004, 844, 72, 20, "#FF6D70", 6, "#14141F", "#14141F", 4);
  drawFittedSingleLine(
    ctx,
    `CURRENT MOOD: ${(data.survivalStatus || "STILL PROCESSING").toUpperCase()}`,
    BASE_WIDTH / 2,
    1041,
    790,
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

  // Tagline
  const quote = data.tagline
    ? `“${data.tagline.trim()}”`
    : "“Came for snacks, stayed for emotional chaos.”";
  drawWrappedText(ctx, quote, BASE_WIDTH / 2, 1098, 800, 32, 2, {
    font: `700 23px ${fonts.sans}`,
    color: "#14141F",
    align: "center",
  });

  // Tiny venue + disclaimer
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20, 20, 31, 0.65)";
  ctx.font = `600 14px ${fonts.mono}`;
  ctx.fillText(
    `${data.venue ? `${data.venue} · ` : ""}*100% FICTIONAL FUN BADGE · NOT AN OFFICIAL ID`,
    BASE_WIDTH / 2,
    1204
  );
}
