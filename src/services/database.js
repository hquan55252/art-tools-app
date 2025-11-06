import * as SQLite from "expo-sqlite";

const DB_NAME = "arttools.db";

let db = null;

/**
 * Khởi tạo database và tạo bảng nếu chưa tồn tại
 */
export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync(DB_NAME);

    // Tạo bảng art_tools để cache API data
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS art_tools (
        id TEXT PRIMARY KEY,
        artName TEXT NOT NULL,
        price REAL NOT NULL,
        brand TEXT,
        image TEXT,
        description TEXT,
        limitedTimeDeal REAL DEFAULT 0,
        feedbacks TEXT,
        createdAt INTEGER DEFAULT (strftime('%s', 'now')),
        updatedAt INTEGER DEFAULT (strftime('%s', 'now'))
      );
      
      CREATE INDEX IF NOT EXISTS idx_brand ON art_tools(brand);
      CREATE INDEX IF NOT EXISTS idx_artName ON art_tools(artName);
    `);

    console.log("✅ Database initialized successfully");
    return db;
  } catch (error) {
    console.error("❌ Failed to initialize database:", error);
    throw error;
  }
};

/**
 * Lưu toàn bộ art tools vào database (upsert)
 */
export const saveArtTools = async (artTools) => {
  try {
    if (!db) {
      await initDatabase();
    }

    // Xóa tất cả dữ liệu cũ trước khi insert mới
    await db.execAsync("DELETE FROM art_tools");

    // Insert batch data sử dụng transaction để tăng performance
    await db.withTransactionAsync(async () => {
      const insertStatement = await db.prepareAsync(
        `INSERT INTO art_tools (id, artName, price, brand, image, description, limitedTimeDeal, feedbacks, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, strftime('%s', 'now'))`
      );

      try {
        for (const item of artTools) {
          await insertStatement.executeAsync([
            String(item.id),
            item.artName || "",
            item.price || 0,
            item.brand || "",
            item.image || "",
            item.description || "",
            item.limitedTimeDeal || 0,
            JSON.stringify(item.feedbacks || []),
          ]);
        }
      } finally {
        await insertStatement.finalizeAsync();
      }
    });

    console.log(`✅ Saved ${artTools.length} art tools to database`);
  } catch (error) {
    console.error("❌ Failed to save art tools:", error);
    throw error;
  }
};

/**
 * Lấy tất cả art tools từ database
 */
export const getAllArtTools = async () => {
  try {
    if (!db) {
      await initDatabase();
    }

    const result = await db.getAllAsync("SELECT * FROM art_tools ORDER BY id");

    // Parse feedbacks từ JSON string về array
    const artTools = result.map((item) => ({
      ...item,
      id: item.id,
      price: parseFloat(item.price),
      limitedTimeDeal: parseFloat(item.limitedTimeDeal),
      feedbacks: JSON.parse(item.feedbacks || "[]"),
    }));

    console.log(`✅ Loaded ${artTools.length} art tools from database`);
    return artTools;
  } catch (error) {
    console.error("❌ Failed to get art tools:", error);
    return [];
  }
};

/**
 * Lấy một art tool theo ID
 */
export const getArtToolById = async (id) => {
  try {
    if (!db) {
      await initDatabase();
    }

    const result = await db.getFirstAsync(
      "SELECT * FROM art_tools WHERE id = ?",
      [String(id)]
    );

    if (!result) return null;

    return {
      ...result,
      id: result.id,
      price: parseFloat(result.price),
      limitedTimeDeal: parseFloat(result.limitedTimeDeal),
      feedbacks: JSON.parse(result.feedbacks || "[]"),
    };
  } catch (error) {
    console.error("❌ Failed to get art tool by id:", error);
    return null;
  }
};

/**
 * Xóa tất cả dữ liệu (dùng khi cần reset)
 */
export const clearAllData = async () => {
  try {
    if (!db) {
      await initDatabase();
    }

    await db.execAsync("DELETE FROM art_tools");
    console.log("✅ Cleared all art tools from database");
  } catch (error) {
    console.error("❌ Failed to clear data:", error);
    throw error;
  }
};

/**
 * Kiểm tra xem database có dữ liệu không
 */
export const hasCachedData = async () => {
  try {
    if (!db) {
      await initDatabase();
    }

    const result = await db.getFirstAsync(
      "SELECT COUNT(*) as count FROM art_tools"
    );
    return result.count > 0;
  } catch (error) {
    console.error("❌ Failed to check cached data:", error);
    return false;
  }
};

/**
 * Lấy timestamp của lần update cuối
 */
export const getLastUpdateTime = async () => {
  try {
    if (!db) {
      await initDatabase();
    }

    const result = await db.getFirstAsync(
      "SELECT MAX(updatedAt) as lastUpdate FROM art_tools"
    );
    return result?.lastUpdate || 0;
  } catch (error) {
    console.error("❌ Failed to get last update time:", error);
    return 0;
  }
};
