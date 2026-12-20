"use client";
import { Loaded, PageHead, Stats } from "@/components/dashboard/kit";
import { Charts, Recent } from "@/components/dashboard/overview";
import { useApi } from "@/lib/api";
import type { Stats as Data } from "@/lib/types";
import { taka } from "@/lib/utils";

export default function AdminOverview() {
  const state = useApi<Data>("/admin/overview");
  return (
    <>
      <PageHead title="Platform overview" />
      <Loaded state={state}>{(d) => (
        <>
          <Stats items={[["Registered customers", d.customers ?? 0], ["Catering managers", d.managers ?? 0], ["Catering packages", d.packages ?? 0], ["Total bookings", d.totalBookings], ["Completed events", d.completed], ["Revenue received", taka(d.revenue)], ["Awaiting payment", `${d.awaitingCount} (${taka(d.awaitingAmount)})`], ["Open issues", d.openIssues ?? 0]]} />
          <Charts data={d} />
          <Recent rows={d.recent} role="admin" />
        </>
      )}</Loaded>
    </>
  );
}
