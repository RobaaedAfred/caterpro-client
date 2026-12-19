"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { Button } from "./ui/button";
import { Field, Input } from "./ui/form";

const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
const demoAdminPassword = process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD;
const QUICK = [
  ["Customer", "customer@caterpro.test", demoPassword],
  ["Manager", "manager@caterpro.test", demoPassword],
  ["Admin", "admin@caterpro.test", demoAdminPassword],
] as const;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const params = useSearchParams();
  const requested = params.get("next");
  // Only same-site paths, to avoid open redirects.
  const next = requested?.startsWith("/") && !requested.startsWith("//") && !requested.startsWith("/\\") ? requested : "/dashboard";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(params.get("error") ? "Google sign-in did not finish. Try again." : "");
  const register = mode === "register";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setError("");
    if (register && !(/[a-z]/.test(f.password) && /[A-Z]/.test(f.password) && /\d/.test(f.password))) {
      return setError("Password needs an uppercase letter, a lowercase letter and a number.");
    }
    if (register && f.password !== f.confirm) return setError("The two passwords do not match.");
    setBusy(true);
    const result = register
      ? await authClient.signUp.email({ name: f.name, email: f.email, password: f.password, image: f.image || undefined, phone: f.phone || undefined } as Parameters<typeof authClient.signUp.email>[0])
      : await authClient.signIn.email({ email: f.email, password: f.password });
    if (result.error) {
      setBusy(false);
      return setError(result.error.message ?? "Something went wrong. Try again.");
    }
    clearToken();
    toast.success(register ? "Account created" : "Logged in");
    window.location.assign(next);
  }

  async function quickLogin(email: string, password: string) {
    setBusy(true);
    setError("");
    const { error } = await authClient.signIn.email({ email, password });
    if (error) { setBusy(false); return setError(error.message ?? "Quick login failed. Has the database been seeded?"); }
    clearToken();
    toast.success("Logged in");
    window.location.assign(next);
  }

  async function google() {
    setBusy(true);
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: "/login?error=google" });
    if (error) { setBusy(false); setError(error.message ?? "Google sign-in is unavailable."); }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1>{register ? "Create your account" : "Log in"}</h1>
      <Button variant="outline" size="lg" className="mt-6 w-full" onClick={google} disabled={busy}><FcGoogle /> Continue with Google</Button>
      <p className="my-4 text-center text-sm text-muted">or use your email</p>
      <form onSubmit={submit} className="grid gap-4">
        {register && <Field label="Full name"><Input name="name" required minLength={2} autoComplete="name" /></Field>}
        <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
        {register && <Field label="Phone (optional)"><Input name="phone" type="tel" autoComplete="tel" /></Field>}
        {register && <Field label="Profile image link (optional)"><Input name="image" type="url" placeholder="https://" /></Field>}
        <Field label="Password" hint={register ? "8 or more characters with upper case, lower case and a number." : undefined}>
          <Input name="password" type="password" required minLength={register ? 8 : 1} autoComplete={register ? "new-password" : "current-password"} />
        </Field>
        {register && <Field label="Confirm password"><Input name="confirm" type="password" required autoComplete="new-password" /></Field>}
        {error && <p role="alert" className="text-sm font-semibold text-deg">{error}</p>}
        <Button type="submit" size="lg" loading={busy}>{register ? "Create account" : "Log in"}</Button>
      </form>
      {!register && demoPassword && (
        <div className="mt-6 rounded-box border border-dashed border-leaf/40 bg-white p-4">
          <p className="text-sm font-semibold">Quick login (demo accounts)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK.filter(([, , pw]) => pw).map(([name, email, pw]) => (
              <Button key={name} variant="outline" size="sm" disabled={busy} onClick={() => quickLogin(email, pw!)}>{name}</Button>
            ))}
          </div>
        </div>
      )}
      <p className="mt-4 text-sm">
        {register ? "Already registered?" : "New to CaterPro?"}{" "}
        <Link className="font-semibold text-deg underline" href={register ? "/login" : "/register"}>{register ? "Log in" : "Register"}</Link>
      </p>
    </div>
  );
}
