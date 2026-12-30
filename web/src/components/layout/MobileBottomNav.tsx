"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calculator,
  Home,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

interface MobileBottomNavProps {
  onOpenWaitlist?: () => void;
}

export function MobileBottomNav({ onOpenWaitlist }: MobileBottomNavProps) {
  const pathname = usePathname() || "/";

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isHome = pathname === "/";
  const isCalc = pathname.startsWith("/hesaplayici");
  const isGuide = pathname.startsWith("/rehber");
  const isPrivacy = pathname.startsWith("/gizlilik");

  const navItems = [
    { href: "/", label: "Ana Sayfa", icon: Home, active: isHome },
    { href: "/hesaplayici", label: "Hesapla", icon: Calculator, active: isCalc },
    null, // Center primary CTA slot
    { href: "/rehber", label: "Rehber", icon: BookOpen, active: isGuide },
    { href: "/gizlilik", label: "Gizlilik", icon: ShieldCheck, active: isPrivacy },
  ];

  return (
    <nav
      aria-label="Mobil alt menü"
      className="md:hidden fixed left-3 right-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 rounded-[24px] bg-[#EFECE4]/95 backdrop-blur-xl border border-ink/12 shadow-[0_14px_38px_-12px_rgba(16,29,25,0.28),0_2px_8px_rgba(16,29,25,0.06)] px-1.5 py-1.5"
    >
      <div className="grid grid-cols-5 items-center gap-1">
        {navItems.map((item) => {
          if (!item) {
            return onOpenWaitlist ? (
              <button
                key="cta-join"
                type="button"
                onClick={onOpenWaitlist}
                aria-label="Erken erişime katıl"
                className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-[18px] bg-accent text-[#F7F5F0] text-[10.5px] font-bold shadow-accent active:scale-[0.96] transition-transform whitespace-nowrap"
              >
                <UserPlus className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden="true" />
                <span>Katıl</span>
              </button>
            ) : (
              <Link
                key="cta-join"
                href="/#fiyat"
                aria-label="Erken erişime katıl"
                className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-[18px] bg-accent text-[#F7F5F0] text-[10.5px] font-bold shadow-accent active:scale-[0.96] transition-transform whitespace-nowrap"
              >
                <UserPlus className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden="true" />
                <span>Katıl</span>
              </Link>
            );
          }

          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-[18px] text-[10.5px] transition-all whitespace-nowrap ${
                item.active
                  ? "bg-white text-accent font-bold shadow-[0_2px_8px_rgba(20,33,29,0.08)]"
                  : "text-muted font-medium hover:text-ink active:bg-surface-tinted/70"
              }`}
            >
              <Icon
                className="h-[18px] w-[18px]"
                strokeWidth={item.active ? 2.2 : 1.7}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
