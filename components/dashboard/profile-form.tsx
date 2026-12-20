"use client";
import { useState } from "react";
import { authClient, useUser } from "@/lib/auth-client";
import { useAction } from "@/lib/api";
import { Button } from "../ui/button";
import { Field, Input, Textarea } from "../ui/form";
import { Photo } from "../photo";
import { PageHead, Panel } from "./kit";

export function ProfileForm({ business }: { business?: boolean }) {
  const { user, refetch } = useUser();
  const { busy, run } = useAction();
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  if (!user) return null;

  const check = async (result: Promise<{ error: { message?: string } | null }>) => {
    const { error } = await result;
    if (error) throw new Error(error.message);
  };
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (await run(() => check(authClient.updateUser(body as never)), "Profile saved")) refetch();
  }

  return (
    <>
      <PageHead title="Profile" />
      <form onSubmit={save} className="grid gap-4 xl:grid-cols-2">
        <Panel title="Personal details">
          <div className="grid gap-3">
            <Photo src={user.image} alt={user.name} className="size-20 overflow-hidden rounded-full" />
            <Field label="Name"><Input name="name" defaultValue={user.name} required minLength={2} /></Field>
            <Field label="Email" hint="Your email is your sign-in ID and cannot be changed here."><Input value={user.email} disabled /></Field>
            <Field label="Profile image link"><Input name="image" type="url" defaultValue={user.image ?? ""} placeholder="https://" /></Field>
            <Field label="Contact number"><Input name="phone" type="tel" defaultValue={user.phone ?? ""} /></Field>
            <Field label="Address"><Input name="address" defaultValue={user.address ?? ""} /></Field>
          </div>
        </Panel>
        {business && (
          <Panel title="Business information">
            <div className="grid gap-3">
              <Field label="Business name"><Input name="businessName" defaultValue={user.businessName ?? ""} required /></Field>
              <Field label="Description"><Textarea name="businessDescription" defaultValue={user.businessDescription ?? ""} maxLength={600} /></Field>
              <Field label="Business address"><Input name="businessAddress" defaultValue={user.businessAddress ?? ""} /></Field>
              <Field label="Business image link"><Input name="businessImage" type="url" defaultValue={user.businessImage ?? ""} placeholder="https://" /></Field>
            </div>
          </Panel>
        )}
        <div className="xl:col-span-2"><Button type="submit" loading={busy}>Save profile</Button></div>
      </form>
      <form className="mt-6 max-w-md" onSubmit={async (e) => { e.preventDefault(); if (await run(() => check(authClient.changePassword({ ...pw, revokeOtherSessions: true })), "Password changed")) setPw({ currentPassword: "", newPassword: "" }); }}>
        <Panel title="Change password">
          <div className="grid gap-3">
            <Field label="Current password"><Input type="password" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
            <Field label="New password" hint="8 or more characters with upper case, lower case and a number."><Input type="password" autoComplete="new-password" required minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
            <Button type="submit" variant="outline" loading={busy}>Change password</Button>
          </div>
        </Panel>
      </form>
    </>
  );
}
