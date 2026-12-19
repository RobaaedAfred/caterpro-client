"use client";
import { ErrorState } from "@/components/states";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <main className="mx-auto max-w-lg px-4 py-24"><ErrorState message="This page hit an unexpected problem." retry={reset} /></main>;
}
