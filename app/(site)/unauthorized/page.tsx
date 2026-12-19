import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Unauthorized() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1>You do not have access to that page</h1>
      <p className="mt-3 text-muted">It belongs to a different account type. Log in with an account that has permission, or head back.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Button asChild><Link href="/">Go to homepage</Link></Button>
        <Button asChild variant="outline"><Link href="/dashboard">My dashboard</Link></Button>
      </div>
    </div>
  );
}
