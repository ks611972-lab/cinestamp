"use client";

import { Plus, Trash2, RefreshCw } from "lucide-react";
import {
  DOOMSDAY_CLASSIFICATIONS,
  DOOMSDAY_DAMAGE_LEVELS,
  DOOMSDAY_INCIDENT_CLASSIFICATIONS,
  DOOMSDAY_MEME_CONDITIONS,
  DOOMSDAY_REALITY_STATUSES,
  DOOMSDAY_SQUAD_ROLES_CINEMATIC,
  DOOMSDAY_SQUAD_ROLES_FUN,
  DOOMSDAY_SURVIVAL_STATUSES,
  DOOMSDAY_TIMELINE_STABILITIES,
  generateDecorativeId,
  INCIDENT_CLASSIFICATIONS,
  INCIDENT_STATUS_OPTIONS,
  INCIDENT_SURVIVAL_OPTIONS,
  SQUAD_ROLE_SUGGESTIONS,
  SURVIVAL_STATUS_OPTIONS,
  SURVIVOR_PERSONALITIES,
} from "@/config/products";
import { ImageUploaderCropper } from "./ImageUploaderCropper";
import { clamp, cn, sanitizeText } from "@/lib/utils";
import type {
  ClassifiedReportData,
  DesignStyle,
  LastSquadStandingData,
  MovieNightWrappedData,
  SurvivorIdData,
} from "@/types";

function getInputClass(isDoom: boolean) {
  return cn(
    "w-full border bg-[#0A0C11] px-3.5 py-2.5 text-sm text-[#F4F5F7] placeholder:text-[#5F6676] focus:outline-none transition",
    isDoom
      ? "rounded-lg border-white/14 focus:border-[#176B46] focus:ring-1 focus:ring-[#176B46]"
      : "rounded-xl border-white/12 focus:border-[#F0A93B] focus:ring-1 focus:ring-[#F0A93B]"
  );
}

function FieldLabel({
  htmlFor,
  label,
  count,
  max,
  optional,
  isDoom,
}: {
  htmlFor?: string;
  label: string;
  count?: number;
  max?: number;
  optional?: boolean;
  isDoom?: boolean;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className={cn(
          "text-xs font-semibold uppercase tracking-wider text-[#B6BCC8]",
          isDoom && "font-mono text-[11px] text-[#B8BDC6]"
        )}
      >
        {label}{" "}
        {optional && (
          <span className="font-normal lowercase text-[#6E7585]">(optional)</span>
        )}
      </label>
      {count !== undefined && max !== undefined && (
        <span
          className={`font-mono text-[10px] ${
            count >= max ? "text-[#176B46]" : "text-[#6E7585]"
          }`}
        >
          {count}/{max}
        </span>
      )}
    </div>
  );
}

