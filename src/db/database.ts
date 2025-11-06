import { Platform } from "react-native";
import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

// 🧩 Khởi tạo DB và tạo bảng
export async function initDatabase() {
  if (Platform.OS === "web") {
    console.warn("SQLite không hỗ trợ trên web!");
    return null;
  }

  if (!db) {
    db = await SQLite.openDatabaseAsync("app.db");
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY NOT NULL,
        title TEXT,
        image TEXT,
        category TEXT
      );
    `);
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY NOT NULL,
        title TEXT,
        image TEXT
      );
    `);
    console.log("✅ Database initialized");
  }
  return db;
}

// 🔁 Lấy instance DB
export async function getDatabase() {
  if (!db) {
    db = await initDatabase();
  }
  return db;
}

// ----------------------------
// 📦 PRODUCTS
// ----------------------------
export async function insertItems(items: any[]) {
  const database = await getDatabase();
  if (!database) return;

  for (const item of items) {
    await database.runAsync(
      "INSERT OR REPLACE INTO products (id, title, image, category) VALUES (?, ?, ?, ?)",
      [item.id, item.title, item.image, item.category || ""]
    );
  }
}

export async function getItems(callback: (data: any[]) => void) {
  const database = await getDatabase();
  if (!database) return callback([]);
  const results = await database.getAllAsync("SELECT * FROM products");
  callback(results);
}

// ----------------------------
// ❤️ FAVORITES
// ----------------------------
export async function getFavorites() {
  const database = await getDatabase();
  if (!database) return [];
  return await database.getAllAsync("SELECT * FROM favorites");
}

export async function addFavorite(id: number, title: string, image: string) {
  const database = await getDatabase();
  if (!database) return;
  await database.runAsync(
    "INSERT OR REPLACE INTO favorites (id, title, image) VALUES (?, ?, ?)",
    [id, title, image]
  );
}

export async function removeFavorite(id: number) {
  const database = await getDatabase();
  if (!database) return;
  await database.runAsync("DELETE FROM favorites WHERE id = ?", [id]);
}

export async function isFavorite(id: number) {
  const database = await getDatabase();
  if (!database) return false;
  const result = await database.getAllAsync(
    "SELECT * FROM favorites WHERE id = ?",
    [id]
  );
  return result.length > 0;
}
