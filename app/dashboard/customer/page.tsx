"use client";
import { Loaded, PageHead, Stats } from "@/components/dashboard/kit";
import { Recent } from "@/components/dashboard/overview";
import { useApi } from "@/lib/api";
import type { Stats as Data } from "@/lib/types";
import { taka } from "@/lib/utils";

export default function CustomerOverview() {
  const state = useApi<Data>("/customer/overview");
  return (
    <>
      <PageHead title="Overview" />
      <Loaded state={state}>{(d) => (
        <>
          <Stats items={[["Total bookings", d.totalBookings], ["Pending requests", d.pending], ["Confirmed bookings", d.confirmed], ["Completed events", d.completed], ["Total amount paid", taka(d.revenue)], ["Awaiting your payment", taka(d.awaitingAmount)]]} />
          <Recent rows={d.recent} role="customer" />
        </>
      )}</Loaded>
    </>
  );
}
