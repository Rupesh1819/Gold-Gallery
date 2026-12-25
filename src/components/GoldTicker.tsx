"use client";
import { useGoldPrice } from "@/context/GoldPriceContext";
import { formatRupees } from "@/lib/pricing";

const rateDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default function GoldTicker() {
  const { rate22k, rate24k, loading, error, lastUpdated } = useGoldPrice();

  return (
    <section className="gold-rate-bar" aria-label="Store gold rates">
      <div className="container gold-rate-content" role="status">
        <span className="gold-rate-title">Store gold rates</span>
        {loading ? <span>Loading rates…</span> : error ? <span>Ask in store for today&apos;s rates</span> : (
          <>
            <div className="gold-rate-values">
              <span><strong>22K</strong> {rate22k > 0 ? formatRupees(rate22k) + "/g" : "Pending"}</span>
              <span><strong>24K</strong> {rate24k > 0 ? formatRupees(rate24k) + "/g" : "Pending"}</span>
            </div>
            {lastUpdated && <time dateTime={lastUpdated.toISOString()} className="gold-rate-time">
              Updated {rateDate.format(lastUpdated)} IST
            </time>}
          </>
        )}
      </div>
    </section>
  );
}
