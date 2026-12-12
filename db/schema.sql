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

-- ===== Stage 1: shopper accounts and per-user data =====
-- Shoppers (incl. the public demo users) sign in through the same system but can't change shared data.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('super_admin', 'partner', 'shopper'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'plus', 'pro'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS demo_roles TEXT[] NOT NULL DEFAULT '{}';  -- UI-only roles: blogger, partner_demo, marketplace_manager
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT false;

-- Personal app data synced across devices (list, saved lists, favourites, saved recipes, search history,
-- delivery details, loyalty cards). One JSON document per user and key.
CREATE TABLE IF NOT EXISTS user_state (
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key         TEXT NOT NULL,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);

-- ===== Store promotion: plans, campaigns and offers =====
-- The plan each store is on (Basic / Growth / Premium).
CREATE TABLE IF NOT EXISTS store_plans (
  store_id    TEXT PRIMARY KEY REFERENCES stores(id),
  plan        TEXT NOT NULL DEFAULT 'basic' CHECK (plan IN ('basic', 'growth', 'premium')),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  TEXT REFERENCES users(id)
);

-- Every plan a store chose (what the super admin sees as "who bought what").
CREATE TABLE IF NOT EXISTS plan_purchases (
  id          BIGSERIAL PRIMARY KEY,
  store_id    TEXT NOT NULL REFERENCES stores(id),
  plan        TEXT NOT NULL CHECK (plan IN ('basic', 'growth', 'premium')),
  price       NUMERIC(10, 2) NOT NULL DEFAULT 0,
  user_id     TEXT REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Pay-per-click sponsored placements. Clicks are charged by the server, never by the browser.
CREATE TABLE IF NOT EXISTS campaigns (
  id             TEXT PRIMARY KEY,
  store_id       TEXT NOT NULL REFERENCES stores(id),
  placement      TEXT NOT NULL CHECK (placement IN ('search_top', 'recipe_slot', 'home_banner')),
  product_id     TEXT REFERENCES products(id),
  product_query  TEXT NOT NULL,
  offer_text     TEXT NOT NULL DEFAULT '',
  budget         NUMERIC(10, 2) NOT NULL CHECK (budget > 0),
  spent          NUMERIC(10, 2) NOT NULL DEFAULT 0,
  days           INTEGER NOT NULL CHECK (days > 0),
  status         TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended')),
  impressions    INTEGER NOT NULL DEFAULT 0,
  clicks         INTEGER NOT NULL DEFAULT 0,
  cart_adds      INTEGER NOT NULL DEFAULT 0,
  is_demo        BOOLEAN NOT NULL DEFAULT false,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by     TEXT REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS campaigns_store_idx ON campaigns (store_id);

-- Limited-time offers: lowers a product's price at one store and restores it when the offer ends.
CREATE TABLE IF NOT EXISTS offers (
  id              TEXT PRIMARY KEY,
  store_id        TEXT NOT NULL REFERENCES stores(id),
  product_id      TEXT NOT NULL REFERENCES products(id),
  percent         INTEGER NOT NULL CHECK (percent BETWEEN 1 AND 90),
  old_price       NUMERIC(10, 2) NOT NULL,
  old_original    NUMERIC(10, 2),
  new_price       NUMERIC(10, 2) NOT NULL,
  ends_at         TIMESTAMPTZ NOT NULL,
  status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      TEXT REFERENCES users(id),
  ended_at        TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS offers_store_idx ON offers (store_id);

-- ===== Store page: ads billed per 1,000 views, posts and magazines =====
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS billing TEXT NOT NULL DEFAULT 'cpc';
ALTER TABLE campaigns ALTER COLUMN spent TYPE NUMERIC(12, 4);

-- Posts a store publishes on its own page (news, tips, announcements).
CREATE TABLE IF NOT EXISTS store_posts (
  id          TEXT PRIMARY KEY,
  store_id    TEXT NOT NULL REFERENCES stores(id),
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  image_url   TEXT,
  product_id  TEXT REFERENCES products(id),
  is_demo     BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by  TEXT REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS store_posts_store_idx ON store_posts (store_id, created_at DESC);

-- Weekly leaflets / magazines. Pages are links to images; the product list highlights what is inside.
CREATE TABLE IF NOT EXISTS store_magazines (
  id           TEXT PRIMARY KEY,
  store_id     TEXT NOT NULL REFERENCES stores(id),
  title        TEXT NOT NULL,
  valid_from   DATE NOT NULL,
  valid_to     DATE NOT NULL,
  cover_url    TEXT,
  link_url     TEXT,
  pages        JSONB NOT NULL DEFAULT '[]',
  product_ids  JSONB NOT NULL DEFAULT '[]',
  is_demo      BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by   TEXT REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS store_magazines_store_idx ON store_magazines (store_id, valid_to DESC);

-- ===== Store website: profile and branches =====
CREATE TABLE IF NOT EXISTS store_profiles (
  store_id    TEXT PRIMARY KEY REFERENCES stores(id),
  tagline     TEXT NOT NULL DEFAULT '',
  about       TEXT NOT NULL DEFAULT '',
  logo_url    TEXT,
  cover_url   TEXT,
  phone       TEXT,
  email       TEXT,
  website     TEXT,
  address     TEXT,
  city        TEXT,
  hours       JSONB NOT NULL DEFAULT '{}',
  social      JSONB NOT NULL DEFAULT '{}',
  features    JSONB NOT NULL DEFAULT '[]',
  is_demo     BOOLEAN NOT NULL DEFAULT false,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  TEXT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS store_locations (
  id          TEXT PRIMARY KEY,
  store_id    TEXT NOT NULL REFERENCES stores(id),
  name        TEXT NOT NULL,
  address     TEXT NOT NULL,
  city        TEXT,
  phone       TEXT,
  hours_text  TEXT,
  lat         NUMERIC(9, 6),
  lng         NUMERIC(9, 6),
  is_demo     BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS store_locations_store_idx ON store_locations (store_id);

-- ===== Shared shopping lists (link / QR) =====
-- A snapshot of a user's list behind a random token. 'editable' lets other signed-in users change it.
CREATE TABLE IF NOT EXISTS shared_lists (
  token       TEXT PRIMARY KEY,
  owner_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  owner_name  TEXT NOT NULL,
  name        TEXT NOT NULL DEFAULT 'Shopping list',
  items       JSONB NOT NULL DEFAULT '[]',
  editable    BOOLEAN NOT NULL DEFAULT false,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  TEXT
);

CREATE INDEX IF NOT EXISTS shared_lists_owner_idx ON shared_lists (owner_id)
