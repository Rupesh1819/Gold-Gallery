"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, MapPin, Search, Shapes } from "lucide-react";

const items = [
  { label: "Home", href: "/", icon: House, key: "home" },
  { label: "Shop", href: "/#shop-by-category", icon: Shapes, key: "shop" },
  { label: "Search", href: "/#catalog-search", icon: Search, key: "search" },
  { label: "Visit", href: "/contact", icon: MapPin, key: "visit" },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [active, setActive] = useState(pathname === "/contact" ? "visit" : "home");

  useEffect(() => {
    setActive(pathname === "/contact" ? "visit" : "home");
  }, [pathname]);

  return (
    <nav className="storefront-mobile-nav" aria-label="Main navigation">
      {items.map(({ label, href, icon: Icon, key }) => (
        <Link
          key={key}
          href={href}
          className={active === key ? "is-active" : undefined}
          aria-current={active === key ? "page" : undefined}
          onClick={() => setActive(key)}
        >
          <Icon size={21} strokeWidth={active === key ? 2.1 : 1.7} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
