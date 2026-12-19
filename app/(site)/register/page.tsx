import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { Spinner } from "@/components/states";

export default function Page() {
  return <Suspense fallback={<Spinner />}><AuthForm mode="register" /></Suspense>;
}
