"use client";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Menu, MenuItem } from "./ui/overlay";

interface Note { _id: string; title: string; body: string; link: string; read: boolean; createdAt: string }

/** Polls every 30 seconds and toasts anything new since the page opened. */
export function Notifications() {
  const [state, setState] = useState<{ items: Note[]; unread: number }>({ items: [], unread: 0 });
  const seen = useRef<Set<string> | null>(null);
  const load = useCallback(async () => {
    const data = await api<{ items: Note[]; unread: number }>("/notifications").catch(() => null);
    if (!data) return;
    if (seen.current) data.items.filter((n) => !n.read && !seen.current!.has(n._id)).forEach((n) => toast(n.title, { description: n.body }));
    seen.current = new Set(data.items.map((n) => n._id));
    setState(data);
  }, []);
  useEffect(() => {
    void load();
    const timer = setInterval(load, 30_000);
    return () => clearInterval(timer);
  }, [load]);

  async function markRead() {
    await api("/notifications/read", { method: "PATCH" }).catch(() => null);
    void load();
  }

  return (
    <Menu
      trigger={
        <button onClick={() => state.unread && void markRead()} aria-label={`Notifications, ${state.unread} unread`} className="relative rounded-box p-2 hover:bg-leaf/10">
          <Bell className="size-5" />
          {state.unread > 0 && <span className="absolute top-0 right-0 grid min-w-4 place-items-center rounded-full bg-deg px-1 text-[10px] font-bold text-white">{state.unread}</span>}
        </button>
      }
    >
      {state.items.length === 0 && <p className="p-3 text-sm text-muted">Booking and payment updates appear here.</p>}
      {state.items.map((n) => (
        <MenuItem key={n._id}>
          <Link href={n.link}>
            <span className="block font-semibold">{n.title}</span>
            <span className="block text-muted">{n.body}</span>
            <span className="block text-xs text-muted">{formatDate(n.createdAt)}</span>
          </Link>
        </MenuItem>
      ))}
    </Menu>
  );
}
