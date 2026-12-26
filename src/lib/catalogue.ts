import type { Ornament } from "./types";

export const jewelleryCategories = [
  { value: "Necklace", label: "Necklaces", image: "necklaces" },
  { value: "Earring", label: "Earrings", image: "earrings" },
  { value: "Ring", label: "Rings", image: "rings" },
  { value: "Bangle", label: "Bangles", image: "bangles" },
  { value: "Pendant", label: "Pendants", image: "pendants" },
  { value: "Bracelet", label: "Bracelets", image: "bracelets" },
] as const satisfies ReadonlyArray<{ value: Ornament["category"]; label: string; image: string }>;

export const categoryHref = (category: Ornament["category"]) => `/?category=${category}#collection`;
