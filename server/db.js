const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

async function initDB() {
    const db = await open({
        filename: './decoration.db',
        driver: sqlite3.Database
    });

    // 创建用户表
    await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
    )
  `);

    // 创建商品表
    await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      room TEXT,        -- 餐厅、客厅等
      category TEXT,    -- 灯、电视等
      platform TEXT,    -- 淘宝、京东
      url TEXT,         -- 商品链接
      price REAL,       -- 价格
      userId INTEGER
    )
  `);

    return db;
}

module.exports = initDB;