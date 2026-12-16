import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  showWordmark = true,
  size = "md",
}: {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const dim = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const text =
    size === "sm"
      ? "text-base"
      : size === "lg"
        ? "text-xl"
        : "text-lg";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={cn(dim, "shrink-0")}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#0E1016" />
        <rect
          x="2.5"
          y="2.5"
          width="59"
          height="59"
          rx="13.5"
          stroke="#F0A93B"
          strokeWidth="2.5"
          strokeOpacity="0.85"
        />
        <path
          d="M16 20C16 17.79 17.79 16 20 16H44C46.21 16 48 17.79 48 20V26.2C45.3 26.8 43.3 29.1 43.3 32C43.3 34.9 45.3 37.2 48 37.8V44C48 46.21 46.21 48 44 48H20C17.79 48 16 46.21 16 44V37.8C18.7 37.2 20.7 34.9 20.7 32C20.7 29.1 18.7 26.8 16 26.2V20Z"
          fill="#F0A93B"
          fillOpacity="0.14"
          stroke="#F0A93B"
          strokeWidth="2.4"
        />
        <path
          d="M32 23.5L34.4 29.2L40.5 29.8L35.9 33.8L37.3 39.8L32 36.6L26.7 39.8L28.1 33.8L23.5 29.8L29.6 29.2L32 23.5Z"
          fill="#F0A93B"
        />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              text,
              "font-display font-bold tracking-[0.12em] text-[#F4F5F7] uppercase whitespace-nowrap"
            )}
          >
            {BRAND.name}
          </span>
        </span>
      )}
    </span>
  );
}
