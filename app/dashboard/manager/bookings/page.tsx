"use client";
import { useState } from "react";
import { BookingTable } from "@/components/dashboard/booking-table";
import { Loaded, PageHead } from "@/components/dashboard/kit";
import { ManagerActions } from "@/components/dashboard/manager-actions";
import { Input, Select } from "@/components/ui/form";
import { useApi } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { BOOKING_STATUSES, label } from "@/lib/utils";

export default function Requests() {
  const state = useApi<Booking[]>("/manager/bookings");
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  return (
    <>
      <PageHead title="Booking requests">
        <div className="flex gap-2">
          <Input placeholder="Customer name" aria-label="Search by customer" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </Select>
        </div>
      </PageHead>
      <Loaded state={state}>{(rows) => (
        <BookingTable role="manager" empty="No requests here" actions={(b) => b.status === "pending" && <ManagerActions booking={b} onDone={state.reload} />}
          rows={rows.filter((b) => (!status || b.status === status) && b.customerName.toLowerCase().includes(search.toLowerCase()))} />
      )}</Loaded>
    </>
  );
}
