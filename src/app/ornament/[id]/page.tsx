"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Ornament } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GoldTicker from "@/components/GoldTicker";
import JewelryCard from "@/components/JewelryCard";
import { useGoldPrice } from "@/context/GoldPriceContext";
import { useToast } from "@/context/ToastContext";
import { formatRupees } from "@/lib/pricing";
import { getWhatsAppUrl, storeDirectionsUrl } from "@/lib/store";
import { Share2, Link2, MessageCircle, Navigation } from "lucide-react";

export default function OrnamentDetailPage() {
  const { id } = useParams() as { id: string };
  const [ornament, setOrnament] = useState<Ornament | null>(null);
  const [related, setRelated] = useState<Ornament[]>([]);
  const [loading, setLoading] = useState(true);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [zoomedImage, setZoomedImage] = useState(false);
  const { calculatePrice, loading: priceLoading } = useGoldPrice();
  const { showToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setOrnament(null);
    setRelated([]);
    setPhotoIndex(0);
    setZoomedImage(false);

    async function fetchOrnament() {
      const { data, error } = await supabase
        .from("ornaments")
        .select("*")
        .eq("id", id)
        .single();

      if (cancelled) return;
      setLoading(false);
      if (error || !data) return;
      setOrnament(data as Ornament);

      const { data: relData } = await supabase
        .from("ornaments")
        .select("*")
        .eq("category", data.category)
        .neq("id", id)
        .limit(4);
      if (!cancelled && relData) setRelated(relData as Ornament[]);
    }
    void fetchOrnament();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!zoomedImage) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setZoomedImage(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [zoomedImage]);

  // Set dynamic page title
  useEffect(() => {
    if (ornament) {
      document.title = `${ornament.name} — Shete Jewellers`;
    }
    return () => { document.title = "Shete Jewellers — Luxury Handcrafted Gold Jewelry"; };
  }, [ornament]);

  if (loading || (ornament && ornament.id !== id)) {
    return (
      <>
        <GoldTicker />
        <Navbar />
        <main className="container section">
          <div className="detail-grid">
            <div className="skeleton" style={{ aspectRatio: "3/4" }}></div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="skeleton" style={{ height: "14px", width: "40%" }}></div>
              <div className="skeleton" style={{ height: "48px", width: "80%" }}></div>
              <div className="skeleton" style={{ height: "48px", width: "50%" }}></div>
              <div className="skeleton" style={{ height: "120px", width: "100%" }}></div>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (!ornament) {
    return (
      <>
        <GoldTicker />
        <Navbar />
        <main className="container section" style={{ textAlign: "center", padding: "120px 24px" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>💎</div>
          <h2 className="text-headline-md mb-4">Ornament not found</h2>
          <Link href="/" className="btn btn-secondary">Back to Collection</Link>
        </main>
        <Footer />
      </>
    );
  }

  const priceCalc = priceLoading ? null : calculatePrice(ornament.carats, ornament.weightGrams, ornament.makingChargePercent);
  const photos = [ornament.imageUrl, ...(ornament.galleryImageUrls ?? [])];
  const activePhoto = photos[photoIndex] ?? ornament.imageUrl;
  const whatsappUrl = getWhatsAppUrl([
    `Hi, I'm interested in ${ornament.name} (${ornament.carats}K, ${ornament.weightGrams} g).`,
    priceCalc
      ? `I saw an estimate of ${formatRupees(priceCalc.estimatedPrice)}. Could you confirm the current price?`
      : "Could you share the current price?",
    new URL(`/ornament/${encodeURIComponent(ornament.id)}`, window.location.origin).href,
  ].join("\n"));

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link copied to clipboard!", "success");
    } catch {
      showToast("Failed to copy link", "error");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: ornament.name, text: `Check out ${ornament.name} at Shete Jewellers`, url: window.location.href });
      } catch { /* user cancelled */ }
    } else {
      handleCopyLink();
    }
  };

  return (
    <>
      <GoldTicker />
      <Navbar />

      <main className="storefront-product" style={{ paddingTop: "var(--space-12)", paddingBottom: "var(--space-16)" }}>
        <div className="container">
          {/* Breadcrumb */}
          <nav className="text-label-sm text-muted mb-8" style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
            <Link href="/" style={{ color: "var(--color-outline)" }}>Collection</Link>
            <span>/</span>
            <span style={{ color: "var(--color-primary)" }}>{ornament.name}</span>
          </nav>

          <div className="detail-grid">
            {/* LEFT: Image */}
            <div>
              <button type="button" className="product-photo" aria-label={`Zoom photo of ${ornament.name}`} onClick={() => setZoomedImage(true)}>
                <Image
                  src={activePhoto}
                  alt={ornament.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                  priority={photoIndex === 0}
                />
                <span className="product-photo-badges">
                  {ornament.isLimitedEdition && <span className="status-chip limited">Limited Edition</span>}
                  {!ornament.inStock && <span className="status-chip out-of-stock">Out of Stock</span>}
                </span>
              </button>
              {photos.length > 1 && (
                <div className="product-gallery-thumbs" role="group" aria-label="Product photos">
                  {photos.map((src, index) => (
                    <button type="button" key={`${src}-${index}`} aria-label={`Show photo ${index + 1}`}
                      aria-pressed={index === photoIndex} onClick={() => setPhotoIndex(index)}>
                      <Image src={src} alt="" width={72} height={72} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: Details */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)", paddingTop: "var(--space-4)" }}>
              <div className="text-label-sm text-muted" style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
                <span>{ornament.category}</span>
                <span style={{ color: "var(--color-gold)" }}>◆</span>
                <span>{ornament.carats}K Gold</span>
                <span style={{ color: "var(--color-gold)" }}>◆</span>
                <span>{ornament.weightGrams}g</span>
              </div>

              <h1 className="storefront-heading">{ornament.name}</h1>

              {/* Price */}
              <div style={{ padding: "var(--space-4) 0", borderTop: "var(--border-hairline)", borderBottom: "var(--border-hairline)" }}>
                {priceLoading ? (
                  <span className="skeleton" style={{ width: "180px", height: "48px", display: "inline-block" }}></span>
                ) : priceCalc ? (
                  <div className="product-estimated-price">
                    <span>{formatRupees(priceCalc.estimatedPrice)}</span>
                    <span className="text-label-sm text-muted">Estimated</span>
                  </div>
                ) : <p className="text-headline-md">Ask for today&apos;s price</p>}
              </div>

              <div className="product-contact-actions">
                {whatsappUrl && (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="whatsapp-btn">
                    <MessageCircle size={19} aria-hidden="true" /> Ask on WhatsApp
                  </a>
                )}
                <a className="btn btn-secondary" href={storeDirectionsUrl} target="_blank" rel="noopener noreferrer">
                  <Navigation size={15} aria-hidden="true" /> Get Directions
                </a>
              </div>

              <p className="text-body-lg text-muted" style={{ whiteSpace: "pre-line", lineHeight: "1.7" }}>
                {ornament.description}
              </p>

              <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
                <span className={`status-chip ${ornament.inStock ? "" : "out-of-stock"}`}>
                  {ornament.inStock ? "In Stock" : "Out of Stock"}
                </span>
              </div>

              {priceCalc && (
                <section className="product-price-breakdown" aria-labelledby="price-breakdown">
                  <h2 id="price-breakdown" className="text-label-lg mb-4">Estimated price breakdown</h2>
                  <dl>
                    {[
                      { label: `${ornament.carats}K gold rate`, value: `${formatRupees(priceCalc.effectiveRate)} / g` },
                      { label: "Weight", value: `${ornament.weightGrams} g` },
                      { label: "Gold value", value: formatRupees(priceCalc.goldValue) },
                      { label: `Making charges (${ornament.makingChargePercent}%)`, value: formatRupees(priceCalc.makingCharge) },
                      { label: "Estimate adjustment", value: formatRupees(priceCalc.adjustment) },
                      { label: "Estimated total (rounded)", value: formatRupees(priceCalc.estimatedPrice) },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {/* Share actions */}
              <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
                <button className="share-btn" onClick={handleShare} title="Share">
                  <Share2 size={16} /> Share
                </button>
                <button className="share-btn" onClick={handleCopyLink} title="Copy Link">
                  <Link2 size={16} /> Copy Link
                </button>
              </div>
            </div>
          </div>

          {/* Related Items */}
          {related.length > 0 && (
            <section className="related-section">
              <h2 className="text-headline-md mb-8">You May Also Like</h2>
              <div className="grid-catalog">
                {related.map((item) => (
                  <JewelryCard key={item.id} ornament={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Image Zoom */}
      {zoomedImage && (
        <div className="image-zoom-overlay" onClick={() => setZoomedImage(false)}>
          <div style={{ position: "relative", width: "90vw", height: "90vh" }}>
            <Image
              src={activePhoto}
              alt={ornament.name}
              fill
              sizes="90vw"
              style={{ objectFit: "contain" }}
              priority
            />
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
