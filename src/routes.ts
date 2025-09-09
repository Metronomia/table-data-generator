import express from "express";
import db from './db';
import { DataRequest, SortSpec } from './types';
import { ensureData } from './generator';

const router = express.Router();

router.get('/health', async (req, res) => {
try {
    // check db file and ability to read
    const row = db.prepare('SELECT 1 as ok').get();
    res.json({ status: 'ok', db: !!row });
} catch (err) {
    res.status(500).json({ status: 'error', error: String(err) });
}
});


router.get('/tableinfo', async (req, res) => {
    try {
        const pragma = db.prepare("PRAGMA table_info('rows')").all();
        const cols = pragma.map((c: any) => ({ name: c.name, type: c.type }));
        const { c: total } = db.prepare('SELECT COUNT(1) as c FROM rows').get() as any;
        res.json({ columns: cols, totalRows: total });
    } catch (err) {
        res.status(500).json({ error: String(err) });
    }
});


function validateColumn(col: string) {
    // allow only col1..col20 or id
    if (col === 'id') return true;
    return /^col([1-9]|1\d|20)$/.test(col);
}


router.post('/data', async (req, res) => {
    try {
        const body: DataRequest = req.body || {};
        const sort = body.sort || [];
        const limitIn = body.limit ?? 100;
        const skip = Math.max(0, Math.floor(body.skip ?? 0));


        let limit = Math.floor(limitIn);
        if (Number.isNaN(limit) || limit < 0) limit = 100;
        if (limit > 10000) limit = 10000;


        // validate sort
        const sorts: string[] = [];
        for (const s of sort as SortSpec[]) {
            if (!validateColumn(s.column)) return res.status(400).json({ error: `Invalid column ${s.column}` });
            const dir = s.sequence === 'Descending' ? 'DESC' : 'ASC';
            sorts.push(`"${s.column}" ${dir}`);
        }


        const orderClause = sorts.length ? `ORDER BY ${sorts.join(',')}` : '';


        const sql = `SELECT id, ${Array.from({ length: 20 }).map((_, i) => `col${i + 1}`).join(', ')} FROM rows ${orderClause} LIMIT @limit OFFSET @skip`;
        const stmt = db.prepare(sql);
        const rows = stmt.all({ limit, skip });
        res.json({ count: rows.length, rows });
    } catch (err) {
        res.status(500).json({ error: String(err) });
    }
});


export default router;