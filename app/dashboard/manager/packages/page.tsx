"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { DataTable, Loaded, PageHead } from "@/components/dashboard/kit";
import { PackageForm } from "@/components/dashboard/package-form";
import { MenuList } from "@/components/menu-list";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Confirm, Dialog } from "@/components/ui/overlay";
import { api, useAction, useApi } from "@/lib/api";
import type { Pkg } from "@/lib/types";
import { taka } from "@/lib/utils";

export default function ManagerPackages() {
  const state = useApi<Pkg[]>("/manager/packages");
  const [editing, setEditing] = useState<Pkg | "new" | null>(null);
  const [viewing, setViewing] = useState<Pkg | null>(null);
  const [search, setSearch] = useState("");
  const { run } = useAction();
  const remove = async (id: string) => { if (await run(() => api(`/manager/packages/${id}`, { method: "DELETE" }), "Package deleted")) state.reload(); };
  return (
    <>
      <PageHead title="Catering packages">
        <div className="flex gap-2">
          <Input placeholder="Search by name" aria-label="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button onClick={() => setEditing("new")}><Plus /> New package</Button>
        </div>
      </PageHead>
      <Loaded state={state}>{(rows) => (
        <DataTable<Pkg> rows={rows.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))} empty="No packages yet. Create your first one." columns={[
          { header: "Package", cell: (p) => <span className="flex items-center gap-3"><Photo src={p.images[0]} alt="" className="h-12 w-16 rounded-md max-md:hidden" />{p.name}</span> },
          { header: "Category", cell: (p) => p.category?.name },
          { header: "Per person", cell: (p) => taka(p.pricePerPerson) },
          { header: "Min. guests", cell: (p) => p.minGuests },
          { header: "Availability", cell: (p) => !p.visible ? <Badge value="rejected" text="Hidden by admin" /> : p.available ? <Badge value="confirmed" text="Available" /> : <Badge value="refunded" text="Unavailable" /> },
          { header: "Actions", cell: (p) => (
            <span className="flex flex-wrap justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setViewing(p)}>Menu ({p.menu.length})</Button>
              <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Edit</Button>
              <Confirm title={`Delete ${p.name}?`} description="It disappears from the site. Existing bookings keep their record." action="Delete package" onConfirm={() => remove(p._id)} trigger={<Button size="sm" variant="outline">Delete</Button>} />
            </span>
          ) },
        ]} />
      )}</Loaded>
      <Dialog open={!!editing} onOpenChange={() => setEditing(null)} title={editing === "new" ? "New package" : "Edit package"}>
        {editing && <PackageForm pkg={editing === "new" ? undefined : editing} endpoint={editing === "new" ? "/manager/packages" : `/manager/packages/${editing._id}`} onDone={() => { setEditing(null); state.reload(); }} />}
      </Dialog>
      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)} title={viewing?.name ?? "Menu"}>{viewing && <MenuList items={viewing.menu} />}</Dialog>
    </>
  );
}
