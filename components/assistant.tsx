"use client";
import { LoaderCircle, MessageCircle, Send, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { taka } from "@/lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/form";

interface Msg { role: "user" | "assistant"; content: string; failed?: boolean; suggestions?: { id: string; name: string; pricePerPerson: number; minGuests: number }[] }
const starters = ["Birthday for 80 guests, budget ৳40,000", "How and when do I pay?", "Office lunch for 25 people"];

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages, busy, open]);

  async function send(content: string) {
    if (!content.trim() || busy) return;
    const history = [...messages.filter((m) => !m.failed), { role: "user" as const, content: content.trim() }];
    setMessages(history);
    setText("");
    setBusy(true);
    try {
      const data = await api<{ reply: string; suggestions: Msg["suggestions"] }>("/ai/chat", {
        method: "POST", auth: false,
        body: { messages: history.slice(-12).map(({ role, content }) => ({ role, content: content.slice(0, 1500) })) },
      });
      setMessages([...history, { role: "assistant", content: data.reply, suggestions: data.suggestions }]);
    } catch (error) {
      setMessages([...history, { role: "assistant", content: (error as Error).message, failed: true }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-40">
      {open && (
        <section aria-label="CaterPro Assistant" className="mb-3 flex h-[min(32rem,70vh)] w-[min(92vw,23rem)] flex-col overflow-hidden rounded-box border border-line bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-leaf px-4 py-3 text-white">
            <p className="font-display font-bold">CaterPro Assistant</p>
            <button onClick={() => setOpen(false)} aria-label="Close assistant"><X className="size-5" /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
            <p className="max-w-[85%] rounded-box bg-rice p-3">Tell me the event, guest count, budget and food you like. I will suggest packages listed on CaterPro.</p>
            {messages.length === 0 && starters.map((s) => (
              <button key={s} onClick={() => send(s)} className="block rounded-box border border-line px-3 py-2 text-left hover:border-leaf">{s}</button>
            ))}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-auto w-fit max-w-[85%] rounded-box bg-leaf p-3 text-white" : "max-w-[90%]"}>
                <p className={m.role === "user" ? "whitespace-pre-wrap" : `rounded-box bg-rice p-3 whitespace-pre-wrap ${m.failed ? "text-deg" : ""}`}>{m.content}</p>
                {m.suggestions?.map((s) => (
                  <Link key={s.id} href={`/packages/${s.id}`} className="mt-2 block rounded-box border border-line p-3 hover:border-leaf">
                    <span className="font-semibold">{s.name}</span>
                    <span className="block text-muted">{taka(s.pricePerPerson)} per person, from {s.minGuests} guests</span>
                  </Link>
                ))}
              </div>
            ))}
            {busy && <p role="status" className="flex items-center gap-2 text-muted"><LoaderCircle className="size-4 animate-spin" /> Checking the packages</p>}
            <div ref={end} />
          </div>
          <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); void send(text); }}>
            <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Ask about packages" aria-label="Message" />
            <Button type="submit" size="icon" variant="leaf" disabled={!text.trim() || busy} aria-label="Send"><Send /></Button>
          </form>
        </section>
      )}
      <Button variant="leaf" size="lg" className="ml-auto flex rounded-full shadow-lg" onClick={() => setOpen(!open)} aria-expanded={open}>
        <MessageCircle /> <span className="hidden sm:inline">Ask CaterPro</span>
      </Button>
    </div>
  );
}
