"use client";
import { useState } from "react";
import { BookingTable } from "@/components/dashboard/booking-table";
import { Loaded, PageHead } from "@/components/dashboard/kit";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { useApi } from "@/lib/api";
import type { Booking, UserRow } from "@/lib/types";
import { BOOKING_STATUSES, label } from "@/lib/utils";

const empty = { search: "", managerId: "", eventDate: "", status: "", paymentStatus: "" };

export default function AllBookings() {
  const [filters, setFilters] = useState(empty);
  const managers = useApi<UserRow[]>("/admin/users?role=manager");
  const state = useApi<Booking[]>(`/admin/bookings?${new URLSearchParams(Object.entries(filters).filter(([, v]) => v))}`);
  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  return (
    <>
      <PageHead title="All bookings" />
      <div className="mb-4 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
        <Input placeholder="Customer name" aria-label="Customer name" value={filters.search} onChange={set("search")} />
        <Select aria-label="Caterer" value={filters.managerId} onChange={set("managerId")}><option value="">All caterers</option>{managers.data?.map((m) => <option key={m._id} value={m._id}>{m.businessName || m.name}</option>)}</Select>
        <Input type="date" aria-label="Event date" value={filters.eventDate} onChange={set("eventDate")} />
        <Select aria-label="Booking status" value={filters.status} onChange={set("status")}><option value="">Any status</option>{BOOKING_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</Select>
        <Select aria-label="Payment status" value={filters.paymentStatus} onChange={set("paymentStatus")}><option value="">Any payment</option>{["pending", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{label(s)}</option>)}</Select>
        <Button variant="outline" onClick={() => setFilters(empty)}>Clear filters</Button>
      </div>
      <Loaded state={state}>{(rows) => <BookingTable role="admin" rows={rows} />}</Loaded>
    </>
  );
}
