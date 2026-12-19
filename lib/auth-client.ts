"use client";
import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { SessionUser } from "./types";

export const authClient = createAuthClient({ plugins: [jwtClient()] });

export function useUser() {
  const { data, isPending, refetch } = authClient.useSession();
  return { user: (data?.user ?? null) as SessionUser | null, loading: isPending, refetch };
}
