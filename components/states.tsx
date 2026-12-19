import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "./ui/button";
import { cn, label } from "@/lib/utils";

export const Spinner = ({ text = "Loading" }: { text?: string }) => (
  <div role="status" className="flex min-h-48 items-center justify-center gap-2 text-muted">
    <LoaderCircle className="size-5 animate-spin" aria-hidden /> {text}
  </div>
);

export const CardsSkeleton = ({ count = 3 }: { count?: number }) => (
  <div role="status" aria-label="Loading" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }, (_, i) => <div key={i} className="h-96 animate-pulse rounded-box bg-line/70" />)}
  </div>
);

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-box border border-dashed border-leaf/30 bg-white p-8 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function ErrorState({ message, retry, home = true }: { message: string; retry?: () => void; home?: boolean }) {
  return (
    <div role="alert" className="rounded-box border border-deg/30 bg-white p-8 text-center">
      <p className="font-semibold text-deg">{message}</p>
      <div className="mt-4 flex justify-center gap-2">
        {retry && <Button variant="leaf" onClick={retry}>Try again</Button>}
        {home && <Button variant="outline" asChild><Link href="/">Go to homepage</Link></Button>}
      </div>
    </div>
  );
}

const tones: Record<string, string> = {
  paid: "bg-leaf text-white", completed: "bg-leaf/15 text-leaf", confirmed: "bg-leaf/15 text-leaf", resolved: "bg-leaf/15 text-leaf",
  pending: "bg-marigold/20 text-[#6b4700]", preparation: "bg-marigold/20 text-[#6b4700]", in_progress: "bg-marigold/20 text-[#6b4700]", open: "bg-marigold/20 text-[#6b4700]",
  rejected: "bg-deg/10 text-deg", cancelled: "bg-deg/10 text-deg", failed: "bg-deg/10 text-deg", refunded: "bg-line text-ink", awaiting: "bg-deg text-white",
};

export const Badge = ({ value, text }: { value: string; text?: string }) => (
  <span className={cn("inline-block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap", tones[value] ?? "bg-line")}>{text ?? label(value)}</span>
);

export const PaymentBadge = ({ status, paymentStatus }: { status: string; paymentStatus: string }) => {
  if (status === "completed" && (paymentStatus === "pending" || paymentStatus === "failed")) return <Badge value="awaiting" text="Awaiting payment" />;
  if (status === "cancelled" || status === "rejected") return <span className="text-muted">Not due</span>;
  return <Badge value={paymentStatus} text={paymentStatus === "pending" ? "Not due yet" : undefined} />;
};
