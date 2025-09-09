import db from './db';
// deterministic xorshift32 PRNG
class XorShift32 {
state: number;
constructor(seed = 123456789) { this.state = seed >>> 0; }
next() {
let x = this.state;
x ^= x << 13;
x ^= x >>> 17;
x ^= x << 5;
this.state = x >>> 0;
return this.state;
}
nextFloat() { return this.next() / 0xffffffff; }
}


const COL_COUNT = 20;
const TARGET_ROWS = 5_00_000;

export async function ensureData() {
// create table if not exists
const cols: string[] = [];
for (let i = 1; i <= COL_COUNT; i++) cols.push(`col${i} TEXT`);
const createSQL = `CREATE TABLE IF NOT EXISTS rows (id INTEGER PRIMARY KEY, ${cols.join(',')})`;
db.prepare(createSQL).run();


const countRow = db.prepare('SELECT COUNT(1) as c FROM rows').get() as { c: number };
const current = countRow?.c || 0;
console.log(`Current rows: ${current}`);
if (current >= TARGET_ROWS) return;


const toGenerate = TARGET_ROWS - current;
console.log(`Generating ${toGenerate} rows — this may take several minutes on first run...`);


const rng = new XorShift32(42); // fixed seed for consistent random data


const insertCols = [];
for (let i = 1; i <= COL_COUNT; i++) insertCols.push(`col${i}`);
const placeholders = insertCols.map(() => '?').join(',');
const insertSQL = `INSERT INTO rows (${insertCols.join(',')}) VALUES (${placeholders})`;
const insertStmt = db.prepare(insertSQL);


const insertMany = db.transaction((batch: string[][]) => {
for (const vals of batch) insertStmt.run(...vals);
});


const BATCH = 10000;
let generated = 0;
while (generated < toGenerate) {
const batch: string[][] = [];
const make = Math.min(BATCH, toGenerate - generated);
for (let i = 0; i < make; i++) {
const row: string[] = [];
for (let c = 1; c <= COL_COUNT; c++) {
const r = rng.next();


if (c % 5 === 0) {
// ISO date string
const base = 1609459200; // 2021-01-01 epoch
const val = base + (r % (365 * 24 * 3600));
row.push(new Date(val * 1000).toISOString());
} else if (c % 4 === 0) {
// numeric datetime (epoch seconds)
const base = 1609459200; // 2021-01-01 epoch
const val = base + (r % (365 * 24 * 3600));
row.push(String(val));
} else if (c % 3 === 0) {
// number
row.push(String(r % 1000000));
} else {
// text
row.push(`str_${(r >>> 0).toString(36).slice(0, 8)}`);
}
}
batch.push(row);
}
insertMany(batch);
generated += make;
console.log(`Inserted ${generated + current}/${TARGET_ROWS}`);
}


console.log('Generation complete.');
}