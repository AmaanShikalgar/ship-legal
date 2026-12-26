import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
export const q = async (text, params) => (await pool.query(text, params)).rows;
