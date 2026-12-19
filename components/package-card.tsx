import Link from "next/link";
import type { Pkg } from "@/lib/types";
import { taka } from "@/lib/utils";
import { Photo } from "./photo";
import { Button } from "./ui/button";

export function PackageCard({ pkg }: { pkg: Pkg }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-box border border-line bg-white transition-shadow hover:shadow-lg">
      <Photo src={pkg.images[0]} alt={pkg.name} className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm font-semibold text-leaf">{pkg.category?.name}</p>
        <h3 className="mt-1 line-clamp-1">{pkg.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{pkg.description}</p>
        <div className="mt-4 flex items-end justify-between border-t border-line pt-3">
          <p><span className="font-display text-2xl font-bold">{taka(pkg.pricePerPerson)}</span> <span className="text-sm text-muted">per person</span></p>
          <p className="text-sm text-muted">Min. {pkg.minGuests} guests</p>
        </div>
        <Button asChild variant="outline" className="mt-3 w-full"><Link href={`/packages/${pkg._id}`}>View details</Link></Button>
      </div>
    </article>
  );
}
