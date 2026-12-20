"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Loaded, PageHead } from "@/components/dashboard/kit";
import { Photo } from "@/components/photo";
import { Empty } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Confirm, Dialog } from "@/components/ui/overlay";
import { api, useAction, useApi } from "@/lib/api";
import type { Category } from "@/lib/types";

export default function Categories() {
  const state = useApi<Category[]>("/categories", false);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const { busy, run } = useAction();
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const id = editing?._id;
    if (await run(() => api(`/admin/categories${id ? `/${id}` : ""}`, { method: id ? "PUT" : "POST", body }), "Category saved")) { setEditing(null); state.reload(); }
  }
  const remove = async (id: string) => { if (await run(() => api(`/admin/categories/${id}`, { method: "DELETE" }), "Category deleted")) state.reload(); };
  return (
    <>
      <PageHead title="Catering categories"><Button onClick={() => setEditing({})}><Plus /> New category</Button></PageHead>
      <Loaded state={state}>{(rows) => rows.length === 0 ? <Empty title="No categories yet">Managers need at least one before creating packages.</Empty> : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {rows.map((c) => (
            <li key={c._id} className="flex flex-col overflow-hidden rounded-box border border-line bg-white">
              <Photo src={c.image} alt="" className="aspect-[4/3] w-full" />
              <div className="flex flex-1 flex-col p-3">
                <h3>{c.name}</h3>
                <p className="flex-1 text-sm text-muted">{c.description}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(c)}>Edit</Button>
                  <Confirm title={`Delete ${c.name}?`} description="Only a category with no packages can be deleted." action="Delete category" onConfirm={() => remove(c._id)} trigger={<Button size="sm" variant="outline">Delete</Button>} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}</Loaded>
      <Dialog open={!!editing} onOpenChange={() => setEditing(null)} title={editing?._id ? "Edit category" : "New category"}>
        <form onSubmit={save} className="grid gap-3">
          <Field label="Name"><Input name="name" defaultValue={editing?.name} required minLength={3} /></Field>
          <Field label="Description"><Textarea name="description" defaultValue={editing?.description} required minLength={10} maxLength={240} /></Field>
          <Field label="Image link"><Input name="image" type="url" defaultValue={editing?.image} required placeholder="https://" /></Field>
          <Button type="submit" loading={busy}>Save category</Button>
        </form>
      </Dialog>
    </>
  );
}
