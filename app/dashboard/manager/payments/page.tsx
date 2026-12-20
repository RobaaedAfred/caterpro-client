"use client";
import { useState } from "react";
import { BookingTable } from "@/components/dashboard/booking-table";
import { DataTable, Loaded, PageHead, Panel, Stats } from "@/components/dashboard/kit";
import { TransactionDetail } from "@/components/dashboard/transaction";
import { Badge } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlay";
import { useApi } from "@/lib/api";
import type { Booking, Payment } from "@/lib/types";
import { formatDate, taka } from "@/lib/utils";

interface Data { payments: Payment[]; awaiting: Booking[]; received: number; outstanding: number; transactions: number }

export default function ManagerPayments() {
  const state = useApi<Data>("/manager/payments");
  const [open, setOpen] = useState<Payment | null>(null);
  return (
    <>
      <PageHead title="Payments and revenue" />
      <Loaded state={state}>{(d) => (
        <div className="grid gap-4">
          <Stats items={[["Received", taka(d.received)], ["Pending from customers", taka(d.outstanding)], ["Successful transactions", d.transactions]]} />
          <Panel title="Completed events awaiting payment"><BookingTable role="manager" rows={d.awaiting} empty="Every completed event is paid" /></Panel>
          <Panel title="Payment records">
            <DataTable<Payment> rows={d.payments} empty="No payments yet" columns={[
              { header: "Customer", cell: (p) => p.customerName },
              { header: "Amount", cell: (p) => taka(p.amount) },
              { header: "Method", cell: (p) => p.method },
              { header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt) },
              { header: "Status", cell: (p) => <Badge value={p.status} /> },
              { header: "Details", cell: (p) => <Button size="sm" variant="outline" onClick={() => setOpen(p)}>View</Button> },
            ]} />
          </Panel>
        </div>
      )}</Loaded>
      <Dialog open={!!open} onOpenChange={() => setOpen(null)} title="Transaction details">{open && <TransactionDetail payment={open} />}</Dialog>
    </>
  );
}
