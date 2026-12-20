"use client";
import { api, useAction } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { Button } from "../ui/button";
import { Confirm } from "../ui/overlay";

const NEXT: Record<string, [string, string][]> = {
  pending: [["confirmed", "Accept"], ["rejected", "Reject"]],
  confirmed: [["preparation", "Start preparing"]],
  preparation: [["in_progress", "Start service"]],
  in_progress: [["completed", "Mark completed"]],
};

export function ManagerActions({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const { busy, run } = useAction();
  const move = async (status: string) => {
    if (await run(() => api(`/manager/bookings/${booking._id}/status`, { method: "PATCH", body: { status } }), "Booking updated")) onDone();
  };
  return (
    <>
      {(NEXT[booking.status] ?? []).map(([status, text]) =>
        status === "rejected" || status === "completed" ? (
          <Confirm key={status} title={`${text}?`} action={text} onConfirm={() => move(status)}
            description={status === "completed" ? "This opens payment for the customer and cannot be undone." : "The customer is told the request was rejected. This cannot be undone."}
            trigger={<Button size="sm" variant={status === "rejected" ? "outline" : "leaf"} disabled={busy}>{text}</Button>} />
        ) : <Button key={status} size="sm" variant="leaf" loading={busy} onClick={() => move(status)}>{text}</Button>,
      )}
    </>
  );
}
