"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuList } from "@/components/menu-list";
import { ErrorState, Spinner } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api, useAction, useApi } from "@/lib/api";
import { useUser } from "@/lib/auth-client";
import type { Booking, Pkg } from "@/lib/types";
import { EVENT_TYPES, taka } from "@/lib/utils";

export default function BookPackage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: sessionLoading } = useUser();
  const { data: pkg, loading, error } = useApi<Pkg>(`/packages/${id}`, false);
  const [guests, setGuests] = useState("");
  const [minDate, setMinDate] = useState("");
  const { busy, run } = useAction();
  useEffect(() => setMinDate(new Date(Date.now() + 3 * 86_400_000 + 6 * 3600_000).toISOString().slice(0, 10)), []);
  useEffect(() => { if (pkg) setGuests(String(pkg.minGuests)); }, [pkg]);
  useEffect(() => {
    if (!sessionLoading && !user) router.replace(`/login?next=/packages/${id}/book`);
    else if (user && user.role !== "customer") router.replace("/unauthorized");
  }, [user, sessionLoading, id, router]);

  if (loading || sessionLoading || !user) return <Spinner />;
  if (error || !pkg) return <div className="mx-auto max-w-lg px-4 py-16"><ErrorState message={error ?? "Package not found."} /></div>;
  const count = Number(guests) || 0;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    await run(async () => {
      const booking = await api<Booking>("/customer/bookings", { method: "POST", body: { ...form, packageId: id, guests: count } });
      router.push(`/dashboard/customer/bookings/${booking._id}`);
    }, "Booking request sent");
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={submit} className="grid content-start gap-4 sm:grid-cols-2">
        <h1 className="sm:col-span-2">Book {pkg.name}</h1>
        <Field label="Event type"><Select name="eventType" required>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></Field>
        <Field label="Event date" hint="At least 3 days from today"><Input type="date" name="eventDate" min={minDate} required /></Field>
        <Field label="Number of guests" hint={`Minimum ${pkg.minGuests}`}><Input type="number" min={pkg.minGuests} max={10000} value={guests} onChange={(e) => setGuests(e.target.value)} required /></Field>
        <Field label="Contact phone"><Input name="contactPhone" type="tel" defaultValue={user.phone ?? ""} pattern="\+?[\d\s\-]{10,16}" required /></Field>
        <Field label="Venue address" className="sm:col-span-2"><Input name="location" minLength={8} maxLength={240} required placeholder="House, road, area, city" /></Field>
        <Field label="Special requirements" className="sm:col-span-2"><Textarea name="instructions" maxLength={1000} placeholder="Allergies, serving time, setup needs" /></Field>
        <Button type="submit" size="lg" loading={busy} className="sm:col-span-2">Send booking request</Button>
      </form>
      <aside className="h-fit rounded-box border border-line bg-white p-5">
        <h2 className="text-xl sm:text-xl">Your quotation</h2>
        <dl className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
          <dt>Price per person</dt><dd className="text-right font-semibold">{taka(pkg.pricePerPerson)}</dd>
          <dt>Guests</dt><dd className="text-right font-semibold">{count}</dd>
          <dt className="border-t border-dashed border-leaf/40 pt-3 text-base font-bold">Total</dt>
          <dd className="border-t border-dashed border-leaf/40 pt-3 text-right font-display text-2xl font-bold text-deg">{taka(pkg.pricePerPerson * count)}</dd>
        </dl>
        <p className="mt-3 text-sm text-muted">The server recalculates this total from the package price. You pay after the event is completed.</p>
        <details className="mt-4"><summary className="cursor-pointer font-semibold">Included menu ({pkg.menu.length} items)</summary><div className="mt-3 [&_ul]:grid-cols-1!"><MenuList items={pkg.menu} /></div></details>
      </aside>
    </div>
  );
}
