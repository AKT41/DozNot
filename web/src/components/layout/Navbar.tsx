"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileBottomNav } from "./MobileBottomNav";

interface NavbarProps {
  onOpenWaitlist?: () => void;
}

const NAV_ITEMS = [
  {
    href: "/hesaplayici",
    label: "Hesaplayıcı",
    match: (path: string) => path.startsWith("/hesaplayici"),
  },
  {
    href: "/rehber",
    label: "Rehber",
    match: (path: string) => path.startsWith("/rehber"),
  },
  {
    href: "/gizlilik",
    label: "Gizlilik",
    match: (path: string) => path.startsWith("/gizlilik"),
  },
  {
    href: "/#sss",
    label: "SSS",
    match: () => false,
  },
];

export function BrandMark() {
  return (
    <Image
      src="/brand/icon-d-emerald.png"
      alt="DozNot"
      width={225}
      height={256}
      className="h-6 w-auto shrink-0"
    />
  );
}

export function Navbar({ onOpenWaitlist }: NavbarProps) {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-shadow duration-200 bg-bg/92 backdrop-blur-md hairline-b ${
          scrolled ? "shadow-[0_6px_24px_-12px_rgba(20,33,29,0.14)]" : ""
        }`}
      >
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="inline-flex items-center hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
            aria-label="DozNot ana sayfa"
          >
            <Image
              src="/brand/logo-emerald.png"
              alt="DozNot"
              width={908}
              height={200}
              priority
              className="h-[25px] sm:h-[28px] w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Ana menü"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-muted"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`hover:text-ink transition-colors whitespace-nowrap ${
                  item.match(pathname) ? "text-accent font-semibold" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {onOpenWaitlist ? (
              <button
                type="button"
                onClick={onOpenWaitlist}
                className="min-h-[40px] px-5 rounded-full bg-accent text-[#F7F5F0] text-[14px] font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap shadow-accent"
              >
                Erken erişime katıl
              </button>
            ) : (
              <Link
                href="/#fiyat"
                className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-accent text-[#F7F5F0] text-[14px] font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap shadow-accent"
              >
                Erken erişime katıl
              </Link>
            )}
          </div>

          {/* Mobile Ultra-Minimal Right Link (Primary navigation lives in thumb-friendly bottom dock) */}
          <Link
            href="/#sss"
            className="md:hidden inline-flex items-center min-h-[34px] px-3 rounded-full bg-surface hairline-border text-[12.5px] font-semibold text-muted hover:text-ink whitespace-nowrap"
          >
            SSS
          </Link>
        </div>
      </header>

      <MobileBottomNav onOpenWaitlist={onOpenWaitlist} />
    </>
  );
}
