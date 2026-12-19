"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "./auth-client";

let cached: { token: string; expires: number } | null = null;
export const clearToken = () => { cached = null; };

/** Short-lived JWT from Better Auth, refreshed a minute before it expires. */
async function getToken() {
  if (cached && cached.expires - 60_000 > Date.now()) return cached.token;
  const { data } = await authClient.token();
  if (!data?.token) return null;
  const payload = JSON.parse(atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  cached = { token: data.token, expires: payload.exp * 1000 };
  return data.token;
}

export async function api<T = unknown>(path: string, options: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.auth !== false) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  }).catch(() => { throw new Error("You appear to be offline. Check your connection."); });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message ?? "The server did not respond. Try again.");
  return data as T;
}

/** GET with loading, error and reload. Pass null to skip. */
export function useApi<T>(path: string | null, auth = true) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    setState((s) => ({ ...s, loading: true, error: undefined }));
    api<T>(path, { auth }).then(
      (data) => live && setState({ data, loading: false }),
      (error: Error) => live && setState({ error: error.message, loading: false }),
    );
    return () => { live = false; };
  }, [path, auth, version]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}

/** Runs a mutation with a success or failure toast. Returns true when it worked. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (task: () => Promise<unknown>, success?: string) => {
    setBusy(true);
    try {
      await task();
      if (success) toast.success(success);
      return true;
    } catch (error) {
      toast.error((error as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, run };
}
