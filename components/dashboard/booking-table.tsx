"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Booking, Role } from "@/lib/types";
import { formatDate, taka } from "@/lib/utils";
import { Badge, PaymentBadge } from "../states";
import { Button } from "../ui/button";
import { DataTable } from "./kit";

export function BookingTable({ rows, role, actions, empty = "No bookings match" }: { rows: Booking[]; role: Role; actions?: (b: Booking) => ReactNode; empty?: string }) {
  return (
    <DataTable<Booking> rows={rows} empty={empty} columns={[
      ...(role === "customer" ? [] : [{ header: "Customer", cell: (b: Booking) => b.customerName }]),
      { header: "Package", cell: (b) => b.snapshot.name },
      { header: "Event", cell: (b) => <>{b.eventType}, {formatDate(b.eventDate)}</> },
      ...(role === "customer" ? [] : [{ header: "Location", cell: (b: Booking) => <span className="line-clamp-2 max-w-48">{b.location}</span> }]),
      { header: "Guests", cell: (b) => b.guests },
      { header: "Total", cell: (b) => taka(b.totalAmount) },
      { header: "Payment", cell: (b) => <PaymentBadge {...b} /> },
      { header: "Status", cell: (b) => <Badge value={b.status} /> },
      { header: "Actions", cell: (b) => (
        <span className="flex flex-wrap justify-end gap-2">
          {actions?.(b)}
          <Button asChild size="sm" variant="outline"><Link href={`/dashboard/${role}/bookings/${b._id}`}>View</Link></Button>
        </span>
      ) },
    ]} />
  );
}
