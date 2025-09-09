import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';


const DB_FILE = process.env.DB_FILE || path.join(process.cwd(), 'data', 'randtable.db');


if (!fs.existsSync(path.dirname(DB_FILE))) fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });


const db = new Database(DB_FILE);


export default db;