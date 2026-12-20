"use client";
import { useState } from "react";
import { PageHead } from "@/components/dashboard/kit";
import { PackageCard } from "@/components/package-card";
import { Pagination } from "@/components/pagination";
import { CardsSkeleton, Empty, ErrorState } from "@/components/states";
import { Input } from "@/components/ui/form";
import { useApi } from "@/lib/api";
import type { PackagePage } from "@/lib/types";

export default function Explore() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi<PackagePage>(`/packages?limit=9&page=${page}&search=${encodeURIComponent(search.trim())}`, false);
  return (
    <>
      <PageHead title="Explore packages"><Input className="max-w-xs" placeholder="Search by name" aria-label="Search by name" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></PageHead>
      {error ? <ErrorState message={error} retry={reload} /> : loading && !data ? <CardsSkeleton /> : data?.items.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((p) => <PackageCard key={p._id} pkg={p} />)}</div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : <Empty title="No packages found" />}
    </>
  );
}
