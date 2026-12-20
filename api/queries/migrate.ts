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
      subtotal INT NOT NULL,
      discount INT NOT NULL DEFAULT 0,
      total INT NOT NULL,
      currency VARCHAR(8) NOT NULL DEFAULT 'TJS',
      status ENUM('new','awaiting_payment','processing','completed','cancelled') NOT NULL DEFAULT 'new',
      comment VARCHAR(600),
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
      unit_price INT NOT NULL,
      qty INT NOT NULL,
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
  log.info("database tables ready");
}
