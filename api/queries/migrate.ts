import { sql } from "drizzle-orm";
import { getDb } from "./connection";
import { log } from "../lib/logger";

// Creates the tables on first start so no separate `db:push` step is needed.
// Safe to run on every start: every statement is CREATE TABLE IF NOT EXISTS.
export async function ensureTables(): Promise<void> {
  const db = getDb();
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS orders (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(20) NOT NULL,
      player_id VARCHAR(32),
      region VARCHAR(32),
      contact VARCHAR(160) NOT NULL,
      payment_method VARCHAR(24) NOT NULL,
      promo_code VARCHAR(32),
      subtotal DECIMAL(10,2) NOT NULL,
      discount DECIMAL(10,2) NOT NULL DEFAULT 0,
      total DECIMAL(10,2) NOT NULL,
      currency VARCHAR(8) NOT NULL DEFAULT 'TJS',
      status ENUM('new','awaiting_payment','processing','completed','cancelled') NOT NULL DEFAULT 'new',
      comment VARCHAR(600),
      user_id VARCHAR(64),
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY orders_code_unique (code),
      KEY orders_status_idx (status)
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      order_id BIGINT UNSIGNED NOT NULL,
      product_id VARCHAR(64) NOT NULL,
      title_ru VARCHAR(200) NOT NULL,
      title_tg VARCHAR(200) NOT NULL,
      unit_price DECIMAL(10,2) NOT NULL,
      qty INT NOT NULL,
      delivered INT NOT NULL DEFAULT 0,
      KEY order_items_order_idx (order_id)
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS reviews (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      author VARCHAR(80) NOT NULL,
      rating INT NOT NULL,
      text VARCHAR(600) NOT NULL,
      tag VARCHAR(80),
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS payment_settings (
      method VARCHAR(16) NOT NULL PRIMARY KEY,
      account VARCHAR(160) NOT NULL DEFAULT '',
      holder VARCHAR(160) NOT NULL DEFAULT '',
      note VARCHAR(500) NOT NULL DEFAULT '',
      enabled INT NOT NULL DEFAULT 1,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(64) NOT NULL PRIMARY KEY,
      email VARCHAR(200) NOT NULL,
      name VARCHAR(200) NOT NULL DEFAULT '',
      picture VARCHAR(500),
      password_hash VARCHAR(255) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      last_login_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      from_admin INT NOT NULL DEFAULT 0,
      text VARCHAR(1000) NOT NULL,
      read_by_admin INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY chat_user_idx (user_id, id)
    )
  `);

  const [pw] = (await db.execute(sql`
    SELECT COUNT(*) AS c FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'users' AND column_name = 'password_hash'
  `)) as unknown as [Array<{ c: number | string }>];
  if (Number(pw?.[0]?.c ?? 0) === 0) {
    await db.execute(sql`ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL`);
  }

  // Prices now carry diram (8.95), so older INT columns are widened. Safe to repeat.
  await db.execute(sql`ALTER TABLE orders MODIFY subtotal DECIMAL(10,2) NOT NULL, MODIFY discount DECIMAL(10,2) NOT NULL DEFAULT 0, MODIFY total DECIMAL(10,2) NOT NULL`);
  await db.execute(sql`ALTER TABLE order_items MODIFY unit_price DECIMAL(10,2) NOT NULL`);

  const [dl] = (await db.execute(sql`
    SELECT COUNT(*) AS c FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'order_items' AND column_name = 'delivered'
  `)) as unknown as [Array<{ c: number | string }>];
  if (Number(dl?.[0]?.c ?? 0) === 0) {
    await db.execute(sql`ALTER TABLE order_items ADD COLUMN delivered INT NOT NULL DEFAULT 0`);
  }

  // Older databases were created before orders.user_id existed.
  const [rows] = (await db.execute(sql`
    SELECT COUNT(*) AS c FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'orders' AND column_name = 'user_id'
  `)) as unknown as [Array<{ c: number | string }>];
  if (Number(rows?.[0]?.c ?? 0) === 0) {
    await db.execute(sql`ALTER TABLE orders ADD COLUMN user_id VARCHAR(64) NULL`);
  }
  log.info("database tables ready");
}
