"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Mark } from "./brand";

/** Remote images come from any host managers paste, so use <img> with a fallback. */
export function Photo({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src) {
    return <div role="img" aria-label={alt} className={cn("grid place-items-center bg-line text-leaf/50", className)}><Mark className="size-10" /></div>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  // The ref catches images that failed before React attached onError.
  return <img ref={(el) => { if (el?.complete && el.naturalWidth === 0) setFailed(src); }} src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} className={cn("object-cover", className)} />;
}
