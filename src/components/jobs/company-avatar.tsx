import { cn, extractInitials } from "@/lib/utils";

interface CompanyAvatarProps {
  name: string;
  logo?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-base",
};

export function CompanyAvatar({ name, logo, size = "md", className }: CompanyAvatarProps) {
  if (logo) {
    return (
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
          SIZE_CLASSES[size],
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo}
          alt={`${name} logo`}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700",
        SIZE_CLASSES[size],
        className
      )}
    >
      {extractInitials(name || "CO")}
    </div>
  );
}
