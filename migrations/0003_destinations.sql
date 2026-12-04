-- =====================================================
-- RHS TOUR AND TRAVELS
-- MIGRATION 0003
-- DESTINATIONS
-- =====================================================


-- =====================================================
-- DESTINATIONS
-- =====================================================

CREATE TABLE IF NOT EXISTS destinations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  image TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);


-- =====================================================
-- DESTINATION INDEX
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_destinations_active
ON destinations(active);


-- =====================================================
-- CONNECT PACKAGES TO DESTINATIONS
-- =====================================================

ALTER TABLE packages
ADD COLUMN destination_id TEXT;


-- =====================================================
-- CONNECT GALLERY PHOTOS TO DESTINATIONS
-- =====================================================

ALTER TABLE gallery
ADD COLUMN destination_id TEXT;


-- =====================================================
-- PACKAGE DESTINATION INDEX
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_packages_destination
ON packages(destination_id);


-- =====================================================
-- GALLERY DESTINATION INDEX
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_gallery_destination
ON gallery(destination_id);
