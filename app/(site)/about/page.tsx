import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/photo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "About us" };

const roles = [
  ["For customers", "Read the whole menu, see the plate price, send one request and follow it until the event is served."],
  ["For caterers", "Publish packages, accept the dates you can cover, move each event through its stages and see what is still unpaid."],
  ["For our admin team", "Approve caterers, keep listings honest, resolve reported problems and watch every transaction."],
];

export default function About() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1>One table for planning the meal</h1>
          <p className="mt-4 text-lg">Arranging food for a wedding or an office day often means calling several kitchens, comparing menus from memory and waiting for a price. CaterPro puts menus, plate prices and booking status in one place.</p>
          <p className="mt-3 text-muted">The price on a package is the price you book. Payment opens only after your caterer marks the event completed.</p>
          <Button asChild className="mt-6"><Link href="/packages">Explore catering services</Link></Button>
        </div>
        <Photo src="https://images.unsplash.com/photo-1763376360111-3597e5877517?auto=format&fit=crop&w=1200&q=75" alt="Chef arranging small plates" className="aspect-[4/3] w-full rounded-box" />
      </div>
      <dl className="mt-14 divide-y divide-line border-y border-line">
        {roles.map(([title, body]) => (
          <div key={title} className="grid gap-1 py-5 md:grid-cols-[1fr_2fr]">
            <dt className="font-display text-lg font-bold text-leaf">{title}</dt><dd>{body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
