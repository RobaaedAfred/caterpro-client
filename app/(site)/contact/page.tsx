"use client";
import { Mail, MapPin } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Spinner } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api, useAction } from "@/lib/api";

function ContactForm() {
  const topic = useSearchParams().get("topic") ?? "general";
  const { busy, run } = useAction();
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const ok = await run(() => api("/contact", { method: "POST", auth: false, body: Object.fromEntries(new FormData(form)) }), "Message sent");
    if (ok) form.reset();
  }
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-box border border-line bg-white p-5">
      <Field label="Your name"><Input name="name" required minLength={2} autoComplete="name" /></Field>
      <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
      <Field label="Topic">
        <Select name="topic" key={topic} defaultValue={topic}>
          <option value="general">General question</option>
          <option value="partner">Become a catering partner</option>
          <option value="support">Help with a booking</option>
        </Select>
      </Field>
      <Field label="Message" hint={topic === "partner" ? "Tell us your business name, area and the events you cater." : undefined}><Textarea name="message" required minLength={10} maxLength={2000} /></Field>
      <Button type="submit" loading={busy}>Send message</Button>
    </form>
  );
}

export default function Contact() {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2">
      <div>
        <h1>Contact us</h1>
        <p className="mt-4">Ask about a booking, report a problem or apply to list your kitchen. Caterer accounts are approved by our admin after we hear from you.</p>
        <p className="mt-6 flex items-center gap-2"><MapPin className="size-5 text-deg" /> Uttara, Dhaka</p>
        <p className="mt-2 flex items-center gap-2"><Mail className="size-5 text-deg" /> hello@caterpro.test</p>
      </div>
      <Suspense fallback={<Spinner />}><ContactForm /></Suspense>
    </div>
  );
}
