import type { Payment } from "@/lib/types";
import { formatDate, label, taka } from "@/lib/utils";

export function TransactionDetail({ payment: p }: { payment: Payment }) {
  const rows = [["Transaction ID", p.transactionId], ["Customer", p.customerName], ["Caterer", p.managerName], ["Package", p.packageName], ["Amount", taka(p.amount)], ["Method", p.method], ["Status", label(p.status)], ["Started", formatDate(p.createdAt)], ["Paid", formatDate(p.paidAt)]];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="font-semibold break-all">{v}</dd></div>)}
    </dl>
  );
}
