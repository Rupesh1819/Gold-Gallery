ALTER TABLE public.ornaments
  ADD COLUMN IF NOT EXISTS "galleryImageUrls" text[] NOT NULL DEFAULT '{}'
  CHECK (cardinality("galleryImageUrls") <= 2);
