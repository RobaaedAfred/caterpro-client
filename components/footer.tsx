"use client";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { toast } from "sonner";
import { Brand } from "./brand";
import { Button } from "./ui/button";
import { Input } from "./ui/form";

const columns: [string, [string, string][]][] = [
  ["Explore", [["/", "Home"], ["/packages", "Catering services"], ["/register", "Create an account"]]],
  ["Company", [["/about", "About us"], ["/contact", "Contact"], ["/contact?topic=partner", "Become a partner"]]],
];
// Placeholder profile links. Replace them with your real pages.
const social = [[FaFacebookF, "Facebook", "https://facebook.com"], [FaInstagram, "Instagram", "https://instagram.com"], [FaXTwitter, "X", "https://x.com"], [FaLinkedinIn, "LinkedIn", "https://linkedin.com"]] as const;

export function Footer() {
  return (
    <footer className="mt-20 bg-white">
      <div className="deg-band" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr_1.6fr]">
        <div>
          <Brand />
          <p className="mt-3 max-w-xs text-sm text-muted">Catering for weddings, offices and family tables, with the price per plate shown up front.</p>
          <p className="mt-3 text-sm">Uttara, Dhaka<br /><a className="underline" href="mailto:hello@caterpro.test">hello@caterpro.test</a></p>
        </div>
        {columns.map(([title, items]) => (
          <nav key={title} className="grid content-start gap-2 text-sm">
            <p className="font-display text-base font-bold">{title}</p>
            {items.map(([href, text]) => <Link key={href} href={href} className="text-muted hover:text-deg">{text}</Link>)}
          </nav>
        ))}
        <div>
          <p className="font-display font-bold">Newsletter</p>
          <p className="mt-1 text-sm text-muted">New menus and seasonal packages, once a month.</p>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); toast.info("Newsletter sign-up is not open yet."); }}>
            <Input type="email" required placeholder="you@example.com" aria-label="Email address" />
            <Button type="submit" variant="leaf">Subscribe</Button>
          </form>
          <div className="mt-4 flex gap-2">
            {social.map(([Icon, name, href]) => (
              <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="grid size-9 place-items-center rounded-box border border-line text-leaf hover:bg-leaf hover:text-white"><Icon /></a>
            ))}
          </div>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-sm text-muted">© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
    </footer>
  );
}
