import Image from "next/image";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { categoryHref, jewelleryCategories } from "@/lib/catalogue";
import logo from "../../public/logo.png";
import MobileBottomNav from "@/components/MobileBottomNav";

export default function StorefrontHeader() {
  return (
    <>
    <header className="store-header">
      <div className="container store-masthead">
        <div className="store-masthead-start">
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
    <MobileBottomNav />
    </>
  );
}