export function SurvivorIdForm({
  data,
  onChange,
  isDoom = false,
  style = "cinematic",
}: {
  data: SurvivorIdData;
  onChange: (patch: Partial<SurvivorIdData>) => void;
  isDoom?: boolean;
  style?: DesignStyle;
}) {
  const inputClass = getInputClass(isDoom);
  const statusOptions = isDoom ? DOOMSDAY_SURVIVAL_STATUSES : SURVIVAL_STATUS_OPTIONS;
  const sampleUrl = isDoom
    ? "/assets/doomsday/sample-portrait.jpg"
    : "/assets/sample-portrait.png";

  return (
    <div className="space-y-5">
      <ImageUploaderCropper
        value={data.photoDataUrl}
        onChange={(url) => onChange({ photoDataUrl: url })}
        aspect={1}
        label={isDoom ? "Survivor Photograph (Optional)" : "Photo (Optional)"}
        hint="Square portrait works best (JPG, PNG, WebP · max 8 MB)"
        samplePhotoUrl={sampleUrl}
        accent={isDoom ? "emerald" : "gold"}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="sid-name"
            label={isDoom ? "Subject Name" : "Full Name"}
            count={data.fullName.length}
            max={36}
            isDoom={isDoom}
          />
          <input
            id="sid-name"
            type="text"
            value={data.fullName}
            maxLength={36}
            placeholder="e.g. Aanya Sharma"
            onChange={(e) => onChange({ fullName: sanitizeText(e.target.value, 36) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel
            htmlFor="sid-city"
            label={isDoom ? "Location / City" : "City"}
            count={data.city.length}
            max={32}
            isDoom={isDoom}
          />
          <input
            id="sid-city"
            type="text"
            value={data.city}
            maxLength={32}
            placeholder={isDoom ? "e.g. MUMBAI · SECTOR 04" : "e.g. Mumbai"}
            onChange={(e) => onChange({ city: sanitizeText(e.target.value, 32) })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="sid-event"
            label="Event / Night"
            count={data.eventName.length}
            max={40}
            isDoom={isDoom}
          />
          <input
            id="sid-event"
            type="text"
            value={data.eventName}
            maxLength={40}
            placeholder={isDoom ? "MULTIVERSE COLLAPSE" : "Midnight Premiere Night"}
            onChange={(e) => onChange({ eventName: sanitizeText(e.target.value, 40) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel htmlFor="sid-date" label="Event Date" isDoom={isDoom} />
          <input
            id="sid-date"
            type="date"
            value={data.eventDate}
            onChange={(e) => onChange({ eventDate: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <FieldLabel
          htmlFor="sid-venue"
          label={isDoom ? "Cinema / Containment Site" : "Cinema or Venue"}
          count={data.venue.length}
          max={50}
          optional
          isDoom={isDoom}
        />
        <input
          id="sid-venue"
          type="text"
          value={data.venue}
          maxLength={50}
          placeholder="e.g. IMAX DOME · PAVILION"
          onChange={(e) => onChange({ venue: sanitizeText(e.target.value, 50) })}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {isDoom && (
          <div>
            <FieldLabel
              htmlFor="sid-class"
              label="Classification Level"
              isDoom={isDoom}
            />
            <select
              id="sid-class"
              value={data.classification || "MULTIVERSE SURVIVOR"}
              onChange={(e) => onChange({ classification: e.target.value })}
              className={inputClass}
            >
              {DOOMSDAY_CLASSIFICATIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <FieldLabel
            htmlFor="sid-status"
            label="Survival Status"
            isDoom={isDoom}
          />
          <select
            id="sid-status"
            value={data.survivalStatus}
            onChange={(e) => onChange({ survivalStatus: e.target.value })}
            className={inputClass}
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {isDoom ? (
          <div>
            <FieldLabel
              htmlFor="sid-reality"
              label="Reality Status"
              isDoom={isDoom}
            />
            <select
              id="sid-reality"
              value={data.realityStatus || "UNSTABLE"}
              onChange={(e) => onChange({ realityStatus: e.target.value })}
              className={inputClass}
            >
              {DOOMSDAY_REALITY_STATUSES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <FieldLabel
            htmlFor="sid-personality"
            label="Personality / Archetype"
            optional
            isDoom={isDoom}
          />
          <select
            id="sid-personality"
            value={data.personality}
            onChange={(e) => onChange({ personality: e.target.value })}
            className={inputClass}
          >
            <option value="">None</option>
            {SURVIVOR_PERSONALITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isDoom && style === "fun" && (
        <div className="grid gap-4 rounded-xl border border-[#D8BE82]/35 bg-[#D8BE82]/[0.06] p-4 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex justify-between text-xs font-mono">
              <span className="text-[#D8BE82]">PANIC LEVEL</span>
              <span className="font-bold text-white">
                {clamp(data.panicLevel ?? 100, 0, 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={data.panicLevel ?? 100}
              onChange={(e) =>
                onChange({ panicLevel: clamp(Number(e.target.value), 0, 100) })
              }
              className="w-full accent-[#D8BE82] cursor-pointer"
            />
          </div>
          <div>
            <FieldLabel
              htmlFor="sid-cond"
              label="Current Condition"
              isDoom={isDoom}
            />
            <select
              id="sid-cond"
              value={data.condition || "NEEDS THERAPY"}
              onChange={(e) => onChange({ condition: e.target.value })}
              className={inputClass}
            >
              {DOOMSDAY_MEME_CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div>
        <FieldLabel
          htmlFor="sid-tagline"
          label={isDoom ? "Debrief Quote / Tagline" : "Unique Tagline"}
          count={data.tagline.length}
          max={90}
          optional
          isDoom={isDoom}
        />
        <textarea
          id="sid-tagline"
          rows={2}
          value={data.tagline}
          maxLength={90}
          placeholder="e.g. When the sky fractured at midnight, we stayed through every credit."
          onChange={(e) => onChange({ tagline: sanitizeText(e.target.value, 90) })}
          className={inputClass}
        />
      </div>

      <div>
        <FieldLabel
          htmlFor="sid-num"
          label={isDoom ? "Survivor ID (Decorative)" : "Decorative Serial ID"}
          isDoom={isDoom}
        />
        <div className="flex gap-2">
          <input
            id="sid-num"
            type="text"
            value={data.idNumber}
            maxLength={18}
            onChange={(e) =>
              onChange({ idNumber: sanitizeText(e.target.value.toUpperCase(), 18) })
            }
            className={`${inputClass} font-mono uppercase`}
          />
          <button
            type="button"
            onClick={() =>
              onChange({ idNumber: generateDecorativeId(isDoom ? "DA" : "CS") })
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/14 bg-white/5 px-3.5 text-xs font-semibold text-[#F4F5F7] hover:bg-white/10 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isDoom ? "text-[#176B46]" : "text-[#F0A93B]"}`}
            />
            Shuffle
          </button>
        </div>
      </div>
    </div>
  );
}

export function MovieNightWrappedForm({
  data,
  onChange,
  isDoom = false,
}: {
  data: MovieNightWrappedData;
  onChange: (patch: Partial<MovieNightWrappedData>) => void;
  isDoom?: boolean;
}) {
  const inputClass = getInputClass(isDoom);
  const brainRemaining = clamp(100 - data.brainCellsLost, 0, 100);
  const sampleUrl = isDoom
    ? "/assets/doomsday/sample-portrait.jpg"
    : "/assets/sample-portrait.png";

  return (
    <div className="space-y-5">
      <ImageUploaderCropper
        value={data.photoDataUrl}
        onChange={(url) => onChange({ photoDataUrl: url })}
        aspect={1}
        hint="Optional avatar/selfie (used in Event Analysis & Damage Triage)"
        samplePhotoUrl={sampleUrl}
        accent={isDoom ? "emerald" : "gold"}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="wr-name"
            label={isDoom ? "Subject Name" : "Your Name"}
            count={data.customerName.length}
            max={28}
            isDoom={isDoom}
          />
          <input
            id="wr-name"
            type="text"
            value={data.customerName}
            maxLength={28}
            placeholder="e.g. Rohan Verma"
            onChange={(e) => onChange({ customerName: sanitizeText(e.target.value, 28) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel
            htmlFor="wr-event"
            label={isDoom ? "Event Name" : "Movie / Event Name"}
            count={data.eventName.length}
            max={42}
            isDoom={isDoom}
          />
          <input
            id="wr-event"
            type="text"
            value={data.eventName}
            maxLength={42}
            placeholder={isDoom ? "MULTIVERSE COLLAPSE" : "Opening Night Screening"}
            onChange={(e) => onChange({ eventName: sanitizeText(e.target.value, 42) })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="wr-venue"
            label="Cinema / Venue"
            count={data.venue.length}
            max={46}
            optional
            isDoom={isDoom}
          />
          <input
            id="wr-venue"
            type="text"
            value={data.venue}
            maxLength={46}
            placeholder="e.g. ORION PLAZA · BENGALURU"
            onChange={(e) => onChange({ venue: sanitizeText(e.target.value, 46) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel htmlFor="wr-date" label="Date" isDoom={isDoom} />
          <input
            id="wr-date"
            type="date"
            value={data.eventDate}
            onChange={(e) => onChange({ eventDate: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div
        className={cn(
          "border p-4 space-y-4",
          isDoom
            ? "rounded-xl border-[#176B46]/30 bg-[#176B46]/[0.05]"
            : "rounded-2xl border-white/10 bg-white/[0.025]"
        )}
      >
        <div className="flex items-center justify-between">
          <span
            className={`text-xs font-mono uppercase tracking-wider ${
              isDoom ? "text-[#B59A62]" : "text-[#F0A93B]"
            }`}
          >
            {isDoom ? "Telemetry Readings (Custom)" : "Your Fun Stats (Self-Selected)"}
          </span>
          <span className="text-[10px] text-[#7E8594]">Entertainment only</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-[#C4C9D4]">Entertainment</span>
              <span
                className={`font-mono font-bold ${
                  isDoom ? "text-[#B59A62]" : "text-[#F0A93B]"
                }`}
              >
                {data.entertainmentRating}/10
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={data.entertainmentRating}
              onChange={(e) =>
                onChange({ entertainmentRating: clamp(Number(e.target.value), 1, 10) })
              }
              className={`w-full cursor-pointer ${
                isDoom ? "accent-[#B59A62]" : "accent-[#F0A93B]"
              }`}
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-[#C4C9D4]">Emotional Damage</span>
              <span className="font-mono font-bold text-[#176B46]">
                {data.emotionalDamage}/100
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={data.emotionalDamage}
              onChange={(e) =>
                onChange({ emotionalDamage: clamp(Number(e.target.value), 0, 100) })
              }
              className="w-full accent-[#176B46] cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-[#C4C9D4]">
                {isDoom ? "Brain Cells Remaining" : "Brain Cells Lost"}
              </span>
              <span className="font-mono font-bold text-[#D8BE82]">
                {isDoom ? `${brainRemaining}%` : `${data.brainCellsLost}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={isDoom ? brainRemaining : data.brainCellsLost}
              onChange={(e) => {
                const v = clamp(Number(e.target.value), 0, 100);
                onChange({ brainCellsLost: isDoom ? 100 - v : v });
              }}
              className="w-full accent-[#D8BE82] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="wr-friends" className="mb-1 block text-xs text-[#C4C9D4]">
                Friends
              </label>
              <input
                id="wr-friends"
                type="number"
                min={1}
                max={50}
                value={data.friendsAttending}
                onChange={(e) =>
                  onChange({
                    friendsAttending: clamp(Number(e.target.value) || 1, 1, 50),
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="wr-regrets" className="mb-1 block text-xs text-[#C4C9D4]">
                Regrets
              </label>
              <input
                id="wr-regrets"
                type="number"
                min={0}
                max={10}
                value={data.regrets}
                onChange={(e) =>
                  onChange({ regrets: clamp(Number(e.target.value) || 0, 0, 10) })
                }
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {isDoom && (
          <div>
            <FieldLabel
              htmlFor="wr-stability"
              label="Timeline Stability"
              isDoom={isDoom}
            />
            <select
              id="wr-stability"
              value={data.timelineStability || "FAILED"}
              onChange={(e) => onChange({ timelineStability: e.target.value })}
              className={inputClass}
            >
              {DOOMSDAY_TIMELINE_STABILITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <FieldLabel
          htmlFor="wr-moment"
          label={isDoom ? "Peak Anomaly / Favourite Moment" : "Favourite Moment"}
          count={data.favouriteMoment.length}
          max={90}
          optional
          isDoom={isDoom}
        />
        <textarea
          id="wr-moment"
          rows={2}
          value={data.favouriteMoment}
          maxLength={90}
          placeholder="e.g. The entire hall went dead silent when the final portal tore open."
          onChange={(e) => onChange({ favouriteMoment: sanitizeText(e.target.value, 90) })}
          className={inputClass}
        />
      </div>

      <div>
        <FieldLabel
          htmlFor="wr-verdict"
          label="Final Verdict"
          count={data.personalVerdict.length}
          max={85}
          optional
          isDoom={isDoom}
        />
        <input
          id="wr-verdict"
          type="text"
          value={data.personalVerdict}
          maxLength={85}
          placeholder="e.g. WORTH EVERY SECOND."
          onChange={(e) => onChange({ personalVerdict: sanitizeText(e.target.value, 85) })}
          className={inputClass}
        />
      </div>
    </div>
  );
}

export function LastSquadStandingForm({
  data,
  onChange,
  isDoom = false,
  style = "cinematic",
}: {
  data: LastSquadStandingData;
  onChange: (patch: Partial<LastSquadStandingData>) => void;
  isDoom?: boolean;
  style?: DesignStyle;
}) {
  const inputClass = getInputClass(isDoom);
  const roleList = isDoom
    ? style === "fun"
      ? [...DOOMSDAY_SQUAD_ROLES_FUN, ...DOOMSDAY_SQUAD_ROLES_CINEMATIC]
      : [...DOOMSDAY_SQUAD_ROLES_CINEMATIC, ...DOOMSDAY_SQUAD_ROLES_FUN]
    : SQUAD_ROLE_SUGGESTIONS;

  const updateMember = (
    idx: number,
    field: "name" | "role" | "photoDataUrl",
    value: string | null
  ) => {
    const next = data.members.map((m, i) => {
      if (i !== idx) return m;
      if (field === "photoDataUrl") return { ...m, photoDataUrl: value };
      return {
        ...m,
        [field]: sanitizeText(value || "", field === "name" ? 24 : 40),
      };
    });
    onChange({ members: next });
  };

  const addMember = () => {
    if (data.members.length >= 5) return;
    onChange({
      members: [
        ...data.members,
        {
          name: "",
          role: roleList[data.members.length % roleList.length],
          photoDataUrl: null,
        },
      ],
    });
  };

  const removeMember = (idx: number) => {
    if (data.members.length <= 1) return;
    onChange({ members: data.members.filter((_, i) => i !== idx) });
  };

  const sampleSquadUrl = isDoom
    ? "/assets/doomsday/sample-squad.jpg"
    : "/assets/sample-squad.png";

  return (
    <div className="space-y-5">
      <ImageUploaderCropper
        value={data.photoDataUrl}
        onChange={(url) => onChange({ photoDataUrl: url })}
        aspect={4 / 3}
        label="Group Photograph (Optional)"
        hint="Wide 4:3 group photo. You can also upload individual portraits per member below."
        samplePhotoUrl={sampleSquadUrl}
        accent={isDoom ? "emerald" : "gold"}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="sq-group"
            label={isDoom ? "Unit / Squad Name" : "Group / Squad Name"}
            count={data.groupName.length}
            max={32}
            isDoom={isDoom}
          />
          <input
            id="sq-group"
            type="text"
            value={data.groupName}
            maxLength={32}
            placeholder={isDoom ? "SECTOR 7 REMNANTS" : "Row G Legends"}
            onChange={(e) => onChange({ groupName: sanitizeText(e.target.value, 32) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel
            htmlFor="sq-event"
            label="Event / Operation"
            count={data.eventName.length}
            max={38}
            isDoom={isDoom}
          />
          <input
            id="sq-event"
            type="text"
            value={data.eventName}
            maxLength={38}
            placeholder={isDoom ? "MIDNIGHT CONVERGENCE" : "First Day First Show"}
            onChange={(e) => onChange({ eventName: sanitizeText(e.target.value, 38) })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="sq-city"
            label={isDoom ? "Sector / City" : "City"}
            count={data.city.length}
            max={28}
            isDoom={isDoom}
          />
          <input
            id="sq-city"
            type="text"
            value={data.city}
            maxLength={28}
            placeholder="e.g. Hyderabad"
            onChange={(e) => onChange({ city: sanitizeText(e.target.value, 28) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel htmlFor="sq-date" label="Event Date" isDoom={isDoom} />
          <input
            id="sq-date"
            type="date"
            value={data.eventDate}
            onChange={(e) => onChange({ eventDate: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* Squad Members (up to 5) with individual photo uploaders */}
      <div
        className={cn(
          "border p-4 space-y-3",
          isDoom
            ? "rounded-xl border-[#176B46]/30 bg-[#176B46]/[0.05]"
            : "rounded-2xl border-white/10 bg-white/[0.025]"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <span
              className={`block text-xs font-mono uppercase tracking-wider ${
                isDoom ? "text-[#B59A62]" : "text-[#F0A93B]"
              }`}
            >
              Squad Members ({data.members.length}/5)
            </span>
            {isDoom && (
              <span className="text-[11px] text-[#8E95A3]">
                Tap the square icon beside any member to add an individual portrait.
              </span>
            )}
          </div>
          {data.members.length < 5 && (
            <button
              type="button"
              onClick={addMember}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer",
                isDoom
                  ? "bg-[#176B46]/20 text-[#A2B98A] border border-[#176B46]/45 hover:bg-[#176B46]/30"
                  : "bg-[#F0A93B]/15 text-[#FCD385] hover:bg-[#F0A93B]/25"
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Person
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {data.members.map((member, idx) => (
            <div key={idx} className="flex items-center gap-2">
              {isDoom && (
                <ImageUploaderCropper
                  compact
                  aspect={1}
                  accent="emerald"
                  label={`Member ${idx + 1} photo`}
                  value={member.photoDataUrl ?? null}
                  onChange={(url) => updateMember(idx, "photoDataUrl", url)}
                />
              )}
              <input
                type="text"
                value={member.name}
                maxLength={24}
                placeholder={`Name #${idx + 1}`}
                aria-label={`Member ${idx + 1} name`}
                onChange={(e) => updateMember(idx, "name", e.target.value)}
                className={`${inputClass} w-[38%]`}
              />
              <input
                type="text"
                value={member.role}
                maxLength={40}
                placeholder="Role label (editable)"
                aria-label={`Member ${idx + 1} role`}
                list="squad-role-list"
                onChange={(e) => updateMember(idx, "role", e.target.value)}
                className={`${inputClass} flex-1`}
              />
              <button
                type="button"
                onClick={() => removeMember(idx)}
                disabled={data.members.length <= 1}
                aria-label={`Remove member ${idx + 1}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 text-[#9BA1AD] hover:border-red-400/40 hover:text-red-300 disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <datalist id="squad-role-list">
          {roleList.map((r) => (
            <option key={r} value={r} />
          ))}
        </datalist>

        {isDoom && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="text-[10px] font-mono uppercase text-[#7E8594] self-center mr-1">
              Quick roles:
            </span>
            {DOOMSDAY_SQUAD_ROLES_FUN.slice(0, 5).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  const next = data.members.map((m, i) => ({
                    ...m,
                    role:
                      i === 0
                        ? "THE PLANNER"
                        : i === 1
                          ? "THE PANIC BUTTON"
                          : i === 2
                            ? "THE LAST BRAIN CELL"
                            : i === 3
                              ? "THE SACRIFICE"
                              : "THE ONE WHO KNOWS NOTHING",
                  }));
                  onChange({ members: next });
                }}
                className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] font-mono text-[#B8BDC6] hover:border-[#D8BE82]/50 hover:text-[#D8BE82] cursor-pointer"
                title="Apply classic apocalypse meme roles to your squad"
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <FieldLabel
          htmlFor="sq-tagline"
          label={isDoom ? "Supporting Line / Tagline" : "Group Tagline"}
          count={data.tagline.length}
          max={90}
          optional
          isDoom={isDoom}
        />
        <textarea
          id="sq-tagline"
          rows={2}
          value={data.tagline}
          maxLength={90}
          placeholder="NO PLAN. NO MERCY. NO SECOND CHANCES."
          onChange={(e) => onChange({ tagline: sanitizeText(e.target.value, 90) })}
          className={inputClass}
        />
      </div>
    </div>
  );
}

export function ClassifiedReportForm({
  data,
  onChange,
  isDoom = false,
}: {
  data: ClassifiedReportData;
  onChange: (patch: Partial<ClassifiedReportData>) => void;
  isDoom?: boolean;
}) {
  const inputClass = getInputClass(isDoom);
  const sampleUrl = isDoom
    ? "/assets/doomsday/sample-portrait.jpg"
    : "/assets/sample-portrait.png";
  const classOptions = isDoom
    ? DOOMSDAY_INCIDENT_CLASSIFICATIONS
    : INCIDENT_CLASSIFICATIONS;

  return (
    <div className="space-y-5">
      <ImageUploaderCropper
        value={data.photoDataUrl}
        onChange={(url) => onChange({ photoDataUrl: url })}
        aspect={1}
        hint="Optional square subject portrait"
        samplePhotoUrl={sampleUrl}
        accent={isDoom ? "emerald" : "gold"}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="cr-subject"
            label="Subject Name"
            count={data.subjectName.length}
            max={34}
            isDoom={isDoom}
          />
          <input
            id="cr-subject"
            type="text"
            value={data.subjectName}
            maxLength={34}
            placeholder="e.g. Vikram Nair"
            onChange={(e) => onChange({ subjectName: sanitizeText(e.target.value, 34) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel
            htmlFor="cr-event"
            label="Incident / Event"
            count={data.eventName.length}
            max={42}
            isDoom={isDoom}
          />
          <input
            id="cr-event"
            type="text"
            value={data.eventName}
            maxLength={42}
            placeholder={isDoom ? "REALITY COLLAPSE" : "Late-Night Premiere"}
            onChange={(e) => onChange({ eventName: sanitizeText(e.target.value, 42) })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="cr-city"
            label="Location / City"
            count={data.city.length}
            max={28}
            isDoom={isDoom}
          />
          <input
            id="cr-city"
            type="text"
            value={data.city}
            maxLength={28}
            placeholder="e.g. NEW DELHI"
            onChange={(e) => onChange({ city: sanitizeText(e.target.value, 28) })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel htmlFor="cr-date" label="Incident Date" isDoom={isDoom} />
          <input
            id="cr-date"
            type="date"
            value={data.eventDate}
            onChange={(e) => onChange({ eventDate: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <div className="mb-1 flex justify-between text-xs">
          <label
            htmlFor="cr-dmg"
            className="font-semibold uppercase tracking-wider text-[#B6BCC8] font-mono"
          >
            Emotional Damage % (Fictional)
          </label>
          <span className="font-mono font-bold text-[#176B46]">
            {data.damagePercent}%
          </span>
        </div>
        <input
          id="cr-dmg"
          type="range"
          min={0}
          max={100}
          value={data.damagePercent}
          onChange={(e) =>
            onChange({ damagePercent: clamp(Number(e.target.value), 0, 100) })
          }
          className="w-full accent-[#176B46] cursor-pointer"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel
            htmlFor="cr-class"
            label="Incident Classification"
            isDoom={isDoom}
          />
          <select
            id="cr-class"
            value={data.classification}
            onChange={(e) => onChange({ classification: e.target.value })}
            className={inputClass}
          >
            {classOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {isDoom && (
          <div>
            <FieldLabel htmlFor="cr-dmg-lvl" label="Damage Level" isDoom={isDoom} />
            <select
              id="cr-dmg-lvl"
              value={data.damageLevel || "CRITICAL"}
              onChange={(e) => onChange({ damageLevel: e.target.value })}
              className={inputClass}
            >
              {DOOMSDAY_DAMAGE_LEVELS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        )}

        {isDoom && (
          <div>
            <FieldLabel
              htmlFor="cr-timeline"
              label="Timeline Status"
              isDoom={isDoom}
            />
            <select
              id="cr-timeline"
              value={data.timelineStatus || "CORRUPTED"}
              onChange={(e) => onChange({ timelineStatus: e.target.value })}
              className={inputClass}
            >
              {DOOMSDAY_TIMELINE_STABILITIES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <FieldLabel htmlFor="cr-status" label="Current Status" isDoom={isDoom} />
          <select
            id="cr-status"
            value={data.currentStatus}
            onChange={(e) => onChange({ currentStatus: e.target.value })}
            className={inputClass}
          >
            {INCIDENT_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FieldLabel
            htmlFor="cr-surv"
            label={isDoom ? "Survivability" : "Survival Status"}
            isDoom={isDoom}
          />
          <select
            id="cr-surv"
            value={data.survivalStatus}
            onChange={(e) => onChange({ survivalStatus: e.target.value })}
            className={inputClass}
          >
            {isDoom && <option value="UNKNOWN">UNKNOWN</option>}
            {INCIDENT_SURVIVAL_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <FieldLabel
          htmlFor="cr-comment"
          label={isDoom ? "Final Remarks" : "Personal Comment"}
          count={data.personalComment.length}
          max={96}
          optional
          isDoom={isDoom}
        />
        <textarea
          id="cr-comment"
          rows={2}
          value={data.personalComment}
          maxLength={96}
          placeholder="e.g. NO FURTHER QUESTIONS."
          onChange={(e) => onChange({ personalComment: sanitizeText(e.target.value, 96) })}
          className={inputClass}
        />
      </div>

      <div>
        <FieldLabel
          htmlFor="cr-code"
          label="File Reference (Decorative)"
          isDoom={isDoom}
        />
        <div className="flex gap-2">
          <input
            id="cr-code"
            type="text"
            value={data.caseCode}
            maxLength={16}
            onChange={(e) =>
              onChange({ caseCode: sanitizeText(e.target.value.toUpperCase(), 16) })
            }
            className={`${inputClass} font-mono uppercase`}
          />
          <button
            type="button"
            onClick={() =>
              onChange({
                caseCode: generateDecorativeId(isDoom ? "ARC" : "FILE").slice(0, 14),
              })
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/14 bg-white/5 px-3.5 text-xs font-semibold text-[#F4F5F7] hover:bg-white/10 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isDoom ? "text-[#176B46]" : "text-[#F0A93B]"}`}
            />
            Shuffle
          </button>
        </div>
      </div>
    </div>
  );
}
