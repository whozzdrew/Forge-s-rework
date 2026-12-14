import fs from "fs";
import path from "path";
import { Pool } from "pg";

const ROOT_DIR = process.cwd();
const IS_VERCEL = process.env.VERCEL === "1";

export const BUNDLED_MEDIA_DIR = path.join(ROOT_DIR, "storage", "media");
export const BUNDLED_DOWNLOADS_DIR = path.join(ROOT_DIR, "storage", "downloads");

export const DATA_DIR = IS_VERCEL ? "/tmp/forge-data" : path.join(ROOT_DIR, "data");
export const STORAGE_MEDIA_DIR = IS_VERCEL ? "/tmp/forge-storage/media" : BUNDLED_MEDIA_DIR;
export const STORAGE_DOWNLOADS_DIR = IS_VERCEL
  ? "/tmp/forge-storage/downloads"
  : BUNDLED_DOWNLOADS_DIR;

export function getPostgresUrl(): string {
  const direct =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.NEON_DATABASE_URL;
  if (direct && direct.trim()) return direct.trim();

  // Support custom prefixes from Vercel Marketplace integrations (e.g. FORGE_DATABASE_URL, STORAGE_POSTGRES_URL)
  for (const [k, v] of Object.entries(process.env)) {
    if (
      v &&
      (k.endsWith("_DATABASE_URL") || k.endsWith("_POSTGRES_URL")) &&
      (v.startsWith("postgres://") || v.startsWith("postgresql://"))
    ) {
      return v.trim();
    }
  }
  return "";
}

export function isPostgres(): boolean {
  return getPostgresUrl().length > 0;
}

function toPgSql(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

let pgPool: Pool | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sqliteDb: any = null;

function getPgPool(): Pool {
  if (!pgPool) {
    pgPool = new Pool({
      connectionString: getPostgresUrl(),
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pgPool;
}

function getSqlite() {
  if (!sqliteDb) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.mkdirSync(STORAGE_MEDIA_DIR, { recursive: true });
    fs.mkdirSync(STORAGE_DOWNLOADS_DIR, { recursive: true });
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require("better-sqlite3");
    const dbPath = process.env.DATABASE_PATH || path.join(DATA_DIR, "forge.db");
    sqliteDb = new Database(dbPath);
    sqliteDb.pragma("journal_mode = WAL");
    sqliteDb.pragma("foreign_keys = ON");
  }
  return sqliteDb;
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  if (isPostgres()) {
    const res = await getPgPool().query(toPgSql(sql), params);
    return res.rows as T[];
  }
  return getSqlite().prepare(sql).all(...params) as T[];
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | undefined> {
  if (isPostgres()) {
    const res = await getPgPool().query(toPgSql(sql), params);
    return res.rows[0] as T | undefined;
  }
  return getSqlite().prepare(sql).get(...params) as T | undefined;
}

export async function execute(sql: string, params: unknown[] = []): Promise<void> {
  if (isPostgres()) {
    await getPgPool().query(toPgSql(sql), params);
    return;
  }
  getSqlite().prepare(sql).run(...params);
}

export async function execStatements(statements: string[]): Promise<void> {
  if (isPostgres()) {
    const pool = getPgPool();
    for (const stmt of statements) {
      await pool.query(stmt);
    }
    return;
  }
  const db = getSqlite();
  for (const stmt of statements) {
    db.exec(stmt);
  }
}

export function resolveMediaFile(filename: string): string | null {
  const safe = path.basename(filename);
  const writable = path.join(STORAGE_MEDIA_DIR, safe);
  if (fs.existsSync(writable)) return writable;
  const bundled = path.join(BUNDLED_MEDIA_DIR, safe);
  if (fs.existsSync(bundled)) return bundled;
  return null;
}

export function resolveDownloadFile(filename: string): string | null {
  const safe = path.basename(filename);
  const writable = path.join(STORAGE_DOWNLOADS_DIR, safe);
  if (fs.existsSync(writable)) return writable;
  const bundled = path.join(BUNDLED_DOWNLOADS_DIR, safe);
  if (fs.existsSync(bundled)) return bundled;
  return null;
}
