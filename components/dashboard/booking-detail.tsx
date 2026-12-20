"use client";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, useAction, useApi } from "@/lib/api";
import type { Booking, Payment, Role } from "@/lib/types";
import { formatDate, taka } from "@/lib/utils";
import { MenuList } from "../menu-list";
import { Photo } from "../photo";
import { Badge, PaymentBadge, Spinner } from "../states";
import { Button } from "../ui/button";
import { Field, Select, Textarea } from "../ui/form";
import { Confirm, Dialog } from "../ui/overlay";
import { DataTable, Loaded, PageHead, Panel } from "./kit";
import { ManagerActions } from "./manager-actions";
import { Progress } from "./progress";
import { TransactionDetail } from "./transaction";

function CustomerPanel({ b, reload }: { b: Booking; reload: () => void }) {
  const cancelled = useSearchParams().get("payment") === "cancelled";
  const { busy, run } = useAction();
  const post = async (path: string, body: unknown, message: string) => {
    const ok = await run(() => api(`/customer/bookings/${b._id}/${path}`, { method: path === "cancel" ? "PATCH" : "POST", body }), message);
    if (ok) reload();
    return ok;
  };
  const payable = b.status === "completed" && (b.paymentStatus === "pending" || b.paymentStatus === "failed");
  const pay = () => run(async () => {
    const { url } = await api<{ url: string }>(`/customer/bookings/${b._id}/checkout`, { method: "POST" });
    window.location.assign(url);
  });

  return (
    <div className="grid gap-4">
      {cancelled && <p role="status" className="rounded-box bg-marigold/20 p-3 text-sm">Payment was not completed. Nothing was charged.</p>}
      {b.status === "pending" && (
        <Confirm title="Cancel this request?" description="The caterer is told you cancelled. You would need to send a new request." action="Cancel request" onConfirm={() => post("cancel", {}, "Request cancelled")}
          trigger={<Button variant="outline" loading={busy}>Cancel request</Button>} />
      )}
      {payable && <Panel title="Payment due"><p className="mb-3 text-sm">Your event is complete. Pay the full amount securely with Stripe.</p><Button size="lg" className="w-full" loading={busy} onClick={pay}>{busy ? "Opening Stripe" : `Pay ${taka(b.totalAmount)}`}</Button></Panel>}
      {b.status === "completed" && (b.review ? <Panel title="Your review"><p>{b.review.rating}/5. {b.review.comment}</p></Panel> : (
        <Panel title="Review this catering">
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void post("review", { rating: Number(f.get("rating")), comment: f.get("comment") }, "Review posted"); }}>
            <Field label="Rating"><Select name="rating">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}</Select></Field>
            <Field label="Comment"><Textarea name="comment" required minLength={10} maxLength={600} /></Field>
            <Button type="submit" variant="leaf" loading={busy}>Post review</Button>
          </form>
        </Panel>
      ))}
      <Panel title="Something wrong?">
        <form className="grid gap-3" onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; if (await post("issue", { message: new FormData(form).get("message") }, "Issue reported to CaterPro")) form.reset(); }}>
          <Field label="Describe the problem"><Textarea name="message" required minLength={10} maxLength={1000} /></Field>
          <Button type="submit" variant="outline" loading={busy}>Report to admin</Button>
        </form>
      </Panel>
    </div>
  );
}

