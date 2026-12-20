"use client";
import { useState } from "react";
import { DataTable, Loaded, PageHead } from "@/components/dashboard/kit";
import { PackageForm } from "@/components/dashboard/package-form";
import { MenuList } from "@/components/menu-list";
import { Photo } from "@/components/photo";
import { Pagination } from "@/components/pagination";
import { Badge } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Confirm, Dialog } from "@/components/ui/overlay";
import { api, useAction, useApi } from "@/lib/api";
import type { Category, PackagePage, Pkg } from "@/lib/types";
import { taka } from "@/lib/utils";

export default function AdminPackages() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const categories = useApi<Category[]>("/categories", false);
  const state = useApi<PackagePage>(`/admin/packages?limit=10&page=${page}&search=${encodeURIComponent(search.trim())}${category && `&category=${category}`}`);
  const [viewing, setViewing] = useState<Pkg | null>(null);
  const [editing, setEditing] = useState<Pkg | null>(null);
  const { run } = useAction();
  const act = async (id: string, method: string, body: object | undefined, message: string) => { if (await run(() => api(`/admin/packages/${id}`, { method, body }), message)) state.reload(); };
  return (
    <>
      <PageHead title="All packages">
        <div className="flex gap-2">
          <Input placeholder="Search by name" aria-label="Search by name" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <Select aria-label="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            <option value="">All categories</option>
            {categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </Select>
        </div>
      </PageHead>
      <Loaded state={state}>{(d) => (
        <>
          <DataTable<Pkg> rows={d.items} empty="No packages found" columns={[
            { header: "Package", cell: (p) => p.name },
            { header: "Category", cell: (p) => p.category?.name },
            { header: "Per person", cell: (p) => taka(p.pricePerPerson) },
            { header: "Visibility", cell: (p) => (p.visible ? <Badge value="confirmed" text="Visible" /> : <Badge value="rejected" text="Hidden" />) },
            { header: "Actions", cell: (p) => (
              <span className="flex flex-wrap justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setViewing(p)}>View</Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Edit</Button>
                <Button size="sm" variant="outline" onClick={() => act(p._id, "PATCH", { visible: !p.visible }, "Visibility updated")}>{p.visible ? "Hide" : "Show"}</Button>
                <Button size="sm" variant="outline" onClick={() => act(p._id, "PATCH", { featured: !p.featured }, "Featured list updated")}>{p.featured ? "Unfeature" : "Feature"}</Button>
                <Confirm title={`Remove ${p.name}?`} description="It is removed from the site. Booking history is kept." action="Remove package" onConfirm={() => act(p._id, "DELETE", undefined, "Package removed")} trigger={<Button size="sm" variant="outline">Remove</Button>} />
              </span>
            ) },
          ]} />
          <Pagination page={d.page} pages={d.pages} onChange={setPage} />
        </>
      )}</Loaded>
      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)} title={viewing?.name ?? ""}>
        {viewing && <div className="grid gap-3"><Photo src={viewing.images[0]} alt="" className="h-52 w-full rounded-box" /><p>{viewing.description}</p><p className="font-semibold">{taka(viewing.pricePerPerson)} per person, minimum {viewing.minGuests}</p><p className="text-sm text-muted">{viewing.additionalInfo}</p><MenuList items={viewing.menu} /></div>}
      </Dialog>
      <Dialog open={!!editing} onOpenChange={() => setEditing(null)} title="Edit package">
        {editing && <PackageForm pkg={editing} endpoint={`/admin/packages/${editing._id}`} onDone={() => { setEditing(null); state.reload(); }} />}
      </Dialog>
    </>
  );
}
