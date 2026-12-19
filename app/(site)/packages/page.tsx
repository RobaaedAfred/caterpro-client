"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PackageCard } from "@/components/package-card";
import { Pagination } from "@/components/pagination";
import { CardsSkeleton, Empty, ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { useApi } from "@/lib/api";
import type { Category, PackagePage } from "@/lib/types";

/** Filters live in the URL, so results survive refresh and can be shared. */
function Browser() {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const categories = useApi<Category[]>("/categories", false);
  const query = params.toString();
  const { data, loading, error, reload } = useApi<PackagePage>(`/packages?${query}`, false);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(window.location.search);
    if (!("page" in changes)) next.delete("page");
    for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key);
    router.replace(`/packages?${next}`, { scroll: false });
  }

  useEffect(() => {
    if (search === (params.get("search") ?? "")) return;
    const timer = setTimeout(() => update({ search: search.trim() }), 350);
    return () => clearTimeout(timer);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1>Catering packages</h1>
      <div className="mt-6 grid gap-3 rounded-box border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Search by name"><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Kacchi, lunch box" /></Field>
        <Field label="Category">
          <Select value={params.get("category") ?? ""} onChange={(e) => update({ category: e.target.value })}>
            <option value="">All categories</option>
            {categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Price per person (৳)">
          <span className="flex gap-2">
            <Input type="number" min={0} aria-label="Minimum price" placeholder="Min" key={`a${params.get("minPrice")}`} defaultValue={params.get("minPrice") ?? ""} onBlur={(e) => update({ minPrice: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
            <Input type="number" min={0} aria-label="Maximum price" placeholder="Max" key={`b${params.get("maxPrice")}`} defaultValue={params.get("maxPrice") ?? ""} onBlur={(e) => update({ maxPrice: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
          </span>
        </Field>
        <Field label="Sort by">
          <Select value={params.get("sort") ?? "newest"} onChange={(e) => update({ sort: e.target.value })}>
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </Select>
        </Field>
        <Button variant="outline" className="self-end" disabled={!query} onClick={() => { setSearch(""); router.replace("/packages", { scroll: false }); }}>Clear filters</Button>
      </div>
      <p className="mt-6 mb-4 text-sm font-semibold" aria-live="polite">{data && !loading ? `${data.total} ${data.total === 1 ? "package" : "packages"} available` : "Searching"}</p>
      {loading ? <CardsSkeleton count={6} /> : error ? <ErrorState message={error} retry={reload} /> : data?.items.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((p) => <PackageCard key={p._id} pkg={p} />)}</div>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => update({ page: String(page) })} />
        </>
      ) : <Empty title="No packages match these filters">Try a wider price range or clear the filters.</Empty>}
    </div>
  );
}

export default function PackagesPage() {
  return <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10"><CardsSkeleton count={6} /></div>}><Browser /></Suspense>;
}
