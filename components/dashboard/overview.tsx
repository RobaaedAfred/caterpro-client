"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Booking, Role, Stats as Data } from "@/lib/types";
import { formatDate, label, taka } from "@/lib/utils";
import { Badge } from "../states";
import { Button } from "../ui/button";
import { DataTable, Panel } from "./kit";

const Bars = dynamic(() => import("./charts"), { ssr: false, loading: () => <div className="h-72 animate-pulse rounded-box bg-line/70" /> });

export function Charts({ data }: { data: Data }) {
  return (
    <div className="mt-4 grid gap-4 xl:grid-cols-2">
      <Bars title="Monthly revenue" data={data.monthlyRevenue} x="month" y="revenue" money />
      <Bars title="Bookings by status" data={data.statusDistribution.map((s) => ({ ...s, status: label(s.status) }))} x="status" y="count" />
      <Bars title="Most popular packages" data={data.popularPackages} x="name" y="bookings" />
      {data.perManager && <Bars title="Bookings per caterer" data={data.perManager} x="name" y="bookings" />}
    </div>
  );
}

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
