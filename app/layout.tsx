"use client";
import { CalendarDays, FolderTree, Inbox, LayoutDashboard, LogOut, Menu as Burger, Package, Receipt, ShoppingBag, UserRound, Users, Utensils, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import { Notifications } from "@/components/notifications";
import { Photo } from "@/components/photo";
import { Spinner } from "@/components/states";
import { Menu, MenuItem } from "@/components/ui/overlay";
import { useLogout } from "@/components/user-menu";
import { useUser } from "@/lib/auth-client";
import { cn, label } from "@/lib/utils";

const NAV = {
  customer: [["", "Overview", LayoutDashboard], ["/packages", "Explore packages", Utensils], ["/bookings", "My bookings", ShoppingBag], ["/profile", "Profile", UserRound]],
  manager: [["", "Overview", LayoutDashboard], ["/packages", "Packages", Package], ["/bookings", "Booking requests", Inbox], ["/events", "Events", CalendarDays], ["/payments", "Payments", Receipt], ["/profile", "Profile", UserRound]],
  admin: [["", "Overview", LayoutDashboard], ["/managers", "Catering managers", Users], ["/customers", "Customers", UserRound], ["/packages", "Packages", Package], ["/categories", "Categories", FolderTree], ["/bookings", "Bookings", CalendarDays], ["/transactions", "Transactions", Receipt], ["/messages", "Messages", Inbox]],
} as const;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const role = user?.role ?? "customer";
  const section = pathname.split("/")[2];
  const allowed = !section || section === role;

  useEffect(() => { setOpen(false); }, [pathname]);
  // Wait for the session before redirecting, so a refresh never bounces a signed-in user.
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (!allowed) router.replace("/unauthorized");
  }, [loading, user, allowed, pathname, router]);

  if (loading || !user || !allowed) return <Spinner text="Checking your session" />;
  const base = `/dashboard/${role}`;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      {open && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-leaf-dark p-3 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full max-lg:invisible")}>
        <div className="flex items-center justify-between">
          <Brand className="px-2 py-2 text-white" />
          <button className="p-2 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
        </div>
        <nav className="mt-4 grid gap-1">
          {NAV[role].map(([path, text, Icon]) => {
            const href = base + path;
            const active = path ? pathname.startsWith(href) : pathname === href;
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}
                className={cn("flex items-center gap-3 rounded-box px-3 py-2 text-sm font-semibold hover:bg-white/10", active && "bg-marigold text-ink hover:bg-marigold")}>
                <Icon className="size-4" /> {text}
              </Link>
            );
          })}
        </nav>
        <button onClick={logout} className="mt-auto flex items-center gap-3 rounded-box px-3 py-2 text-sm font-semibold hover:bg-white/10"><LogOut className="size-4" /> Log out</button>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white px-4">
          <button className="rounded-box p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Burger /></button>
          <p className="font-display font-bold">{label(role)} dashboard</p>
          <div className="ml-auto flex items-center gap-3">
            <Notifications />
            <Menu
              trigger={
                <button aria-label="Account menu" className="flex items-center gap-2 rounded-box p-1 text-left hover:bg-leaf/10">
                  <Photo src={user.image} alt="" className="size-9 overflow-hidden rounded-full" />
                  <span className="hidden text-sm leading-tight sm:block">
                    <span className="block font-semibold">{user.name}</span>
                    <span className="block text-muted">{user.email}</span>
                  </span>
                </button>
              }
            >
              <MenuItem><Link href="/">Home page</Link></MenuItem>
              {role !== "admin" && <MenuItem><Link href={`${base}/profile`}>Profile</Link></MenuItem>}
              <MenuItem onSelect={logout}>Log out</MenuItem>
            </Menu>
          </div>
        </header>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}