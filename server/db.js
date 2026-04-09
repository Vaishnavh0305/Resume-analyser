import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

let dbInstance = null;

export async function openDb() {
  if (dbInstance) return dbInstance;
  
  dbInstance = await open({
    filename: path.join(process.cwd(), 'database.sqlite'),
    driver: sqlite3.Database
  });

  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      name TEXT
    );
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      userId TEXT,
      date INTEGER,
      duration REAL,
      distance REAL,
      riskScore INTEGER,
      driverType TEXT,
      premium INTEGER,
      features TEXT
    );
  `);

  return dbInstance;
}
