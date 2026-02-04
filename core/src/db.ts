import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function setupDb(): Promise<Database> {
    const db = await open({
        filename: path.join(__dirname, '../skill-sniper.db'),
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS candidates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            company TEXT,
            qualifications TEXT,
            raw_data TEXT,
            status TEXT CHECK(status IN ('identified', 'contacted', 'interviewed', 'ready')) DEFAULT 'identified',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    return db;
}
