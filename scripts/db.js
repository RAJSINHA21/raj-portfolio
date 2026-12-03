// Usage: node scripts/db.js <init|seed|reset|stats>
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const cmd = process.argv[2];
const dbPath = process.env.DB_PATH || path.join(__dirname, "..", "portfolio.db");

if (cmd === "reset") {
  for (const f of [dbPath, dbPath + "-wal", dbPath + "-shm"]) fs.rmSync(f, { force: true });
  console.log("Deleted", dbPath);
}
const db = require("../config/database"); // creates schema + seeds empty tables
if (cmd === "stats" || cmd === "init" || cmd === "seed" || cmd === "reset") {
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
  console.log("Database:", dbPath);
  for (const { name } of tables) console.log(" ", name.padEnd(22), db.prepare(`SELECT COUNT(*) n FROM ${name}`).get().n);
} else {
  console.log("Usage: node scripts/db.js <init|seed|reset|stats>"); process.exitCode = 1;
}
db.close();
