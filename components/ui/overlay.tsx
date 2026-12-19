"use client";
import { X } from "lucide-react";
import { AlertDialog, Dialog as D, DropdownMenu } from "radix-ui";
import { useState, type ReactNode } from "react";
import { Button } from "./button";

export function Dialog({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (v: boolean) => void; title: string; children: ReactNode }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-ink/50" />
        <D.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(94vw,44rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-box bg-white p-5 shadow-xl">
          <div className="mb-4 flex items-start justify-between gap-4">
            <D.Title className="font-display text-xl font-bold">{title}</D.Title>
            <D.Close className="rounded-box p-1 hover:bg-leaf/10" aria-label="Close"><X className="size-5" /></D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

/** Asks before anything destructive or hard to reverse. */
export function Confirm({ trigger, title, description, action, onConfirm }: { trigger: ReactNode; title: string; description: string; action: string; onConfirm: () => unknown }) {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-ink/50" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-box bg-white p-5 shadow-xl">
          <AlertDialog.Title className="font-display text-lg font-bold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-muted">{description}</AlertDialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <AlertDialog.Cancel asChild><Button variant="outline">Go back</Button></AlertDialog.Cancel>
            <Button onClick={() => { setOpen(false); void onConfirm(); }}>{action}</Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

export function Menu({ trigger, children }: { trigger: ReactNode; children: ReactNode }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-50 max-h-96 w-64 overflow-y-auto rounded-box border border-line bg-white p-1 shadow-lg">
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
export const MenuItem = ({ children, onSelect }: { children: ReactNode; onSelect?: () => void }) => (
  <DropdownMenu.Item asChild={!onSelect} onSelect={onSelect} className="block cursor-pointer rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-leaf/10">
    {children}
  </DropdownMenu.Item>
);
