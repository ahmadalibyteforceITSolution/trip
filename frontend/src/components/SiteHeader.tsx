"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "Storefronts" },
  { href: "/c/maya-patel", label: "Maya Patel" },
  { href: "/c/sam-brooks", label: "Sam Brooks" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-20 bg-white/95 backdrop-blur-md border-b border-[#C9DDF0]">
      <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link href="/" className="group flex flex-col leading-none">
          <span className="font-display text-2xl text-[#0A1D37] tracking-tight">
            Trip<span className="text-[#1E74C6]">Jodo</span>
          </span>
          <span className="text-[9px] font-medium uppercase tracking-[0.26em] text-[#4E6785] mt-1">
            Storefronts &middot; V3.0
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  active ? "text-[#0A1D37]" : "text-[#4E6785] hover:text-[#0A1D37]"
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#155A9C] transition-transform origin-left ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/agency"
            className="tecture-btn-gold px-5 py-2.5 inline-flex items-center justify-center whitespace-nowrap"
          >
            Agency Workspace
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden w-10 h-10 rounded-full border border-[#5EB8F5] bg-[#F2F7FC] flex items-center justify-center text-[#0A1D37]"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-b border-[#C9DDF0] shadow-lg px-4 py-5 space-y-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0A1D37] border-b border-[#C9DDF0]/60"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/agency"
            onClick={() => setOpen(false)}
            className="tecture-btn-gold w-full py-3 inline-flex items-center justify-center mt-2"
          >
            Agency Workspace
          </Link>
        </div>
      )}
    </header>
  );
}
