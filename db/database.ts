import * as SQLite from 'expo-sqlite';
import { MENU_ITEMS } from '../data/menu';

export async function initDatabase(db: SQLite.SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      image TEXT,
      available INTEGER NOT NULL DEFAULT 1,
      variants TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT,
      customer_name TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      subtotal INTEGER NOT NULL,
      service_fee INTEGER NOT NULL,
      total INTEGER NOT NULL,
      order_type TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      menu_item_id TEXT,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      variant_selection TEXT,
      note TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  const userCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM users');
  if (!userCount || userCount.c === 0) {
    const now = new Date().toISOString();
    await db.runAsync(
      'INSERT INTO users (id,name,email,password,role,phone,address,created_at) VALUES (?,?,?,?,?,?,?,?)',
      'u-buyer', 'Demo Buyer', 'buyer@menuku.app', 'buyer123', 'buyer', '', '', now
    );
    await db.runAsync(
      'INSERT INTO users (id,name,email,password,role,phone,address,created_at) VALUES (?,?,?,?,?,?,?,?)',
      'u-seller', 'Demo Seller', 'seller@menuku.app', 'seller123', 'seller', '', '', now
    );
  }

  const menuCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM menu_items');
  if (!menuCount || menuCount.c === 0) {
    const now = new Date().toISOString();
    for (const m of MENU_ITEMS) {
      await db.runAsync(
        'INSERT INTO menu_items (id,name,description,price,category,image,available,variants,created_at) VALUES (?,?,?,?,?,?,?,?,?)',
        m.id, m.name, m.description, m.price, m.category, m.image, m.available ? 1 : 0,
        m.variants ? JSON.stringify(m.variants) : null, now
      );
    }
  }
}
