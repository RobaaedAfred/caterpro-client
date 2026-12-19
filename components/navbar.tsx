"use client";
import { Menu as Burger, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useUser } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { Notifications } from "./notifications";
import { Button } from "./ui/button";
import { UserMenu } from "./user-menu";

const links = [["/", "Home"], ["/packages", "Catering Services"], ["/about", "About Us"], ["/contact", "Contact"]];

export function Navbar() {
  const pathname = usePathname();
  const { user, loading } = useUser();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <>
      {links.map(([href, text]) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
          className={cn("rounded-box px-3 py-2 text-sm font-semibold hover:bg-leaf/10", pathname === href && "text-deg")}>
          {text}
        </Link>
      ))}
      {user && <Link href="/dashboard" className="rounded-box px-3 py-2 text-sm font-semibold hover:bg-leaf/10">Dashboard</Link>}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Brand />
        <nav className="hidden items-center gap-1 md:flex">{nav}</nav>
        <div className="flex items-center gap-2">
          {loading ? <span className="size-9 animate-pulse rounded-full bg-line" /> : user ? (
            <><Notifications /><UserMenu user={user} /></>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link href="/login">Log in</Link></Button>
              <Button asChild size="sm"><Link href="/register">Register</Link></Button>
            </>
          )}
          <button className="rounded-box p-2 md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
            {open ? <X /> : <Burger />}
          </button>
        </div>
      </div>
      {open && <nav className="grid gap-1 border-t border-line px-4 py-3 md:hidden">{nav}</nav>}
    </header>
  );
}
