"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUp, MapPin, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GoldTicker from "@/components/GoldTicker";
import JewelryCard from "@/components/JewelryCard";
import StoreActions from "@/components/StoreActions";
import { getOrnaments } from "@/lib/database";
import { establishedYear, storeAddress } from "@/lib/store";
import type { Ornament } from "@/lib/types";
import { useGoldPrice } from "@/context/GoldPriceContext";
import { categoryHref, jewelleryCategories as categories } from "@/lib/catalogue";

const collections = [
  { category: "Necklace", title: "Gold Necklaces", image: "necklaces", detail: "Traditional designs for celebrations and special occasions." },
  { category: "Ring", title: "Gold Rings", image: "rings", detail: "Gold bands and rings for everyday wear and special milestones." },
] as const;

const priceLimits = ["25000", "50000", "100000", "200000"];
const purities = ["18", "20", "22", "24"];
const sortOptions = ["newest", "price-low", "price-high", "weight"];
const defaultFilters = { category: "", q: "", purity: "", maxPrice: "", stock: "", sort: "" };
type Filters = typeof defaultFilters;

function readFilters(): Filters {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category") ?? "";
  const purity = params.get("purity") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const sort = params.get("sort") ?? "";

  return {
    category: categories.some(item => item.value === category) ? category : "",
    q: params.get("q") ?? "",
    purity: purities.includes(purity) ? purity : "",
    maxPrice: priceLimits.includes(maxPrice) ? maxPrice : "",
    stock: params.get("stock") === "1" ? "1" : "",
    sort: sortOptions.includes(sort) ? sort : "",
  };
}

