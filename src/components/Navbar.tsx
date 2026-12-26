"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useGoldPrice } from "@/context/GoldPriceContext";
import { TrendingUp, Menu, X } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import logo from "../../public/logo.png";

export default function Navbar({ showRateBadge = false }: { showRateBadge?: boolean }) {
  return showRateBadge ? <AdminNavbar /> : <StorefrontHeader />;
}

function AdminNavbar() {
  const { rate22k, rate24k, loading } = useGoldPrice();
  const [mobileOpen, setMobileOpen] = useState(false);

  const priceLabels = [
    rate22k > 0 && `22K: ₹${rate22k.toLocaleString("en-IN")}/g`,
    rate24k > 0 && `24K: ₹${rate24k.toLocaleString("en-IN")}/g`,
  ].filter(Boolean);
  const priceBadgeText = loading ? "Loading rates…" : priceLabels.join(" · ") || "Rates unavailable";

  return (
    <>
      <nav className="navbar">
        <div className="container">
          <div className="navbar-inner">
            {/* Brand */}
            <Link href="/" className="navbar-brand" style={{ display: "flex", alignItems: "center" }}>
              <Image
                src={logo}
                alt="Shete Jewellers"
                width={176}
                height={78}
                className="navbar-logo"
                style={{ objectFit: "contain" }}
                priority
              />
            </Link>

            {/* Desktop Nav Links */}
            <div className="nav-links">
              <Link href="/" className="nav-link">Catalog</Link>
              <Link href="/about" className="nav-link">About</Link>
              <Link href="/contact" className="nav-link">Contact</Link>
              <Link href="/admin" className="nav-link">Admin</Link>
            </div>

            {/* Gold Price Badge */}
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <div className="price-badge">
                <div className="price-dot" />
                <TrendingUp size={12} />
                <span>{priceBadgeText}</span>
              </div>

              {/* Mobile toggle */}
              <button
                className="nav-mobile-toggle"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Full-screen Menu */}
      <div className={`nav-mobile-menu ${mobileOpen ? "open" : ""}`}>
        <button className="nav-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu">
          <X size={28} />
        </button>
        <Link href="/" className="nav-link" onClick={() => setMobileOpen(false)}>Catalog</Link>
        <Link href="/about" className="nav-link" onClick={() => setMobileOpen(false)}>About</Link>
        <Link href="/contact" className="nav-link" onClick={() => setMobileOpen(false)}>Contact</Link>
        <Link href="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>Admin</Link>
        <div className="price-badge" style={{ marginTop: "var(--space-4)" }}>
          <div className="price-dot" />
          <TrendingUp size={12} />
          <span>{priceBadgeText}</span>
        </div>
      </div>
    </>
  );
}
