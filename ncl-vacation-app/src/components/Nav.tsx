"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/expenses", label: "Expenses" },
  { href: "/bookings", label: "Bookings" },
  { href: "/settlements", label: "Settlements" },
  { href: "/liz", label: "Liz" },
  { href: "/bryce", label: "Bryce" },
  { href: "/settings", label: "Settings" },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`sticky top-0 z-40 bg-navy text-white transition-[box-shadow] ${compact ? "shadow-md" : ""}`}>
      <div className={`mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 transition-[padding] ${compact ? "py-1.5" : "py-4"}`}>
        <p className={`font-bold transition-[font-size] ${compact ? "text-base" : "text-lg"}`}>NCL Vacation Tracker</p>
        <nav className="hidden gap-2 xl:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm ${active ? "bg-teal text-white" : "text-[#d6e4e8]"}`}
                style={active ? { color: "#fff" } : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          className={`inline-flex items-center justify-center rounded-xl transition-[width,height] xl:hidden ${compact ? "h-9 w-9" : "h-11 w-11"}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span className="flex w-5 flex-col gap-1.5" aria-hidden="true">
            <span
              className="block h-0.5 w-full bg-white transition"
              style={open ? { transform: "translateY(8px) rotate(45deg)" } : undefined}
            />
            <span className="block h-0.5 w-full bg-white transition" style={open ? { opacity: 0 } : undefined} />
            <span
              className="block h-0.5 w-full bg-white transition"
              style={open ? { transform: "translateY(-8px) rotate(-45deg)" } : undefined}
            />
          </span>
        </button>
      </div>
      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 bg-navy/40 xl:hidden"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <nav
            id="mobile-nav"
            className="absolute inset-x-0 top-full z-40 border-t border-white/10 bg-navy px-4 py-3 shadow-lg xl:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-1">
              {LINKS.map((link) => {
                const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-xl px-4 py-3 text-base ${active ? "bg-teal font-bold text-white" : "text-[#d6e4e8]"}`}
                    style={active ? { color: "#fff" } : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </>
      ) : null}
    </header>
  );
}
