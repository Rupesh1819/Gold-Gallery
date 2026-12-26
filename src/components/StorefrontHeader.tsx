import Image from "next/image";
import Link from "next/link";
import { MapPin, Menu, Search } from "lucide-react";
import { categoryHref, jewelleryCategories } from "@/lib/catalogue";
import logo from "../../public/logo.png";

export default function StorefrontHeader() {
  return (
    <header className="store-header">
      <div className="container store-masthead">
        <div className="store-masthead-start">
          <details className="store-mobile-menu">
            <summary aria-label="Browse menu"><Menu size={23} aria-hidden="true" /></summary>
            <nav aria-label="Mobile navigation" onClick={event => {
              if (event.target instanceof Element && event.target.closest("a")) {
                event.currentTarget.closest("details")?.removeAttribute("open");
              }
            }}>
              <Link href="/">Home</Link>
              <a href="/#shop-by-category">Shop by Category</a>
              <Link href="/about">Our Story</Link>
              <Link href="/contact">Visit Our Store</Link>
              <Link href="/admin">Admin</Link>
            </nav>
          </details>
          <Link className="store-story-link" href="/about">Our Story</Link>
        </div>
        <Link href="/" className="store-mark">
          <Image src={logo} alt="Shete Jewellers" width={152} height={67} priority />
        </Link>
        <div className="store-masthead-actions">
          <a href="/#catalog-search" aria-label="Search Jewellery"><Search size={19} aria-hidden="true" /><span>Search</span></a>
          <Link href="/contact" aria-label="Visit Our Store"><MapPin size={19} aria-hidden="true" /><span>Visit Us</span></Link>
        </div>
      </div>
      <nav className="store-category-nav" aria-label="Shop by category">
        <div className="container store-category-links">
          <a href="/#collection">All Jewellery</a>
          {jewelleryCategories.map(category => (
            <a key={category.value} href={categoryHref(category.value)}>{category.label}</a>
          ))}
        </div>
      </nav>
    </header>
  );
}
