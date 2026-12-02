-- Vela database schema (Neon Postgres). Safe to run repeatedly.

CREATE TABLE IF NOT EXISTS stores (
  id          TEXT PRIMARY KEY,               -- e.g. 'mercadona'
  name        TEXT NOT NULL,                  -- e.g. 'Mercadona'
  color       TEXT NOT NULL DEFAULT '#147d3c', -- badge colour in the UI
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Server-side accounts that can change data. Demo shopper accounts stay client-side.
CREATE TABLE IF NOT EXISTS users (
  id             TEXT PRIMARY KEY,
  email          TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  password_hash  TEXT NOT NULL,                -- scrypt: salt:hash (hex)
  role           TEXT NOT NULL CHECK (role IN ('super_admin', 'partner')),
  store_id       TEXT REFERENCES stores(id),   -- required for partners
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at  TIMESTAMPTZ,
  CHECK (role <> 'partner' OR store_id IS NOT NULL)
);

-- One shared catalog: every store lists the same products.
CREATE TABLE IF NOT EXISTS products (
  id           TEXT PRIMARY KEY,
  barcode      TEXT UNIQUE,
  name         TEXT NOT NULL,
  brand        TEXT,
  category     TEXT NOT NULL,
  size         TEXT,
  image_url    TEXT,
  description  TEXT,
  ingredients  TEXT,
  allergens    TEXT,
  nutriscore   TEXT,
  nutrition    JSONB,
  source       TEXT NOT NULL DEFAULT 'manual', -- 'openfoodfacts' | 'manual'
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by   TEXT REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);

-- Each store's price for each product.
CREATE TABLE IF NOT EXISTS prices (
  product_id      TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  store_id        TEXT NOT NULL REFERENCES stores(id),
  price           NUMERIC(10, 2),               -- NULL = price not entered yet
  original_price  NUMERIC(10, 2),               -- set when on offer
  in_stock        BOOLEAN NOT NULL DEFAULT true,
  source          TEXT NOT NULL DEFAULT 'partner', -- 'partner' | 'admin' | 'open_prices'
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by      TEXT REFERENCES users(id),
  PRIMARY KEY (product_id, store_id)
);

-- Every change made through the admin area, for the super admin.
CREATE TABLE IF NOT EXISTS activity_log (
  id          BIGSERIAL PRIMARY KEY,
  user_id     TEXT REFERENCES users(id),
  user_email  TEXT,
  action      TEXT NOT NULL,                  -- e.g. 'price.update', 'product.create', 'auth.login'
  entity      TEXT,
  entity_id   TEXT,
  details     JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activity_log_created_idx ON activity_log (created_at DESC);
