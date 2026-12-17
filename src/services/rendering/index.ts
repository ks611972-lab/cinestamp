import {
  DOOMSDAY_COLLECTION_SLUG,
  getDefaultTemplateForCategory,
  TEMPLATE_MAP,
} from "@/config/templates";
import type {
  CollectibleDataMap,
  DesignStyle,
  ExportFormat,
  ExportTier,
  ProductCategory,
  TemplateId,
} from "@/types";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  drawWatermark,
  ensureFontsLoaded,
  getCanvasFonts,
} from "./primitives";
import { drawDoomsdayWatermark } from "./doomsday-primitives";
import {
  renderSurvivorIdCinematic,
  renderSurvivorIdFun,
} from "./templates/survivor-id";
import {
  renderWrappedCinematic,
  renderWrappedFun,
} from "./templates/movie-night-wrapped";
import {
  renderSquadCinematic,
  renderSquadFun,
} from "./templates/last-squad-standing";
import {
  renderClassifiedCinematic,
  renderClassifiedFun,
} from "./templates/classified-report";
import {
  renderDoomIdCredential,
  renderDoomIdDossier,
  renderDoomIdEclipse,
} from "./templates/doomsday-survivor";
import {
  renderDoomRepAnalysis,
  renderDoomRepDamage,
  renderDoomRepReceipt,
} from "./templates/doomsday-report";
import {
  renderDoomSqBriefing,
  renderDoomSqPoster,
  renderDoomSqRoster,
} from "./templates/doomsday-squad";
import {
  renderDoomDosContainment,
  renderDoomDosGov,
  renderDoomDosTransmission,
} from "./templates/doomsday-dossier";

export interface RenderOptions<C extends ProductCategory = ProductCategory> {
  category: C;
  style: DesignStyle;
  data: CollectibleDataMap[C];
  tier: ExportTier;
  collectionSlug?: string;
  collectionName?: string;
  templateId?: TemplateId;
  /** Scale multiplier relative to 1080x1350. Default 1 (standard). Use 2 for 2160x2700 HD. */
  scale?: number;
}

function resolveTemplateId(options: RenderOptions): TemplateId {
  if (options.templateId && options.templateId in TEMPLATE_MAP) {
    const def = TEMPLATE_MAP[options.templateId];
    if (def.category === options.category) return def.id;
  }
  const slug = options.collectionSlug || DOOMSDAY_COLLECTION_SLUG;
  return getDefaultTemplateForCategory(slug, options.category).id;
}

