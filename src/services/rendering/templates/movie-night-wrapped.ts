import { BRAND } from "@/config/brand";
import { clamp, formatDisplayDate } from "@/lib/utils";
import type { MovieNightWrappedData } from "@/types";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  type CanvasFonts,
  drawCineStampEmblem,
  drawCoverImage,
  drawFittedSingleLine,
  drawGoldGradient,
  drawPopCard,
  drawStarburst,
  drawWrappedText,
  loadImageCached,
  roundRectPath,
} from "../primitives";

export async function renderWrappedCinematic(
  ctx: CanvasRenderingContext2D,
  data: MovieNightWrappedData,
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

  const overlay = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  overlay.addColorStop(0, "rgba(10, 10, 14, 0.72)");
  overlay.addColorStop(0.5, "rgba(12, 12, 16, 0.8)");
  overlay.addColorStop(1, "rgba(8, 8, 12, 0.94)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // Outer refined border
  roundRectPath(ctx, 56, 56, BASE_WIDTH - 112, BASE_HEIGHT - 136, 32);
  ctx.strokeStyle = drawGoldGradient(ctx, 56, 56, 1024, 1270);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Header
  drawCineStampEmblem(ctx, 96, 94, 48, "#F0A93B", "#12141A");
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F4F5F7";
  ctx.font = `700 22px ${fonts.serif}`;
  ctx.fillText(BRAND.name.toUpperCase(), 160, 110);
  ctx.fillStyle = "#9BA1AD";
  ctx.font = `500 15px ${fonts.mono}`;
  ctx.fillText(collectionName.toUpperCase().slice(0, 32), 160, 134);

  drawFittedSingleLine(ctx, formatDisplayDate(data.eventDate).toUpperCase(), 982, 118, 260, {
    fontFamily: fonts.mono,
    weight: 600,
    maxSize: 18,
    minSize: 13,
    align: "right",
    baseline: "middle",
    color: "#F0A93B",
  });

  // Optional circular avatar top-right of title
  if (photo) {
    drawCoverImage(ctx, photo, 834, 178, 148, 148, 74);
    roundRectPath(ctx, 834, 178, 148, 148, 74);
    ctx.strokeStyle = "#F0A93B";
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  const titleMaxW = photo ? 700 : 880;
  ctx.textAlign = "left";
  ctx.fillStyle = "#F0A93B";
  ctx.font = `600 18px ${fonts.mono}`;
  ctx.fillText("POST-SCREENING CHRONICLE", 98, 200);

  drawFittedSingleLine(ctx, "MOVIE NIGHT", 98, 272, titleMaxW, {
    fontFamily: fonts.poster,
    weight: 700,
    maxSize: 78,
    minSize: 48,
    color: "#F4F5F7",
  });
  drawFittedSingleLine(ctx, "WRAPPED", 98, 344, titleMaxW, {
    fontFamily: fonts.poster,
    weight: 700,
    maxSize: 78,
    minSize: 48,
    color: drawGoldGradient(ctx, 98, 280, 560, 350),
  });

  // Attendee & Event subtitle bar
  roundRectPath(ctx, 96, 376, 888, 92, 18);
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 169, 59, 0.25)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  drawFittedSingleLine(
    ctx,
    `${data.customerName || "Cinema Goer"}  ·  ${data.eventName || "Opening Night"}`,
    126,
    418,
    828,
    {
      fontFamily: fonts.sans,
      weight: 700,
      maxSize: 28,
      minSize: 16,
      color: "#F4F5F7",
    }
  );
  drawFittedSingleLine(
    ctx,
    data.venue || "At a cinema near you",
    126,
    448,
    828,
    {
      fontFamily: fonts.mono,
      weight: 400,
      maxSize: 17,
      minSize: 13,
      color: "#9BA1AD",
    }
  );

  // 2x3 Metric Grid (user-selected fictional stats)
  const metrics = [
    { label: "ENTERTAINMENT", value: `${clamp(data.entertainmentRating, 1, 10)}/10`, pct: clamp(data.entertainmentRating, 1, 10) * 10, accent: "#F0A93B" },
    { label: "EMOTIONAL DAMAGE", value: `${clamp(data.emotionalDamage, 0, 100)}%`, pct: clamp(data.emotionalDamage, 0, 100), accent: "#FF6D70" },
    { label: "FRIENDS ATTENDING", value: `${clamp(data.friendsAttending, 1, 50)}`, pct: clamp(data.friendsAttending * 16, 15, 100), accent: "#64D6C2" },
    { label: "BRAIN CELLS LOST", value: `${clamp(data.brainCellsLost, 0, 100)}%`, pct: clamp(data.brainCellsLost, 0, 100), accent: "#FCD385" },
    { label: "TOTAL REGRETS", value: `${clamp(data.regrets, 0, 10)}`, pct: clamp(data.regrets * 10, 4, 100), accent: "#9BA1AD" },
    { label: "MEMORIES MADE", value: "PRICELESS", pct: 100, accent: "#F0A93B" },
  ];

  const colW = 428;
  const rowH = 128;
  const gapX = 32;
  const gapY = 24;
  const startY = 496;

  metrics.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 96 + col * (colW + gapX);
    const y = startY + row * (rowH + gapY);

    roundRectPath(ctx, x, y, colW, rowH, 20);
    ctx.fillStyle = "rgba(18, 20, 26, 0.85)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#9BA1AD";
    ctx.font = `600 16px ${fonts.mono}`;
    ctx.fillText(m.label, x + 26, y + 22);

    drawFittedSingleLine(ctx, m.value, x + 26, y + 84, colW - 52, {
      fontFamily: fonts.poster,
      weight: 700,
      maxSize: 44,
      minSize: 28,
      color: m.accent,
    });

    // Progress meter
    roundRectPath(ctx, x + 26, y + 98, colW - 52, 8, 4);
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fill();
    roundRectPath(ctx, x + 26, y + 98, Math.max(12, ((colW - 52) * m.pct) / 100), 8, 4);
    ctx.fillStyle = m.accent;
    ctx.fill();
  });

  // Favourite Moment & Personal Verdict cards
  roundRectPath(ctx, 96, 956, 888, 114, 20);
  ctx.fillStyle = "rgba(240, 169, 59, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 169, 59, 0.32)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#F0A93B";
  ctx.font = `600 16px ${fonts.mono}`;
  ctx.textBaseline = "top";
  ctx.fillText("FAVOURITE MOMENT", 126, 976);
  drawWrappedText(
    ctx,
    data.favouriteMoment || "When the lights dimmed and the opening score hit.",
    126,
    1006,
    828,
    28,
    2,
    { font: `500 22px ${fonts.sans}`, color: "#F4F5F7" }
  );

  roundRectPath(ctx, 96, 1088, 888, 104, 20);
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  ctx.fill();
  ctx.fillStyle = "#9BA1AD";
  ctx.font = `600 16px ${fonts.mono}`;
  ctx.fillText("FINAL VERDICT", 126, 1106);
  drawWrappedText(
    ctx,
    `“${data.personalVerdict || "10/10 would skip sleep for this again."}”`,
    126,
    1134,
    828,
    26,
    2,
    { font: `700 22px ${fonts.sans}`, color: "#FCD385" }
  );

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(155, 161, 173, 0.72)";
  ctx.font = `500 14px ${fonts.mono}`;
  ctx.fillText("USER-SELECTED ENTERTAINMENT STATS · NOT INDEPENDENTLY VERIFIED", BASE_WIDTH / 2, 1218);
}