export default function CatalogPage() {
  const [ornaments, setOrnaments] = useState<Ornament[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [filters, setFilters] = useState(defaultFilters);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { calculatePrice, loading: priceLoading, rate22k, rate24k, error: rateError } = useGoldPrice();
  const pricesAvailable = !priceLoading && !rateError && (rate22k > 0 || rate24k > 0);

  async function loadCatalog() {
    setLoading(true);
    setLoadFailed(false);
    try {
      setOrnaments(await getOrnaments());
    } catch (error) {
      console.error("Failed to load ornaments:", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadCatalog(); }, []);

  useEffect(() => {
    const syncFilters = () => setFilters(readFilters());
    const handleScroll = () => setShowBackToTop(window.scrollY > 600);
    syncFilters();
    window.addEventListener("popstate", syncFilters);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", syncFilters);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function updateFilters(nextFilters: Filters, jumpToCollection = false) {
    setFilters(nextFilters);
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(nextFilters)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (jumpToCollection) {
      url.hash = "#collection";
      if (url.href !== window.location.href) window.history.pushState(window.history.state, "", url);
      document.getElementById("collection")?.scrollIntoView();
      document.getElementById("collection-title")?.focus({ preventScroll: true });
    } else {
      window.history.replaceState(window.history.state, "", url);
    }
  }

  const search = filters.q.trim().toLowerCase();
  const maxPrice = pricesAvailable && filters.maxPrice ? Number(filters.maxPrice) : null;
  const sortByPrice = pricesAvailable && (filters.sort === "price-low" || filters.sort === "price-high");
  const filtered = ornaments
    .filter(item =>
      (!filters.category || item.category === filters.category) &&
      (!filters.purity || String(item.carats) === filters.purity) &&
      (!filters.stock || item.inStock) &&
      (item.name.toLowerCase().includes(search) || (item.description ?? "").toLowerCase().includes(search))
    )
    .map(item => ({
      item,
      price: maxPrice || sortByPrice
        ? calculatePrice(item.carats, item.weightGrams, item.makingChargePercent)?.estimatedPrice ?? null
        : null,
    }))
    .filter(({ price }) => maxPrice === null || (price !== null && price <= maxPrice))
    .sort((a, b) => {
      if (sortByPrice) {
        if (a.price === null && b.price === null) return 0;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return filters.sort === "price-low" ? a.price - b.price : b.price - a.price;
      }
      if (filters.sort === "weight") return b.item.weightGrams - a.item.weightGrams;
      return new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime();
    });

  const arrivalCutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const arrivals = ornaments
    .filter(item => item.inStock && new Date(item.createdAt).getTime() >= arrivalCutoff)
    .slice(0, 4);

  return (
    <>
      <GoldTicker />
      <Navbar />
      <main className="storefront-home">
        <section className="storefront-hero" aria-labelledby="storefront-title">
          <div className="storefront-hero-inner">
            <div className="storefront-hero-photo">
              <Image
                src="/storefront/necklace-banner.webp"
                alt="Ornate gold necklace and matching earrings on plum fabric"
                fill
                priority
                sizes="(max-width: 767px) 100vw, 68vw"
              />
            </div>
            <div className="storefront-hero-copy">
              <p className="storefront-hero-since">Shete Jewellers · Since {establishedYear}</p>
              <h1 id="storefront-title">Gold for every<br /><em>occasion.</em></h1>
              <p>Handcrafted gold jewellery from Chousala, Beed.</p>
              <div className="storefront-hero-actions">
                <a className="btn btn-primary" href="#shop-by-category">Explore Jewellery <ArrowRight size={17} aria-hidden="true" /></a>
                <Link className="storefront-hero-visit" href="/contact">Visit our store</Link>
              </div>
            </div>
          </div>
        </section>

        <section id="shop-by-category" className="container storefront-section storefront-category-section" aria-labelledby="category-title">
          <h2 id="category-title" className="storefront-heading">Shop by Category</h2>
          <div className="storefront-categories">
            {categories.map(category => {
              return (
                <a
                  className="storefront-category"
                  key={category.value}
                  href={categoryHref(category.value)}
                  onClick={event => {
                    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                    event.preventDefault();
                    updateFilters({ ...defaultFilters, category: category.value }, true);
                  }}
                >
                  <div className="storefront-category-photo">
                    <Image src={`/storefront/${category.image}.webp`} alt="" fill sizes="(max-width: 767px) 32vw, 15vw" />
                  </div>
                  <span>{category.label}</span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="storefront-collections" aria-labelledby="collections-title">
          <div className="container storefront-collections-inner">
            <h2 id="collections-title" className="storefront-heading">Explore the Collections</h2>
            <div className="storefront-collection-grid">
              {collections.map(collection => (
                <a key={collection.category} className="storefront-collection-feature" href={categoryHref(collection.category)}
                  onClick={event => {
                    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                    event.preventDefault();
                    updateFilters({ ...defaultFilters, category: collection.category }, true);
                  }}>
                  <div className="storefront-collection-photo">
                    <Image src={`/storefront/${collection.image}.webp`} alt="" fill sizes="(max-width: 767px) 100vw, 48vw" />
                  </div>
                  <div className="storefront-collection-caption">
                    <div>
                      <h3>{collection.title}</h3>
                      <p>{collection.detail}</p>
                    </div>
                    <ArrowRight size={20} aria-hidden="true" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {arrivals.length > 0 && (
          <section className="container storefront-section" aria-labelledby="arrivals-title">
            <h2 id="arrivals-title" className="storefront-heading">New Arrivals</h2>
            <div className="grid-catalog">
              {arrivals.map(ornament => <JewelryCard key={ornament.id} ornament={ornament} />)}
            </div>
          </section>
        )}

        <section id="collection" className="container storefront-section" aria-labelledby="collection-title">
          <h2 id="collection-title" className="storefront-heading" tabIndex={-1}>Browse Jewellery</h2>
          <div className="filter-bar" aria-label="Jewellery categories">
            <button type="button" className={filters.category ? "filter-chip" : "filter-chip active"} aria-pressed={!filters.category}
              onClick={() => updateFilters({ ...filters, category: "" })}>All</button>
            {categories.map(category => (
              <button key={category.value} type="button" aria-pressed={filters.category === category.value}
                className={filters.category === category.value ? "filter-chip active" : "filter-chip"}
                onClick={() => updateFilters({ ...filters, category: category.value })}>
                {category.label}
              </button>
            ))}
          </div>
          <div className="catalog-controls">
            <div className="search-wrapper">
              <Search size={16} aria-hidden="true" />
              <input id="catalog-search" type="search" aria-label="Search jewellery" placeholder="Search jewellery" className="search-input"
                value={filters.q} onChange={event => updateFilters({ ...filters, q: event.target.value })} />
            </div>
            <div className="select-group">
              <select aria-label="Gold purity" className="input-select" value={filters.purity}
                onChange={event => updateFilters({ ...filters, purity: event.target.value })}>
                <option value="">All Purity</option>
                {purities.map(purity => <option key={purity} value={purity}>{purity}K</option>)}
              </select>
              <select aria-label="Maximum estimated price" className="input-select" value={maxPrice === null ? "" : filters.maxPrice} disabled={!pricesAvailable}
                onChange={event => updateFilters({ ...filters, maxPrice: event.target.value })}>
                <option value="">Any Price</option>
                {priceLimits.map(limit => <option key={limit} value={limit}>Up to ₹{Number(limit).toLocaleString("en-IN")}</option>)}
              </select>
              <select aria-label="Sort jewellery" className="input-select" value={!pricesAvailable && filters.sort.startsWith("price-") ? "" : filters.sort}
                onChange={event => updateFilters({ ...filters, sort: event.target.value })}>
                <option value="">Newest First</option>
                <option value="price-low" disabled={!pricesAvailable}>Price: Low to High</option>
                <option value="price-high" disabled={!pricesAvailable}>Price: High to Low</option>
                <option value="weight">Heaviest First</option>
              </select>
            </div>
            <label className="catalog-stock-filter">
              <input type="checkbox" checked={filters.stock === "1"}
                onChange={event => updateFilters({ ...filters, stock: event.target.checked ? "1" : "" })} />
              In Stock
            </label>
          </div>

          {!loadFailed && <p className="results-count catalog-result-count" role="status">
            {loading ? "Loading jewellery…" : filtered.length + (filtered.length === 1 ? " item" : " items")}
          </p>}
          {loading ? (
            <div className="grid-catalog" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton catalog-placeholder" />)}
            </div>
          ) : loadFailed ? (
            <div className="catalog-empty">
              <p>We couldn&apos;t load the collection.</p>
              <button type="button" className="btn btn-secondary mt-4" onClick={() => void loadCatalog()}>Try Again</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="catalog-empty">
              <p>{ornaments.length > 0 ? "No pieces match these filters." : "There are no pieces in the online catalogue yet."}</p>
              {ornaments.length > 0 && <button type="button" className="btn btn-secondary mt-4"
                onClick={() => updateFilters(defaultFilters)}>Clear Filters</button>}
            </div>
          ) : (
            <div className="grid-catalog">
              {filtered.map(({ item }) => <JewelryCard key={item.id} ornament={item} />)}
            </div>
          )}
        </section>

        <section className="storefront-visit" aria-labelledby="store-title">
          <div className="container storefront-visit-inner">
            <div>
              <MapPin size={25} aria-hidden="true" />
              <h2 id="store-title" className="storefront-heading">Visit Shete Jewellers</h2>
              <p>{storeAddress}</p>
              <p>Monday–Saturday, 8 am–8 pm</p>
            </div>
            <StoreActions />
          </div>
        </section>
      </main>

      <Footer />
      <button
        className={"back-to-top" + (showBackToTop ? " visible" : "")}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        tabIndex={showBackToTop ? 0 : -1}
      >
        <ArrowUp size={20} />
      </button>
    </>
  );
}