export async function renderCollectibleToCanvas<C extends ProductCategory>(
  canvas: HTMLCanvasElement,
  options: RenderOptions<C>
): Promise<void> {
  const scale = options.scale ?? (options.tier === "premium" ? 2 : 1);
  const width = Math.round(BASE_WIDTH * scale);
  const height = Math.round(BASE_HEIGHT * scale);

  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  await ensureFontsLoaded();
  const fonts = getCanvasFonts();
  const templateId = resolveTemplateId(options);
  const templateDef = TEMPLATE_MAP[templateId];
  const isDoomsday = templateDef?.collectionSlug === DOOMSDAY_COLLECTION_SLUG;
  const collectionName =
    options.collectionName ||
    (isDoomsday ? "THE DOOMSDAY ARCHIVE" : "Premiere Night Collection");

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  switch (templateId) {
    // --- THE DOOMSDAY ARCHIVE (12 distinct templates) ---
    case "doom-id-credential":
      await renderDoomIdCredential(
        ctx,
        options.data as CollectibleDataMap["survivor-id"],
        options.style,
        fonts
      );
      break;
    case "doom-id-dossier":
      await renderDoomIdDossier(
        ctx,
        options.data as CollectibleDataMap["survivor-id"],
        options.style,
        fonts
      );
      break;
    case "doom-id-eclipse":
      await renderDoomIdEclipse(
        ctx,
        options.data as CollectibleDataMap["survivor-id"],
        options.style,
        fonts
      );
      break;

    case "doom-rep-analysis":
      await renderDoomRepAnalysis(
        ctx,
        options.data as CollectibleDataMap["movie-night-wrapped"],
        options.style,
        fonts
      );
      break;
    case "doom-rep-damage":
      await renderDoomRepDamage(
        ctx,
        options.data as CollectibleDataMap["movie-night-wrapped"],
        options.style,
        fonts
      );
      break;
    case "doom-rep-receipt":
      await renderDoomRepReceipt(
        ctx,
        options.data as CollectibleDataMap["movie-night-wrapped"],
        options.style,
        fonts
      );
      break;

    case "doom-sq-poster":
      await renderDoomSqPoster(
        ctx,
        options.data as CollectibleDataMap["last-squad-standing"],
        options.style,
        fonts
      );
      break;
    case "doom-sq-roster":
      await renderDoomSqRoster(
        ctx,
        options.data as CollectibleDataMap["last-squad-standing"],
        options.style,
        fonts
      );
      break;
    case "doom-sq-briefing":
      await renderDoomSqBriefing(
        ctx,
        options.data as CollectibleDataMap["last-squad-standing"],
        options.style,
        fonts
      );
      break;

    case "doom-dos-gov":
      await renderDoomDosGov(
        ctx,
        options.data as CollectibleDataMap["classified-report"],
        options.style,
        fonts
      );
      break;
    case "doom-dos-containment":
      await renderDoomDosContainment(
        ctx,
        options.data as CollectibleDataMap["classified-report"],
        options.style,
        fonts
      );
      break;
    case "doom-dos-transmission":
      await renderDoomDosTransmission(
        ctx,
        options.data as CollectibleDataMap["classified-report"],
        options.style,
        fonts
      );
      break;

    // --- CLASSIC PREMIERE NIGHT COLLECTION ---
    case "classic-survivor-id": {
      const d = options.data as CollectibleDataMap["survivor-id"];
      if (options.style === "cinematic") {
        await renderSurvivorIdCinematic(ctx, d, fonts, collectionName);
      } else {
        await renderSurvivorIdFun(ctx, d, fonts, collectionName);
      }
      break;
    }
    case "classic-movie-night-wrapped": {
      const d = options.data as CollectibleDataMap["movie-night-wrapped"];
      if (options.style === "cinematic") {
        await renderWrappedCinematic(ctx, d, fonts, collectionName);
      } else {
        await renderWrappedFun(ctx, d, fonts, collectionName);
      }
      break;
    }
    case "classic-last-squad-standing": {
      const d = options.data as CollectibleDataMap["last-squad-standing"];
      if (options.style === "cinematic") {
        await renderSquadCinematic(ctx, d, fonts, collectionName);
      } else {
        await renderSquadFun(ctx, d, fonts, collectionName);
      }
      break;
    }
    case "classic-classified-report": {
      const d = options.data as CollectibleDataMap["classified-report"];
      if (options.style === "cinematic") {
        await renderClassifiedCinematic(ctx, d, fonts, collectionName);
      } else {
        await renderClassifiedFun(ctx, d, fonts, collectionName);
      }
      break;
    }
  }

  // Watermark strictly applied on free standard exports; omitted on verified premium HD exports
  if (options.tier === "free") {
    if (isDoomsday) {
      drawDoomsdayWatermark(
        ctx,
        options.style === "fun",
        fonts,
        templateDef?.accessTier === "premium"
      );
    } else {
      drawWatermark(ctx, options.style, fonts);
    }
  }

  // Tiled watermark across the whole artwork so screenshots are not usable
  if (options.tier === "free") {
    ctx.save();
    ctx.translate(BASE_WIDTH / 2, BASE_HEIGHT / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.font = "800 48px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.fillStyle = "rgba(255,255,255,0.38)";
    for (let y = -900, row = 0; y <= 900; y += 150, row++) {
      for (let x = -1200; x <= 1200; x += 480) {
        const dx = x + (row % 2) * 240;
        ctx.strokeText("CINESTAMP PREVIEW", dx, y);
        ctx.fillText("CINESTAMP PREVIEW", dx, y);
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

export async function exportCollectibleImage<C extends ProductCategory>(
  options: Omit<RenderOptions<C>, "scale"> & { format?: ExportFormat }
): Promise<{
  blob: Blob;
  dataUrl: string;
  filename: string;
  width: number;
  height: number;
  mimeType: string;
}> {
  const format: ExportFormat = options.format ?? "png";
  const scale = options.tier === "premium" ? 2 : 1; // 2160x2700 HD vs 1080x1350 Standard
  const canvas = document.createElement("canvas");
  await renderCollectibleToCanvas(canvas, { ...options, scale });

  const mimeType = format === "webp" ? "image/webp" : "image/png";
  const quality = format === "webp" ? 0.94 : undefined;

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error("Failed to encode collectible image."));
      },
      mimeType,
      quality
    );
  });

  const dataUrl = canvas.toDataURL(mimeType, quality);
  const templateId = resolveTemplateId(options);
  const tierTag = options.tier === "premium" ? "hd" : "standard";
  const filename = `cinestamp-${templateId}-${options.style}-${tierTag}.${format}`;

  return {
    blob,
    dataUrl,
    filename,
    width: canvas.width,
    height: canvas.height,
    mimeType,
  };
}

export function triggerBrowserDownload(blobOrDataUrl: Blob | string, filename: string) {
  const link = document.createElement("a");
  if (typeof blobOrDataUrl === "string") {
    link.href = blobOrDataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }
  const url = URL.createObjectURL(blobOrDataUrl);
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