function AdminPanel({ b, reload }: { b: Booking; reload: () => void }) {
  const { busy, run } = useAction();
  const [reason, setReason] = useState("");
  const patch = async (path: string, body: unknown, message: string) => { if (await run(() => api(path, { method: "PATCH", body }), message)) reload(); };
  const closable = b.paymentStatus !== "paid" && b.status !== "cancelled" && b.status !== "rejected";
  return (
    <div className="grid gap-4">
      {!!b.issues?.length && (
        <Panel title="Reported issues">
          <ul className="grid gap-4">
            {b.issues.map((i) => (
              <li key={i._id} className="text-sm">
                <p><Badge value={i.status} /> {i.message}</p>
                {i.status === "open" ? (
                  <form className="mt-2 grid gap-2" onSubmit={(e) => { e.preventDefault(); void patch(`/admin/issues/${i._id}`, { resolution: new FormData(e.currentTarget).get("resolution") }, "Issue resolved"); }}>
                    <Textarea name="resolution" required minLength={5} aria-label="Resolution" placeholder="What was done" />
                    <Button type="submit" size="sm" variant="leaf" loading={busy}>Mark resolved</Button>
                  </form>
                ) : <p className="mt-1 text-muted">{i.resolution}</p>}
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {closable && (
        <Panel title="Fraud or policy problem">
          <Field label="Reason shown to the customer"><Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} /></Field>
          <Confirm title="Cancel this booking?" description="It cannot be reopened." action="Cancel booking" onConfirm={() => patch(`/admin/bookings/${b._id}/cancel`, { reason }, "Booking cancelled")}
            trigger={<Button className="mt-3" variant="outline" disabled={reason.trim().length < 5} loading={busy}>Cancel booking</Button>} />
        </Panel>
      )}
    </div>
  );
}

export function BookingDetail({ role }: { role: Role }) {
  const { id } = useParams<{ id: string }>();
  const state = useApi<Booking>(`/${role}/bookings/${id}`);
  const [open, setOpen] = useState<Payment | null>(null);
  return (
    <Loaded state={state}>
      {(b) => (
        <>
          <PageHead title={b.snapshot.name}><div className="flex gap-2"><Badge value={b.status} /><PaymentBadge {...b} /></div></PageHead>
          <Panel title="Progress"><Progress booking={b} />{role === "manager" && <div className="mt-4 flex gap-2"><ManagerActions booking={b} onDone={state.reload} /></div>}</Panel>
          <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
            <div className="grid min-w-0 content-start gap-4">
              <Panel title="Event">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  {[["Customer", `${b.customerName}, ${b.customerEmail}`], ["Phone", b.contactPhone], ["Event", b.eventType], ["Date", formatDate(b.eventDate)], ["Venue", b.location], ["Guests", String(b.guests)], ["Special instructions", b.instructions || "None"]].map(([k, v]) => (
                    <div key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>
                  ))}
                </dl>
              </Panel>
              <Panel title="Package and menu">
                <div className="mb-4 flex gap-3">
                  <Photo src={b.snapshot.image} alt="" className="h-20 w-28 shrink-0 rounded-box" />
                  <div><p className="font-semibold">{b.snapshot.category}</p><p className="text-sm text-muted">{b.snapshot.description}</p></div>
                </div>
                <MenuList items={b.snapshot.menu} />
              </Panel>
              <Panel title="Payment history">
                <DataTable<Payment> rows={b.payments ?? []} empty="No payment attempts yet" columns={[
                  { header: "Transaction", cell: (p) => <button className="underline" onClick={() => setOpen(p)}>{p.transactionId}</button> },
                  { header: "Amount", cell: (p) => taka(p.amount) },
                  { header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt) },
                  { header: "Status", cell: (p) => <Badge value={p.status} /> },
                ]} />
              </Panel>
            </div>
            <div className="grid content-start gap-4">
              <Panel title="Amount">
                <p className="text-sm">{taka(b.snapshot.pricePerPerson)} per person × {b.guests} guests</p>
                <p className="mt-1 font-display text-3xl font-bold text-deg">{taka(b.totalAmount)}</p>
              </Panel>
              {role === "customer" && <Suspense fallback={<Spinner />}><CustomerPanel b={b} reload={state.reload} /></Suspense>}
              {role === "admin" && <AdminPanel b={b} reload={state.reload} />}
            </div>
          </div>
          <Dialog open={!!open} onOpenChange={() => setOpen(null)} title="Transaction details">{open && <TransactionDetail payment={open} />}</Dialog>
        </>
      )}
    </Loaded>
  );
}
