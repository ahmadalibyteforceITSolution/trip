"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isBareAuthPage = pathname === "/agency/login";

  if (isBareAuthPage) {
    return <main className="flex-1 w-full">{children}</main>;
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 w-full pt-20">{children}</main>
      <SiteFooter />
    </>
  );
}
