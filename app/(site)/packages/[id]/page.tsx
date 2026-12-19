"use client";
import { Star } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { MenuList } from "@/components/menu-list";
import { Photo } from "@/components/photo";
import { ErrorState, Spinner } from "@/components/states";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import { useUser } from "@/lib/auth-client";
import type { Pkg } from "@/lib/types";
import { taka } from "@/lib/utils";

export default function PackageDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: pkg, loading, error, reload } = useApi<Pkg>(`/packages/${id}`, false);
  const { user } = useUser();
  const [active, setActive] = useState(0);
  if (loading) return <Spinner text="Loading package" />;
  if (error || !pkg) return <div className="mx-auto max-w-lg px-4 py-16"><ErrorState message={error ?? "Package not found."} retry={reload} /></div>;
  const caterer = pkg.manager?.businessName || pkg.manager?.name;
  const canBook = !user || user.role === "customer";

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[2fr_1fr]">
      <div className="min-w-0">
        <p className="font-semibold text-leaf">{pkg.category?.name}</p>
        <h1 className="mt-1">{pkg.name}</h1>
        <Photo src={pkg.images[active]} alt={pkg.name} className="mt-5 aspect-[16/9] w-full rounded-box" />
        {pkg.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {pkg.images.map((src, i) => (
              <button key={src} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} aria-pressed={i === active} className={`shrink-0 overflow-hidden rounded-box border-2 ${i === active ? "border-deg" : "border-transparent"}`}>
                <Photo src={src} alt="" className="h-16 w-24" />
              </button>
            ))}
          </div>
        )}
        <p className="mt-6 max-w-2xl">{pkg.description}</p>
        <h2 className="mt-10 mb-4">What is on the menu</h2>
        <MenuList items={pkg.menu} />
        {pkg.additionalInfo && <><h2 className="mt-10">Good to know</h2><p className="mt-2 max-w-2xl whitespace-pre-line text-muted">{pkg.additionalInfo}</p></>}
        {!!pkg.reviews?.length && (
          <>
            <h2 className="mt-10">Reviews</h2>
            <ul className="mt-3 divide-y divide-line">
              {pkg.reviews.map((r) => (
                <li key={r._id} className="py-4">
                  <p className="flex items-center gap-1 font-semibold">{r.customerName} <Star className="ml-2 size-4 fill-marigold text-marigold" /> {r.rating}/5</p>
                  <p className="text-muted">{r.comment}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <aside className="grid content-start gap-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-box border border-line bg-white p-5">
          <p><span className="font-display text-4xl font-extrabold text-deg">{taka(pkg.pricePerPerson)}</span> per person</p>
          <p className="mt-2 text-sm text-muted">Minimum {pkg.minGuests} guests, from {taka(pkg.pricePerPerson * pkg.minGuests)} in total.</p>
          {canBook ? <Button asChild size="lg" className="mt-4 w-full"><Link href={`/packages/${pkg._id}/book`}>Book this package</Link></Button>
            : <p className="mt-4 text-sm font-semibold">Only customer accounts can book.</p>}
          <p className="mt-3 text-sm text-muted">No payment until your event is completed.</p>
        </div>
        {pkg.manager && (
          <div className="rounded-box border border-line bg-white p-5">
            <h3>Catered by {caterer}</h3>
            {pkg.manager.businessImage && <Photo src={pkg.manager.businessImage} alt={caterer ?? ""} className="mt-3 h-32 w-full rounded-box" />}
            <p className="mt-2 text-sm text-muted">{pkg.manager.businessDescription}</p>
            <p className="mt-2 text-sm">{pkg.manager.businessAddress}<br />{pkg.manager.phone}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
