CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER,
  old_price INTEGER,
  tag TEXT,
  image TEXT NOT NULL,
  description TEXT NOT NULL,
  price_label TEXT DEFAULT 'From',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image TEXT NOT NULL,
  caption TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_packages_active
ON packages(active);

CREATE INDEX IF NOT EXISTS idx_gallery_created_at
ON gallery(created_at);
