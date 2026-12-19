"use client";
import { BadgeCheck, CalendarCheck, ClipboardList, CreditCard, PartyPopper, Search, SlidersHorizontal, Star, Tags } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { PackageCard } from "@/components/package-card";
import { Photo } from "@/components/photo";
import { CardsSkeleton, Empty, ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import type { Category, Pkg, Review } from "@/lib/types";
import { taka } from "@/lib/utils";

const HERO = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80";

/** The one signature interaction: what a feast costs, before calling anyone. */
function PlateCounter() {
  const [guests, setGuests] = useState(80);
  const [budget, setBudget] = useState(40000);
  const perPlate = Math.floor(budget / guests);
  return (
    <div className="rounded-box border border-line bg-white p-5 shadow-xl">
      <h2 className="text-xl sm:text-xl">What can you serve?</h2>
      <label className="mt-4 block text-sm font-semibold">
        <span className="flex justify-between">Guests <output>{guests}</output></span>
        <input type="range" min={20} max={500} step={10} value={guests} onChange={(e) => setGuests(+e.target.value)} className="mt-1 w-full accent-leaf" />
      </label>
      <label className="mt-3 block text-sm font-semibold">
        <span className="flex justify-between">Total budget <output>{taka(budget)}</output></span>
        <input type="range" min={5000} max={500000} step={5000} value={budget} onChange={(e) => setBudget(+e.target.value)} className="mt-1 w-full accent-leaf" />
      </label>
      <p className="mt-4 flex items-baseline gap-2 border-t border-dashed border-leaf/40 pt-4">
        <span className="font-display text-4xl font-extrabold text-deg">{taka(perPlate)}</span> a plate
      </p>
      <Button asChild variant="leaf" className="mt-3 w-full">
        <Link href={`/packages?maxPrice=${perPlate}`}>Show packages within this price</Link>
      </Button>
    </div>
  );
}

const steps = [
  [Search, "Explore packages", "Compare menus, plate prices and minimum guest counts."],
  [ClipboardList, "Send your event details", "Date, venue, guest count and anything the kitchen should know."],
  [CalendarCheck, "Get it confirmed", "Your total is calculated at once. The caterer accepts your date."],
  [PartyPopper, "Enjoy, then pay", "Pay online only after the food has been served."],
] as const;

const benefits = [
  [BadgeCheck, "Verified catering partners", "Every caterer is approved by our admin before listing."],
  [SlidersHorizontal, "Flexible packages", "From a 20 person lunch to a wedding for hundreds."],
  [Tags, "Transparent pricing", "One fixed price per person. No haggling."],
  [ClipboardList, "Easy booking management", "Follow each booking from request to the last plate."],
  [CreditCard, "Secure online payments", "Card payments are handled by Stripe."],
] as const;

export default function Home() {
  const featured = useApi<Pkg[]>("/packages/featured", false);
  const categories = useApi<Category[]>("/categories", false);
  const reviews = useApi<Review[]>("/testimonials", false);

  return (
    <>
      <section className="bg-leaf text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-16">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-4xl leading-[1.05] sm:text-6xl">Know the price of the feast before you call anyone.</h1>
            <p className="mt-5 max-w-lg text-lg text-white/85">CaterPro lists catering packages with full menus and a fixed price per person. Send one request, track it to your event, and pay after it is served.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/packages">Explore catering services</Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/contact?topic=partner">Become a catering partner</Link></Button>
            </div>
          </motion.div>
          <div className="relative pb-4">
            <Photo src={HERO} alt="Buffet of hot dishes in silver chafing pots" className="h-64 w-full rounded-box sm:h-80" />
            <div className="relative mx-3 -mt-16 text-ink sm:ml-auto sm:max-w-sm"><PlateCounter /></div>
          </div>
        </div>
      </section>
      <div className="deg-band" />

      <div className="mx-auto grid max-w-6xl gap-20 px-4 py-16">
        <section aria-labelledby="featured">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 id="featured">Featured catering packages</h2>
            <Button asChild variant="outline"><Link href="/packages">View all packages</Link></Button>
          </div>
          {featured.loading ? <CardsSkeleton /> : featured.error ? <ErrorState message={featured.error} retry={featured.reload} home={false} />
            : featured.data?.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.data.map((p) => <PackageCard key={p._id} pkg={p} />)}</div>
            : <Empty title="No packages published yet">Caterers are still setting up their menus.</Empty>}
        </section>

        <section aria-labelledby="how">
          <h2 id="how">How CaterPro works</h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([Icon, title, body], i) => (
              <li key={title} className="border-t-2 border-leaf pt-4">
                <p className="flex items-center justify-between text-leaf"><Icon className="size-7" /><span className="font-display text-2xl font-bold">{i + 1}</span></p>
                <h3 className="mt-3">{title}</h3>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="categories">
          <h2 id="categories">Popular catering categories</h2>
          {categories.loading ? <div className="mt-6"><CardsSkeleton /></div> : categories.error ? <div className="mt-6"><ErrorState message={categories.error} retry={categories.reload} home={false} /></div>
            : !categories.data?.length ? <div className="mt-6"><Empty title="Categories are coming soon" /></div> : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {categories.data.map((c) => (
                <li key={c._id}>
                  <Link href={`/packages?category=${c._id}`} className="flex h-full flex-col overflow-hidden rounded-box border border-line bg-white hover:border-leaf">
                    <Photo src={c.image} alt="" className="aspect-square w-full" />
                    <span className="block p-3">
                      <span className="block font-display font-bold">{c.name}</span>
                      <span className="mt-1 block text-sm text-muted">{c.description}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="why" className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2 id="why">Why choose CaterPro?</h2>
          <ul className="divide-y divide-line border-y border-line">
            {benefits.map(([Icon, title, body]) => (
              <li key={title} className="flex gap-4 py-4">
                <Icon className="mt-0.5 size-6 shrink-0 text-deg" />
                <div><h3>{title}</h3><p className="text-sm text-muted">{body}</p></div>
              </li>
            ))}
          </ul>
        </section>

        {!!reviews.data?.length && (
          <section aria-labelledby="reviews">
            <h2 id="reviews">What customers say</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {reviews.data.map((r) => (
                <figure key={r._id} className="rounded-box border border-line bg-white p-5">
                  <p className="flex text-marigold" aria-label={`${r.rating} out of 5`}>{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="size-4 fill-current" />)}</p>
                  <blockquote className="mt-3">{r.comment}</blockquote>
                  <figcaption className="mt-3 text-sm font-semibold">{r.customerName}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="flex flex-wrap items-center justify-between gap-6 rounded-box bg-marigold p-8">
          <div>
            <h2>Run a catering kitchen?</h2>
            <p className="mt-2 max-w-xl">List your packages, receive requests with every detail filled in, and see which events still await payment.</p>
          </div>
          <Button asChild variant="leaf" size="lg"><Link href="/contact?topic=partner">Apply to join</Link></Button>
        </section>
      </div>
    </>
  );
}
