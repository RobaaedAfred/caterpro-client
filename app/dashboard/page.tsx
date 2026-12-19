"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Spinner } from "@/components/states";
import { useUser } from "@/lib/auth-client";

export default function DashboardIndex() {
  const { user } = useUser();
  const router = useRouter();
  useEffect(() => { if (user) router.replace(`/dashboard/${user.role ?? "customer"}`); }, [user, router]);
  return <Spinner text="Opening your dashboard" />;
}
