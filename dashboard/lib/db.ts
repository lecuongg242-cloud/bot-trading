import 'server-only';
import postgres from 'postgres';

// Một kết nối dùng chung cho mỗi phiên bản máy chủ. Vercel nên dùng chuỗi kết nối qua pooler
// (Supabase cổng 6543, chế độ transaction), nên tắt prepared statement.
const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

export function db(): postgres.Sql {
  if (!globalForDb.sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('Thiếu biến môi trường DATABASE_URL');
    globalForDb.sql = postgres(url, {
      max: 3,
      prepare: false,
      max_pipeline: 1,
      query_timeout: 15_000,
      connect_timeout: 15,
      idle_timeout: 20,
      onnotice: () => {},
    });
  }
  return globalForDb.sql;
}
