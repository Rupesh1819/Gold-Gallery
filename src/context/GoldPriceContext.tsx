"use client";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { supabase } from "@/lib/supabase";
import { GoldRateSettings, PriceCalculation } from "@/lib/types";
import { getGoldRateSettings } from "@/lib/database";
import { estimateOrnamentPrice } from "@/lib/pricing";

interface GoldPriceContextType {
  rate22k: number;
  rate24k: number;
  effectiveRatePerGram: number; // Active 22K rate for backward compatibility
  settings: GoldRateSettings | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refreshRates: () => Promise<void>;
  calculatePrice: (carats: number, weightGrams: number, makingCharge: number) => PriceCalculation | null;
}

const GoldPriceContext = createContext<GoldPriceContextType>({
  rate22k: 0,
  rate24k: 0,
  effectiveRatePerGram: 0,
  settings: null,
  loading: true,
  error: null,
  lastUpdated: null,
  refreshRates: async () => {},
  calculatePrice: () => null,
});

export function GoldPriceProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<GoldRateSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchRates = useCallback(async () => {
    try {
      const sets = await getGoldRateSettings();
      setSettings(sets);
      const updated = sets?.last_updated ? new Date(sets.last_updated) : null;
      setLastUpdated(updated && Number.isFinite(updated.getTime()) ? updated : null);
      setError(sets ? null : "No gold rates have been set");
    } catch (err: unknown) {
      console.error("Failed to fetch gold rate settings:", err);
      const message = err instanceof Error ? err.message : "Failed to load gold rates";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch initial settings and subscribe to Supabase Realtime
  useEffect(() => {
    fetchRates();

    // Polling fallback every 60 seconds
    const pollInterval = setInterval(fetchRates, 60000);

    // Subscribe to realtime changes on the settings table
    const channel = supabase
      .channel("gold-rates-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "settings" },
        () => {
          fetchRates();
        }
      )
      .subscribe();

    return () => {
      clearInterval(pollInterval);
      supabase.removeChannel(channel);
    };
  }, [fetchRates]);

  // Derive explicit 22K and 24K rates
  const rate22k =
    typeof settings?.manual_rate_22k === "number" && settings.manual_rate_22k > 0
      ? settings.manual_rate_22k
      : typeof settings?.manual_rate === "number" && settings.manual_rate > 0
      ? settings.manual_rate
      : 0;

  const rate24k =
    typeof settings?.manual_rate_24k === "number" && settings.manual_rate_24k > 0
      ? settings.manual_rate_24k
      : 0;

  const effectiveRatePerGram = rate22k;

  const calculatePrice = useCallback(
    (carats: number, weightGrams: number, makingCharge: number) =>
      error ? null : estimateOrnamentPrice(rate22k, rate24k, carats, weightGrams, makingCharge),
    [rate22k, rate24k, error]
  );

  return (
    <GoldPriceContext.Provider
      value={{
        rate22k,
        rate24k,
        effectiveRatePerGram,
        settings,
        loading,
        error,
        lastUpdated,
        refreshRates: fetchRates,
        calculatePrice,
      }}
    >
      {children}
    </GoldPriceContext.Provider>
  );
}

export const useGoldPrice = () => useContext(GoldPriceContext);
