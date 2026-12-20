"use client";
import { useState } from "react";
import { BookingTable } from "@/components/dashboard/booking-table";
import { Loaded, PageHead } from "@/components/dashboard/kit";
import { ManagerActions } from "@/components/dashboard/manager-actions";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import type { Booking } from "@/lib/types";

const TABS = [["Upcoming", ["confirmed", "preparation"]], ["Ongoing", ["in_progress"]], ["Completed", ["completed"]]] as const;

export default function Events() {
  const state = useApi<Booking[]>("/manager/bookings");
  const [tab, setTab] = useState(0);
  return (
    <>
      <PageHead title="Events">
        <div className="flex gap-2" role="group" aria-label="Event stage">
          {TABS.map(([name], i) => <Button key={name} size="sm" aria-pressed={tab === i} variant={tab === i ? "leaf" : "outline"} onClick={() => setTab(i)}>{name}</Button>)}
        </div>
      </PageHead>
      <Loaded state={state}>{(rows) => (
        <BookingTable role="manager" empty={`No ${TABS[tab][0].toLowerCase()} events`} actions={(b) => <ManagerActions booking={b} onDone={state.reload} />}
          rows={rows.filter((b) => (TABS[tab][1] as readonly string[]).includes(b.status)).sort((a, b) => a.eventDate.localeCompare(b.eventDate))} />
      )}</Loaded>
    </>
  );
}
