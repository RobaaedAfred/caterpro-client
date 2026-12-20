"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { api, useAction, useApi } from "@/lib/api";
import type { Category, MenuItem, Pkg } from "@/lib/types";
import { FOOD_CATEGORIES } from "@/lib/utils";
import { Button } from "../ui/button";
import { Field, Input, Select, Textarea } from "../ui/form";

const blank = (): MenuItem & { key: string } => ({ key: crypto.randomUUID(), name: "", description: "", category: "Main Course", image: "" });

/** Menu items are edited inside the package and saved with it. */
export function PackageForm({ pkg, endpoint, onDone }: { pkg?: Pkg; endpoint: string; onDone: () => void }) {
  const categories = useApi<Category[]>("/categories", false);
  const [menu, setMenu] = useState(() => (pkg?.menu.length ? pkg.menu.map((m) => ({ ...blank(), ...m })) : [blank()]));
  const { busy, run } = useAction();
  const edit = (key: string, field: string, value: string) => setMenu((list) => list.map((m) => (m.key === key ? { ...m, [field]: value } : m)));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const body = {
      name: f.get("name"), description: f.get("description"), category: f.get("category"),
      images: String(f.get("images")).split("\n").map((s) => s.trim()).filter(Boolean),
      pricePerPerson: Number(f.get("pricePerPerson")), minGuests: Number(f.get("minGuests")),
      additionalInfo: f.get("additionalInfo"), available: f.get("available") === "on",
      menu: menu.map(({ name, description, category, image }) => ({ name, description, category, image: image ?? "" })),
    };
    if (await run(() => api(endpoint, { method: pkg ? "PUT" : "POST", body }), pkg ? "Package saved" : "Package created")) onDone();
  }

  if (!categories.data) return <p className="text-sm text-muted">{categories.error ?? "Loading categories"}</p>;
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Package name"><Input name="name" defaultValue={pkg?.name} required minLength={3} maxLength={80} /></Field>
      <Field label="Catering category">
        <Select name="category" defaultValue={pkg?.category?._id ?? ""} required>
          <option value="" disabled>Choose one</option>
          {categories.data.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </Select>
      </Field>
      <Field label="Description" className="sm:col-span-2"><Textarea name="description" defaultValue={pkg?.description} required minLength={20} maxLength={1000} /></Field>
      <Field label="Price per person (৳)"><Input name="pricePerPerson" type="number" min={1} max={50000} step="0.01" defaultValue={pkg?.pricePerPerson} required /></Field>
      <Field label="Minimum guests"><Input name="minGuests" type="number" min={1} max={5000} defaultValue={pkg?.minGuests} required /></Field>
      <Field label="Image links" hint="One https link per line, up to six." className="sm:col-span-2"><Textarea name="images" defaultValue={pkg?.images.join("\n")} required /></Field>
      <Field label="Additional information" className="sm:col-span-2"><Textarea name="additionalInfo" defaultValue={pkg?.additionalInfo} maxLength={1500} /></Field>
      <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" name="available" defaultChecked={pkg?.available ?? true} className="size-4 accent-leaf" /> Available for booking</label>

      <fieldset className="grid gap-3 sm:col-span-2">
        <legend className="mb-2 font-display font-bold">Menu items</legend>
        {menu.map((m, i) => (
          <div key={m.key} className="grid gap-2 rounded-box border border-line bg-rice p-3 sm:grid-cols-2">
            <Input aria-label={`Item ${i + 1} name`} placeholder="Item name" value={m.name} onChange={(e) => edit(m.key, "name", e.target.value)} required />
            <Select aria-label={`Item ${i + 1} food category`} value={m.category} onChange={(e) => edit(m.key, "category", e.target.value)}>{FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
            <Input aria-label={`Item ${i + 1} description`} placeholder="Short description" value={m.description} onChange={(e) => edit(m.key, "description", e.target.value)} required minLength={3} maxLength={240} />
            <div className="flex gap-2">
              <Input aria-label={`Item ${i + 1} image link`} type="url" placeholder="Image link (optional)" value={m.image ?? ""} onChange={(e) => edit(m.key, "image", e.target.value)} />
              <Button size="icon" variant="outline" aria-label={`Remove item ${i + 1}`} disabled={menu.length === 1} onClick={() => setMenu((l) => l.filter((x) => x.key !== m.key))}><Trash2 /></Button>
            </div>
          </div>
        ))}
        <Button variant="outline" className="justify-self-start" onClick={() => setMenu((l) => [...l, blank()])}><Plus /> Add menu item</Button>
      </fieldset>
      <Button type="submit" loading={busy} className="sm:col-span-2">{pkg ? "Save package" : "Create package"}</Button>
    </form>
  );
}
