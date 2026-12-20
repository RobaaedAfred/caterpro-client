"use client";
import { CircleCheck, Clock } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ErrorState, Spinner } from "@/components/states";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { taka } from "@/lib/utils";

/** Stripe returns here. The server asks Stripe what really happened before anything is marked paid. */
function Result() {
  const sessionId = useSearchParams().get("session_id");
  const [payment, setPayment] = useState<Payment>();
  const [error, setError] = useState("");
  const confirm = useCallback(() => {
    setError("");
    api<Payment>("/customer/payments/confirm", { method: "POST", body: { sessionId } }).then(setPayment, (e: Error) => setError(e.message));
  }, [sessionId]);
  useEffect(() => { confirm(); }, [confirm]);

  if (error) return <ErrorState message={error} retry={confirm} />;
  if (!payment) return <Spinner text="Verifying your payment with Stripe" />;
  const paid = payment.status === "paid";
  return (
    <div className="mx-auto max-w-md rounded-box border border-line bg-white p-8 text-center">
      {paid ? <CircleCheck className="mx-auto size-12 text-leaf" /> : <Clock className="mx-auto size-12 text-marigold" />}
      <h1 className="mt-3 text-2xl">{paid ? "Payment successful" : "Payment not confirmed yet"}</h1>
      <p className="mt-2 text-muted">{paid ? `${taka(payment.amount)} received for ${payment.packageName}.` : "Stripe has not confirmed this payment. Check again shortly."}</p>
      <p className="mt-2 text-sm break-all">{payment.transactionId}</p>
      <div className="mt-5 flex justify-center gap-2">
        {!paid && <Button variant="leaf" onClick={confirm}>Check again</Button>}
        <Button asChild variant="outline"><Link href={`/dashboard/customer/bookings/${payment.bookingId}`}>View booking</Link></Button>
      </div>
    </div>
  );
}

export default function PaymentResult() {
  return <Suspense fallback={<Spinner />}><Result /></Suspense>;
}
