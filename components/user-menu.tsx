"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import type { SessionUser } from "@/lib/types";
import { Photo } from "./photo";
import { Menu, MenuItem } from "./ui/overlay";

export function useLogout() {
  const router = useRouter();
  return async () => {
    const { error } = await authClient.signOut();
    if (error) return void toast.error("Could not log out. Try again.");
    clearToken();
    toast.success("Logged out");
    router.replace("/");
  };
}

export function UserMenu({ user }: { user: SessionUser }) {
  const logout = useLogout();
  return (
    <Menu trigger={<button aria-label="Account menu" className="rounded-full"><Photo src={user.image} alt={user.name} className="size-9 overflow-hidden rounded-full" /></button>}>
      <p className="truncate px-3 py-2 text-sm font-semibold">{user.name}</p>
      <MenuItem><Link href="/dashboard">Dashboard</Link></MenuItem>
      <MenuItem><Link href={`/dashboard/${user.role ?? "customer"}${user.role === "admin" ? "" : "/profile"}`}>{user.role === "admin" ? "Overview" : "Profile"}</Link></MenuItem>
      <MenuItem onSelect={logout}>Log out</MenuItem>
    </Menu>
  );
}
