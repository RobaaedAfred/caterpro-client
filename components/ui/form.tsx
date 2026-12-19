import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control = "w-full rounded-box border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70 focus:border-leaf";

export const Input = ({ className, ...props }: ComponentProps<"input">) => <input className={cn(control, "h-10", className)} {...props} />;
export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => <textarea className={cn(control, "min-h-24 py-2", className)} {...props} />;
export const Select = ({ className, ...props }: ComponentProps<"select">) => <select className={cn(control, "h-10", className)} {...props} />;

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("grid content-start gap-1.5 text-sm font-semibold", className)}>
      {label}
      {children}
      {hint && <span className="font-normal text-muted">{hint}</span>}
    </label>
  );
}
