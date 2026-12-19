"use client";
import Link from "next/link";
import type { Booking, Role } from "@/lib/types";
import { formatDate, taka } from "@/lib/utils";
import { Badge } from "../states";
import { Button } from "../ui/button";
import { DataTable, Panel } from "./kit";

export function Recent({ rows, role }: { rows: Booking[]; role: Role }) {
  return (
    <div className="mt-4">
      <Panel title="Recent bookings">
        <DataTable<Booking> rows={rows} empty="No bookings yet" columns={[
          { header: role === "customer" ? "Package" : "Customer", cell: (b) => (role === "customer" ? b.snapshot.name : b.customerName) },
          { header: "Event date", cell: (b) => formatDate(b.eventDate) },
          { header: "Total", cell: (b) => taka(b.totalAmount) },
          { header: "Status", cell: (b) => <Badge value={b.status} /> },
          { header: "Details", cell: (b) => <Button asChild size="sm" variant="outline"><Link href={`/dashboard/${role}/bookings/${b._id}`}>View</Link></Button> },
        ]} />
      </Panel>
    </div>
  );
}
