"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, useAction, useApi } from "@/lib/api";
import type { Booking, Pkg, UserRow } from "@/lib/types";
import { formatDate, taka } from "@/lib/utils";
import { Badge } from "../states";
import { Button } from "../ui/button";
import { Input, Select } from "../ui/form";
import { Confirm } from "../ui/overlay";
import { BookingTable } from "./booking-table";
import { DataTable, Loaded, PageHead, Panel } from "./kit";

function Actions({ user, onDone }: { user: UserRow; onDone: () => void }) {
  const { busy, run } = useAction();
  const patch = async (body: object, message: string) => { if (await run(() => api(`/admin/users/${user._id}`, { method: "PATCH", body }), message)) onDone(); };
  const active = user.active !== false;
  return (
    <span className="flex flex-wrap justify-end gap-2">
      {user.role === "customer" && ["manager", "admin"].map((role) => (
        <Confirm key={role} title={`Make ${user.name} ${role === "admin" ? "an admin" : "a manager"}?`} description="They are signed out and get the new permissions at next login." action="Change role" onConfirm={() => patch({ role }, "Role changed")}
          trigger={<Button size="sm" variant="outline" disabled={busy}>Make {role}</Button>} />
      ))}
      <Confirm title={`${active ? "Deactivate" : "Activate"} ${user.name}?`} description={active ? "They are signed out and cannot log in. A manager's packages are hidden." : "They can log in again."}
        action={active ? "Deactivate" : "Activate"} onConfirm={() => patch({ active: !active }, "Account updated")}
        trigger={<Button size="sm" variant="outline" disabled={busy}>{active ? "Deactivate" : "Activate"}</Button>} />
    </span>
  );
}

export function UserList({ role }: { role: "manager" | "customer" }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => { const t = setTimeout(() => setQuery(search.trim()), 300); return () => clearTimeout(t); }, [search]);
  const state = useApi<UserRow[]>(`/admin/users?role=${role}&search=${encodeURIComponent(query)}`);
  const { busy, run } = useAction();

  async function addManager(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries([...new FormData(form)].filter(([, v]) => v));
    if (await run(() => api("/admin/managers", { method: "POST", body }), "Manager authorized")) { form.reset(); state.reload(); }
  }

  return (
    <>
      <PageHead title={role === "manager" ? "Catering managers" : "Customers"}>
        <Input className="max-w-xs" placeholder="Search name or email" aria-label="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
      </PageHead>
      {role === "manager" && (
        <div className="mb-4">
          <Panel title="Add or authorize a manager">
            <form onSubmit={addManager} className="grid gap-2 md:grid-cols-5">
              <Input name="email" type="email" required placeholder="Email" aria-label="Email" />
              <Input name="businessName" required placeholder="Business name" aria-label="Business name" />
              <Input name="name" placeholder="Full name (new account)" aria-label="Full name" />
              <Input name="password" type="password" autoComplete="new-password" placeholder="Temporary password (new)" aria-label="Temporary password" />
              <Button type="submit" loading={busy}>Authorize</Button>
            </form>
            <p className="mt-2 text-sm text-muted">For an existing account only the email and business name are needed.</p>
          </Panel>
        </div>
      )}
      <Loaded state={state}>{(rows) => (
        <DataTable<UserRow> rows={rows} empty="No accounts found" columns={[
          { header: "Name", cell: (u) => <Link className="font-semibold underline" href={`/dashboard/admin/${role}s/${u._id}`}>{u.name}</Link> },
          ...(role === "manager" ? [{ header: "Business", cell: (u: UserRow) => u.businessName }] : []),
          { header: "Email", cell: (u) => <span className="break-all">{u.email}</span> },
          { header: "Joined", cell: (u) => formatDate(u.createdAt) },
          { header: "Account", cell: (u) => u.active === false ? <Badge value="rejected" text="Deactivated" /> : <Badge value="confirmed" text="Active" /> },
          { header: "Actions", cell: (u) => <Actions user={u} onDone={state.reload} /> },
        ]} />
      )}</Loaded>
    </>
  );
}

export function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const state = useApi<{ user: UserRow; packages: (Pkg & { _id: string })[]; bookings: Booking[] }>(`/admin/users/${id}`);
  return (
    <Loaded state={state}>{({ user, packages, bookings }) => (
      <div className="grid gap-4">
        <PageHead title={user.businessName || user.name}><Actions user={user} onDone={state.reload} /></PageHead>
        <Panel title="Account">
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            {[["Name", user.name], ["Email", user.email], ["Role", user.role], ["Phone", user.phone], ["Address", user.businessAddress || user.address], ["About", user.businessDescription]].map(([k, v]) => (
              <div key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold break-words">{v || "Not provided"}</dd></div>
            ))}
          </dl>
        </Panel>
        {user.role === "manager" && (
          <Panel title="Packages">
            <DataTable<Pkg> rows={packages} empty="No packages" columns={[{ header: "Name", cell: (p) => p.name }, { header: "Per person", cell: (p) => taka(p.pricePerPerson) }, { header: "Visible", cell: (p) => (p.visible ? "Yes" : "Hidden") }]} />
          </Panel>
        )}
        <Panel title="Bookings"><BookingTable role="admin" rows={bookings} empty="No bookings" /></Panel>
      </div>
    )}</Loaded>
  );
}
