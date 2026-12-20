"use client";
import { Loaded, PageHead } from "@/components/dashboard/kit";
import { Empty } from "@/components/states";
import { useApi } from "@/lib/api";
import { formatDate, label } from "@/lib/utils";

interface Message { _id: string; name: string; email: string; topic: string; message: string; createdAt: string }

export default function Messages() {
  const state = useApi<Message[]>("/admin/messages");
  return (
    <>
      <PageHead title="Messages and partner applications" />
      <Loaded state={state}>{(rows) => rows.length === 0 ? <Empty title="No messages yet" /> : (
        <ul className="grid gap-3">
          {rows.map((m) => (
            <li key={m._id} className="rounded-box border border-line bg-white p-4">
              <p className="font-semibold">{m.name} <a className="font-normal underline" href={`mailto:${m.email}`}>{m.email}</a></p>
              <p className="text-sm text-muted">{m.topic === "partner" ? "Partner application" : label(m.topic)}, {formatDate(m.createdAt)}</p>
              <p className="mt-2 whitespace-pre-line">{m.message}</p>
            </li>
          ))}
        </ul>
      )}</Loaded>
    </>
  );
}
