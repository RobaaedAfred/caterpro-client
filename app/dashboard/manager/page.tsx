"use client";
import { Loaded, PageHead, Stats } from "@/components/dashboard/kit";
import { Charts, Recent } from "@/components/dashboard/overview";
import { useApi } from "@/lib/api";
import type { Stats as Data } from "@/lib/types";
import { taka } from "@/lib/utils";

export default function ManagerOverview() {
  const state = useApi<Data>("/manager/overview");
  return (
    <>
      <PageHead title="Overview" />
      <Loaded state={state}>{(d) => (
        <>
          <Stats items={[["Catering packages", d.totalPackages ?? 0], ["Booking requests", d.totalBookings], ["Confirmed bookings", d.confirmed], ["Completed events", d.completed], ["Total revenue", taka(d.revenue)], ["Completed, awaiting payment", d.awaitingCount]]} />
          <h2 className="mt-6 mb-3 text-lg sm:text-lg">Payment and revenue</h2>
          <Stats items={[["Total revenue received", taka(d.revenue)], ["Successful transactions", d.transactions]]} />
          <Charts data={d} />
          <Recent rows={d.recent} role="manager" />
        </>
      )}</Loaded>
    </>
  );
}
