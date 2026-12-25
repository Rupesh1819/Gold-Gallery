# Gold Gallery

The storefront uses `NEXT_PUBLIC_WHATSAPP_NUMBER` for WhatsApp and phone links. Set it to the store number with its country code.

Set `NEXT_PUBLIC_STORE_MAPS_PLACE_ID` to the store's Google Maps Place ID to route visitors to the exact pin. Without it, Directions uses the published store address in Chousala, Beed. Rebuild the site after changing either setting.

Apply `supabase/migrations/20261225_add_ornament_gallery_photos.sql` before uploading additional product photos in the admin panel. Existing products keep their primary photo.
