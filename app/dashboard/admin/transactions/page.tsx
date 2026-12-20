"use client";
import { useState } from "react";
import { BookingTable } from "@/components/dashboard/booking-table";
import { DataTable, Loaded, PageHead, Panel, Stats } from "@/components/dashboard/kit";
import { TransactionDetail } from "@/components/dashboard/transaction";
import { Badge } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { Confirm, Dialog } from "@/components/ui/overlay";
import { api, useAction, useApi } from "@/lib/api";
import type { Booking, Payment } from "@/lib/types";
import { formatDate, taka } from "@/lib/utils";

export default function Transactions() {
  const state = useApi<{ payments: Payment[]; awaiting: Booking[]; revenue: number }>("/admin/transactions");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<Payment | null>(null);
  const { run } = useAction();
  const refund = async (id: string) => { if (await run(() => api(`/admin/transactions/${id}/refund`, { method: "POST" }), "Payment refunded")) state.reload(); };
  return (
    <>
      <PageHead title="Transactions">
        <Select className="w-44" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option><option value="paid">Successful</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option>
        </Select>
      </PageHead>
      <Loaded state={state}>{(d) => (
        <div className="grid gap-4">
          <Stats items={[["Platform revenue", taka(d.revenue)], ["Bookings awaiting payment", d.awaiting.length]]} />
          <DataTable<Payment> rows={d.payments.filter((p) => !status || p.status === status)} empty="No transactions" columns={[
            { header: "Customer", cell: (p) => p.customerName },
            { header: "Caterer", cell: (p) => p.managerName },
            { header: "Amount", cell: (p) => taka(p.amount) },
            { header: "Method", cell: (p) => p.method },
            { header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt) },
            { header: "Status", cell: (p) => <Badge value={p.status} /> },
            { header: "Actions", cell: (p) => (
              <span className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setOpen(p)}>View</Button>
                {p.status === "paid" && <Confirm title={`Refund ${taka(p.amount)}?`} description="The full amount goes back to the customer's card. This cannot be undone." action="Refund" onConfirm={() => refund(p._id)} trigger={<Button size="sm" variant="outline">Refund</Button>} />}
              </span>
            ) },
          ]} />
          <Panel title="Completed bookings awaiting payment"><BookingTable role="admin" rows={d.awaiting} empty="Nothing outstanding" /></Panel>
        </div>
      )}</Loaded>
      <Dialog open={!!open} onOpenChange={() => setOpen(null)} title="Transaction details">{open && <TransactionDetail payment={open} />}</Dialog>
    </>
  );
}
