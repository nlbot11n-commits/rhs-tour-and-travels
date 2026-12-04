-- =====================================================
-- RHS TOUR AND TRAVELS
-- MIGRATION 0004
-- RECEIPT CUSTOMIZATION
-- =====================================================

CREATE TABLE IF NOT EXISTS receipt_customizations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id TEXT NOT NULL UNIQUE,
  receipt_title TEXT NOT NULL DEFAULT 'Payment Confirmed!',
  receipt_subtitle TEXT NOT NULL DEFAULT 'Your booking is confirmed and payment has been received.',
  tagline TEXT NOT NULL DEFAULT 'Explore • Travel • Discover',
  thank_you_title TEXT NOT NULL DEFAULT 'Thank you for choosing RHS TOUR & TRAVELS!',
  thank_you_message TEXT NOT NULL DEFAULT 'We appreciate your trust in us. We look forward to serving you on your journey.',
  custom_note TEXT NOT NULL DEFAULT '',
  terms TEXT NOT NULL DEFAULT '',
  footer_name TEXT NOT NULL DEFAULT 'RHS TOUR & TRAVELS',
  footer_tagline TEXT NOT NULL DEFAULT 'Explore • Travel • Discover',
  show_email INTEGER NOT NULL DEFAULT 1,
  show_payment INTEGER NOT NULL DEFAULT 1,
  show_reference INTEGER NOT NULL DEFAULT 1,
  show_amounts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_receipt_customizations_booking
ON receipt_customizations(booking_id);
