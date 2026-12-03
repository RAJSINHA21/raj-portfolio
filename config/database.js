const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite"); // built into Node >= 22.5, no native build needed
const { seed } = require("../db/seed");

const dbPath = process.env.DB_PATH || path.join(__dirname, "..", "portfolio.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const raw = new DatabaseSync(dbPath);
raw.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

// Small better-sqlite3-style wrapper so the rest of the app stays simple.
const db = {
  exec: (sql) => raw.exec(sql),
  prepare: (sql) => raw.prepare(sql),
  close: () => raw.close(),
  transaction: (fn) => (...args) => {
    raw.exec("BEGIN");
    try { const r = fn(...args); raw.exec("COMMIT"); return r; }
    catch (e) { raw.exec("ROLLBACK"); throw e; }
  },
};

// Migrate databases created by v0.3 (messages table without is_read) BEFORE applying the schema.
const msgCols = raw.prepare("PRAGMA table_info(messages)").all().map((c) => c.name);
if (msgCols.length && !msgCols.includes("is_read")) {
  raw.exec("ALTER TABLE messages ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0");
}

// Schema is idempotent (CREATE ... IF NOT EXISTS).
db.exec(fs.readFileSync(path.join(__dirname, "..", "db", "schema.sql"), "utf8"));

seed(db);

module.exports = db;
