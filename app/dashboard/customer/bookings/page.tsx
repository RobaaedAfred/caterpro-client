"use client";
import { useState } from "react";
import { BookingTable } from "@/components/dashboard/booking-table";
import { DataTable, Loaded, PageHead, Panel } from "@/components/dashboard/kit";
import { Badge } from "@/components/states";
import { Select } from "@/components/ui/form";
import { useApi } from "@/lib/api";
import type { Booking, Payment } from "@/lib/types";
import { BOOKING_STATUSES, formatDate, label, taka } from "@/lib/utils";

export default function MyBookings() {
  const bookings = useApi<Booking[]>("/customer/bookings");
  const payments = useApi<Payment[]>("/customer/payments");
  const [status, setStatus] = useState("");
  return (
    <>
      <PageHead title="My bookings">
        <Select className="w-48" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </Select>
      </PageHead>
      <Loaded state={bookings}>{(rows) => <BookingTable role="customer" rows={rows.filter((b) => !status || b.status === status)} />}</Loaded>
      <div className="mt-6">
        <Panel title="Payment history">
          <Loaded state={payments}>{(rows) => (
            <DataTable<Payment> rows={rows} empty="No payments yet" columns={[
              { header: "Transaction", cell: (p) => <span className="break-all">{p.transactionId}</span> },
              { header: "Package", cell: (p) => p.packageName },
              { header: "Amount", cell: (p) => taka(p.amount) },
              { header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt) },
              { header: "Status", cell: (p) => <Badge value={p.status} /> },
            ]} />
          )}</Loaded>
        </Panel>
      </div>
    </>
  );
}
