"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Upload,
  Trash2,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Check,
  X,
  Lock,
  Sparkles,
} from "lucide-react";
import { clamp } from "@/lib/utils";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

interface ImageUploaderCropperProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  aspect?: number; // width / height, e.g. 1 for square, 4/3 for squad
  hint?: string;
  samplePhotoUrl?: string;
  label?: string;
  compact?: boolean;
  accent?: "gold" | "emerald";
}

export function ImageUploaderCropper({
  value,
  onChange,
  aspect = 1,
  hint = "Optional photo (JPG, PNG, WebP · max 8 MB)",
  samplePhotoUrl,
  label = "Photo (Optional)",
  compact = false,
  accent = "gold",
}: ImageUploaderCropperProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);

  // Crop transform state
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stageW = 320;
  const stageH = Math.round(stageW / aspect);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Image is larger than 8 MB. Please choose a smaller photo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawSrc(reader.result);
        setZoom(1);
        setRotation(0);
        setOffset({ x: 0, y: 0 });
      }
    };
    reader.onerror = () => setError("Could not read the selected image.");
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!rawSrc) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoadedImg(img);
    };
    img.onerror = () => {
      if (!cancelled) {
        setError("Could not decode image file.");
        setRawSrc(null);
      }
    };
    img.src = rawSrc;
    return () => {
      cancelled = true;
    };
  }, [rawSrc]);

  const drawCrop = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      img: HTMLImageElement,
      outW: number,
      outH: number,
      currentZoom: number,
      currentRot: number,
      currentOffset: { x: number; y: number }
    ) => {
      const swapped = currentRot % 180 !== 0;
      const effW = swapped ? img.naturalHeight : img.naturalWidth;
      const effH = swapped ? img.naturalWidth : img.naturalHeight;
      const baseScale = Math.max(outW / effW, outH / effH);
      const scale = baseScale * currentZoom;

      ctx.save();
      ctx.clearRect(0, 0, outW, outH);
      ctx.fillStyle = "#0B0C10";
      ctx.fillRect(0, 0, outW, outH);

      const ratio = outW / stageW;
      ctx.translate(
        outW / 2 + currentOffset.x * ratio,
        outH / 2 + currentOffset.y * ratio
      );
      ctx.rotate((currentRot * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
    },
    [stageW]
  );

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loadedImg) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = stageW * dpr;
    canvas.height = stageH * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCrop(ctx, loadedImg, stageW, stageH, zoom, rotation, offset);
  }, [loadedImg, zoom, rotation, offset, stageW, stageH, drawCrop]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const bound = 240 * zoom;
    setOffset({
      x: clamp(dragRef.current.origX + dx, -bound, bound),
      y: clamp(dragRef.current.origY + dy, -bound, bound),
    });
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const applyCrop = () => {
    if (!loadedImg) return;
    const exportW = 960;
    const exportH = Math.round(exportW / aspect);
    const outCanvas = document.createElement("canvas");
    outCanvas.width = exportW;
    outCanvas.height = exportH;
    const ctx = outCanvas.getContext("2d");
    if (!ctx) return;
    drawCrop(ctx, loadedImg, exportW, exportH, zoom, rotation, offset);
    const dataUrl = outCanvas.toDataURL("image/jpeg", 0.9);
    onChange(dataUrl);
    setRawSrc(null);
    setLoadedImg(null);
  };

  const accentColor = accent === "emerald" ? "text-[#A2B98A]" : "text-[#F0A93B]";
  const accentBorder =
    accent === "emerald" ? "border-[#B59A62]/65" : "border-[#F0A93B]/50";

  return (
    <div className={compact ? "relative shrink-0" : "space-y-2.5"}>
      {compact ? (
        <div className="relative group">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            title={value ? "Replace member photo" : "Upload member photo"}
            aria-label={value ? `Replace ${label}` : `Upload ${label}`}
            className={`relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border bg-[#0B0C10] transition cursor-pointer ${
              value
                ? accentBorder
                : "border-dashed border-white/20 hover:border-white/45 text-[#9BA1AD]"
            }`}
          >
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt={label} className="h-full w-full object-cover" />
            ) : (
              <Upload className={`h-4 w-4 ${accentColor}`} />
            )}
          </button>
          {value && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              title="Remove photo"
              aria-label={`Remove ${label}`}
              className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#303B35] ring-1 ring-[#B59A62] text-[#ECECE4] shadow cursor-pointer"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B6BCC8]">
              {label}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#78965A]">
              <Lock className="h-3 w-3" />
              Stays on your device
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.025] p-3">
            {value ? (
              <div
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border ${accentBorder} bg-[#0B0C10]`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt="Cropped collectible upload preview"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#9BA1AD]">
                <Upload className="h-5 w-5" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs text-[#9BA1AD]">{hint}</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#F4F5F7] transition hover:bg-white/15 cursor-pointer"
                >
                  <Upload className={`h-3.5 w-3.5 ${accentColor}`} />
                  {value ? "Replace & Crop" : "Upload Photo"}
                </button>
                {samplePhotoUrl && value !== samplePhotoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      onChange(samplePhotoUrl);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3 py-1.5 text-xs font-medium text-[#C4C9D4] transition hover:border-white/35 hover:text-white cursor-pointer"
                  >
                    <Sparkles className={`h-3 w-3 ${accentColor}`} />
                    Use Sample
                  </button>
                )}
                {value && (
                  <button
                    type="button"
                    onClick={() => onChange(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload photo for collectible"
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-[#FF8A8C]">
          {error}
        </p>
      )}

      {/* Interactive Cropper Modal */}
      {rawSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Crop your photo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#12141C] p-5 text-[#F4F5F7] shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">Crop &amp; Frame Photo</h3>
                <p className="text-xs text-[#9BA1AD]">
                  Drag to reposition · Processed strictly in your browser
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRawSrc(null);
                  setLoadedImg(null);
                }}
                aria-label="Cancel crop"
                className="rounded-full p-1.5 text-[#9BA1AD] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex justify-center">
              <div
                className="relative overflow-hidden rounded-2xl ring-2 ring-[#F0A93B]"
                style={{ width: stageW, height: stageH }}
              >
                <canvas
                  ref={previewCanvasRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
                />
                {/* Subtle rule-of-thirds overlay */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/10" />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <ZoomOut className="h-4 w-4 shrink-0 text-[#9BA1AD]" />
              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="Zoom level"
                className="h-1.5 flex-1 accent-[#F0A93B] cursor-pointer"
              />
              <ZoomIn className="h-4 w-4 shrink-0 text-[#9BA1AD]" />
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                aria-label="Rotate 90 degrees"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-[#F4F5F7] hover:bg-white/10 cursor-pointer"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRawSrc(null);
                  setLoadedImg(null);
                }}
                className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#C4C9D4] hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyCrop}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-5 py-2 text-xs font-bold text-[#0B0C10] hover:brightness-110 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                Apply Crop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
