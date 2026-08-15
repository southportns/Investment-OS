"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Tenant = {
  id: string;
  name: string;
  slug: string;
  role: string;
};

export function DashboardHeader({
  user,
  tenants,
}: {
  user: { name: string; email: string };
  tenants: Tenant[];
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-border bg-white dark:bg-zinc-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold">Investment OS</h1>
          {tenants.length > 0 && (
            <Badge variant="secondary">{tenants[0].name}</Badge>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{user.name}</span>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            退出
          </Button>
        </div>
      </div>
    </header>
  );
}
