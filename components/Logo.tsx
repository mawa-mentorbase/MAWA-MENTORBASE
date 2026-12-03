import { SITE_NAME } from "@/lib/config";

export function Logo({ onDark = false, className = "h-11" }: { onDark?: boolean; className?: string }) {
  return (
    <img
      src={onDark ? "/images/mawa-logo-dark-bg.png" : "/images/mawa-logo.png"}
      alt={SITE_NAME}
      width={1052}
      height={381}
      className={`w-auto ${className}`}
    />
  );
}
