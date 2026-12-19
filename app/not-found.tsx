import Link from "next/link";
import { Mark } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <Mark className="mx-auto size-16 text-leaf" />
        <h1 className="mt-4">This page is not on the menu</h1>
        <p className="mt-2 text-muted">Error 404. The link may be old or mistyped.</p>
        <Button asChild className="mt-6"><Link href="/">Go to homepage</Link></Button>
      </div>
    </main>
  );
}
