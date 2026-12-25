export const storeAddress = "Near Mahadev Mandir, Chousala, Beed, Maharashtra, India";
export const storeEmail = "info@shetejewellers.com";
export const establishedYear = 1990;

const configuredPhone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/[\s()+-]/g, "");
export const storePhone = /^[1-9]\d{7,14}$/.test(configuredPhone) ? `+${configuredPhone}` : null;

export function getWhatsAppUrl(message?: string): string | null {
  if (!storePhone) return null;
  const url = new URL(`https://wa.me/${configuredPhone}`);
  if (message) url.searchParams.set("text", message);
  return url.href;
}

const directions = new URL("https://www.google.com/maps/dir/");
directions.searchParams.set("api", "1");
directions.searchParams.set("destination", `Shete Jewellers, ${storeAddress}`);
const placeId = process.env.NEXT_PUBLIC_STORE_MAPS_PLACE_ID?.trim();
if (placeId) directions.searchParams.set("destination_place_id", placeId);

export const storeDirectionsUrl = directions.href;