export async function renderWrappedFun(
  ctx: CanvasRenderingContext2D,
  data: MovieNightWrappedData,
  fonts: CanvasFonts,
  collectionName: string
) {
  const [bg, photo] = await Promise.all([
    loadImageCached("/assets/bg-fun-sunburst.png"),
    loadImageCached(data.photoDataUrl),
  ]);

  ctx.fillStyle = "#FFF4CC";
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  if (bg) {
    drawCoverImage(ctx, bg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
  }

  // Header ribbon
  drawPopCard(ctx, 68, 62, BASE_WIDTH - 136, 78, 39, "#14141F", 6, "#FF6D70", "#14141F", 4);
  drawCineStampEmblem(ctx, 88, 77, 48, "#FFCB45", "#14141F");
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFDF5";
  ctx.font = `800 24px ${fonts.fun}`;
  ctx.fillText(`${BRAND.name.toUpperCase()} WRAPPED`, 152, 102);
  drawFittedSingleLine(ctx, formatDisplayDate(data.eventDate), 982, 102, 240, {
    fontFamily: fonts.mono,
    weight: 700,
    maxSize: 18,
    minSize: 13,
    align: "right",
    baseline: "middle",
    color: "#64D6C2",
  });

  // Big headline card
  drawPopCard(ctx, 68, 170, BASE_WIDTH - 136, 200, 32, "#FFFFFF", 10, "#14141F", "#14141F", 5);
  if (photo) {
    drawPopCard(ctx, 838, 198, 144, 144, 72, "#64D6C2", 5, "#14141F", "#14141F", 4);
    drawCoverImage(ctx, photo, 844, 204, 132, 132, 66);
  } else {
    drawStarburst(ctx, 906, 268, 10, 72, 50, "#FFCB45", "#14141F", 4);
    ctx.fillStyle = "#14141F";
    ctx.font = `800 28px ${fonts.fun}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${clamp(data.entertainmentRating, 1, 10)}/10`, 906, 270);
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#FF6D70";
  ctx.font = `800 18px ${fonts.mono}`;
  ctx.fillText(`${collectionName.toUpperCase().slice(0, 26)} RECAP`, 104, 196);
  drawFittedSingleLine(
    ctx,
    `${(data.customerName || "Your").toUpperCase()}'S NIGHT`,
    104,
    274,
    700,
    {
      fontFamily: fonts.fun,
      weight: 800,
      maxSize: 56,
      minSize: 28,
      color: "#14141F",
    }
  );
  drawFittedSingleLine(
    ctx,
    `${data.eventName || "Movie Night"}${data.venue ? ` @ ${data.venue}` : ""}`,
    104,
    318,
    700,
    {
      fontFamily: fonts.sans,
      weight: 700,
      maxSize: 22,
      minSize: 15,
      color: "#3F4254",
    }
  );

  // Colourful pop stat tiles
  const tiles = [
    { label: "ENTERTAINMENT", value: `${clamp(data.entertainmentRating, 1, 10)}/10`, bg: "#FFCB45", text: "#14141F" },
    { label: "EMOTIONAL DAMAGE", value: `${clamp(data.emotionalDamage, 0, 100)}/100`, bg: "#FF6D70", text: "#FFFFFF" },
    { label: "SQUAD COUNT", value: `${clamp(data.friendsAttending, 1, 50)} FRIENDS`, bg: "#64D6C2", text: "#14141F" },
    { label: "BRAIN CELLS LOST", value: `${clamp(data.brainCellsLost, 0, 100)}%`, bg: "#FFFFFF", text: "#14141F" },
    { label: "REGRETS LOGGED", value: `${clamp(data.regrets, 0, 10)}`, bg: "#DDF7F2", text: "#14141F" },
    { label: "MEMORIES", value: "PRICELESS", bg: "#14141F", text: "#FFCB45" },
  ];

  const colW = 456;
  const rowH = 148;
  const startY = 404;

  tiles.forEach((t, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 68 + col * (colW + 32);
    const y = startY + row * (rowH + 26);

    drawPopCard(ctx, x, y, colW, rowH, 26, t.bg, 8, "#14141F", "#14141F", 5);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = t.bg === "#14141F" ? "#FFFDF5" : t.text;
    ctx.globalAlpha = 0.85;
    ctx.font = `800 17px ${fonts.mono}`;
    ctx.fillText(t.label, x + 28, y + 26);
    ctx.globalAlpha = 1;

    drawFittedSingleLine(ctx, t.value, x + 28, y + 106, colW - 56, {
      fontFamily: fonts.fun,
      weight: 800,
      maxSize: 52,
      minSize: 28,
      color: t.text,
    });
  });

  // Highlight quote box
  drawPopCard(ctx, 68, 926, BASE_WIDTH - 136, 134, 28, "#FFFFFF", 9, "#14141F", "#14141F", 5);
  ctx.fillStyle = "#FF6D70";
  ctx.font = `800 17px ${fonts.mono}`;
  ctx.textBaseline = "top";
  ctx.fillText("PEAK MOMENT OF THE NIGHT", 104, 948);
  drawWrappedText(
    ctx,
    data.favouriteMoment || "Everyone simultaneously losing it at the twist.",
    104,
    982,
    870,
    30,
    2,
    { font: `700 24px ${fonts.sans}`, color: "#14141F" }
  );

  // Verdict sticker pill
  drawPopCard(ctx, 68, 1084, BASE_WIDTH - 136, 114, 28, "#FFCB45", 9, "#14141F", "#14141F", 5);
  ctx.fillStyle = "#14141F";
  ctx.font = `800 17px ${fonts.mono}`;
  ctx.fillText("OFFICIAL VERDICT", 104, 1104);
  drawWrappedText(
    ctx,
    `“${data.personalVerdict || "No thoughts, just vibes and popcorn."}”`,
    104,
    1134,
    870,
    28,
    2,
    { font: `800 23px ${fonts.fun}`, color: "#14141F" }
  );

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20, 20, 31, 0.72)";
  ctx.font = `700 14px ${fonts.mono}`;
  ctx.fillText("100% UNSCIENTIFIC USER-PICKED STATS · FOR ENTERTAINMENT ONLY", BASE_WIDTH / 2, 1228);
}
