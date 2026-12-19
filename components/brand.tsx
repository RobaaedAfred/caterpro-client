import Link from "next/link";
import { cn } from "@/lib/utils";

/** A three tier tiffin carrier. */
export const Mark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden fill="currentColor">
    <path d="M11 7a5 5 0 0 1 10 0h-2.500a2.5 2.500 0 0 0-5 0z" />
    <rect x="7" y="8" width="18" height="6.500" rx="2" />
    <rect x="7" y="16" width="18" height="6.500" rx="2" fill="var(--color-marigold)" />
    <rect x="7" y="24" width="18" height="6.500" rx="2" />
  </svg>
);

export const Brand = ({ className }: { className?: string }) => (
  <Link href="/" className={cn("flex items-center gap-2 font-display text-xl font-extrabold text-leaf", className)}>
    <Mark className="size-8" /> CaterPro
  </Link>
);
