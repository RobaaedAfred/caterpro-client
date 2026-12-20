import { Check } from "lucide-react";
import type { Booking } from "@/lib/types";
import { cn, formatDate, label } from "@/lib/utils";

const STAGES = ["pending", "confirmed", "preparation", "in_progress", "completed"];

export function Progress({ booking }: { booking: Booking }) {
  if (booking.status === "cancelled" || booking.status === "rejected") {
    const last = booking.history.at(-1);
    return <p className="font-semibold text-deg">This booking was {booking.status}. {last?.note}</p>;
  }
  const current = STAGES.indexOf(booking.status);
  return (
    <ol className="grid gap-3 sm:grid-cols-5">
      {STAGES.map((stage, i) => {
        const at = booking.history.find((h) => h.status === stage)?.at;
        return (
          <li key={stage} aria-current={i === current ? "step" : undefined} className={cn("flex gap-2 border-l-4 pl-2 sm:block sm:border-t-4 sm:border-l-0 sm:pt-2 sm:pl-0", i <= current ? "border-leaf" : "border-line text-muted")}>
            <p className="flex items-center gap-1 text-sm font-semibold">{i <= current && <Check className="size-4 text-leaf" />}{stage === "pending" ? "Requested" : label(stage)}</p>
            <p className="text-xs text-muted">{formatDate(at)}</p>
          </li>
        );
      })}
    </ol>
  );
}
