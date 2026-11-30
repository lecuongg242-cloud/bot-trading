// Chương trình đồng bộ: mỗi phút hỏi các bot Freqtrade trên máy này rồi ghi số liệu lên Postgres
// để trang theo dõi (Vercel) đọc. Chỉ đọc từ bot, không điều khiển bot.
// Chạy từ thư mục gốc dự án: node dashboard/sync/sync.mjs   (hoặc .\run_sync.ps1)
// Thêm --once để chạy một vòng rồi thoát.
//
// Mật khẩu giao diện web của bot chỉ dùng để gọi bot trên 127.0.0.1, không bao giờ ghi lên cơ sở dữ liệu.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const INTERVAL_MS = 60_000;
const SNAPSHOT_MS = 15 * 60_000;

// Danh sách bot hiển thị trên trang, theo thứ tự. Khớp với start_all.ps1.
const BOTS = [
  { id: 'futures_dip', name: 'Futures 5x · mua dưới đáy (43 coin)' },
  { id: 'futures_volatile', name: 'Futures 10x · coin biến động mạnh' },
  { id: 'spot', name: 'Spot · coin lớn' },
  { id: 'spot_volatile', name: 'Spot · coin biến động mạnh' },
  { id: 'spot_dip', name: 'Spot · mua dưới đáy' },
];

for (const f of ['.env.local', '.env']) {
  const p = resolve(ROOT, f);
  if (existsSync(p)) process.loadEnvFile(p);
}
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!url) {
  console.error('Chưa có DATABASE_URL. Thêm dòng DATABASE_URL=postgresql://... vào file .env.local ở thư mục gốc dự án.');
  process.exit(1);
}

const sql = postgres(url, {
  max: 2,
  prepare: false, // chạy được qua pooler chế độ transaction của Supabase
  max_pipeline: 1,
  query_timeout: 30_000,
  connect_timeout: 20,
  idle_timeout: 120,
  onnotice: () => {},
});

const ms = (v) => (v ? new Date(v) : null);
const num = (v) => (v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

function readBotConfig(id) {
  const cfg = JSON.parse(readFileSync(resolve(ROOT, 'user_data', `config_${id}.json`), 'utf8'));
  const api = cfg.api_server ?? {};
  return {
    port: api.listen_port,
    auth: 'Basic ' + Buffer.from(`${api.username}:${api.password}`).toString('base64'),
  };
}

async function api(conn, path) {
  const res = await fetch(`http://127.0.0.1:${conn.port}/api/v1/${path}`, {
    headers: { Authorization: conn.auth },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

async function allTrades(conn) {
  const out = [];
  for (let offset = 0; ; offset += 500) {
    const page = await api(conn, `trades?limit=500&offset=${offset}`);
    out.push(...(page.trades ?? []));
    if (!page.trades?.length || out.length >= page.total_trades) return out;
  }
}

function toRow(botId, t) {
  const pending = (t.orders ?? []).find((o) => o.is_open || o.status === 'open');
  const filled = !t.is_open || num(t.amount) > 0 || num(t.nr_of_successful_entries) > 0;
  return {
    bot_id: botId,
    trade_id: t.trade_id,
    pair: t.pair,
    is_open: !!t.is_open,
    is_short: !!t.is_short,
    leverage: num(t.leverage) ?? 1,
    filled,
    open_at: ms(t.open_timestamp),
    close_at: ms(t.close_timestamp),
    open_rate: num(t.open_rate),
    close_rate: num(t.close_rate),
    current_rate: num(t.current_rate),
    amount: num(t.amount),
    stake_amount: num(t.stake_amount),
    profit_abs: t.is_open ? num(t.profit_abs) : num(t.close_profit_abs ?? t.profit_abs),
    profit_ratio: t.is_open ? num(t.profit_ratio) : num(t.close_profit ?? t.profit_ratio),
    enter_tag: t.enter_tag ?? null,
    exit_reason: t.exit_reason ?? null,
    stop_loss_abs: num(t.stop_loss_abs),
    liquidation_price: num(t.liquidation_price),
    pending_side: pending?.ft_order_side ?? null,
    pending_price: num(pending?.safe_price ?? pending?.price),
    updated_at: new Date(),
  };
}

async function fetchBot(bot, sortOrder) {
  const conn = readBotConfig(bot.id);
  const [cfg, status, profit, balance, trades] = await Promise.all([
    api(conn, 'show_config'),
    api(conn, 'status'),
    api(conn, 'profit'),
    api(conn, 'balance'),
    allTrades(conn),
  ]);
  // /status có giá hiện tại và lãi/lỗ đang chạy của lệnh mở, nên ghi đè lên bản trong /trades.
  const byId = new Map(trades.map((t) => [t.trade_id, t]));
  for (const t of Array.isArray(status) ? status : []) byId.set(t.trade_id, t);
  const now = new Date();
  return {
    bot: {
      id: bot.id,
      name: bot.name,
      sort_order: sortOrder,
      port: conn.port,
      strategy: cfg.strategy,
      trading_mode: cfg.trading_mode,
      dry_run: !!cfg.dry_run,
      state: cfg.state,
      stake_currency: cfg.stake_currency,
      max_open_trades: num(cfg.max_open_trades),
      timeframe: cfg.timeframe,
      stoploss: num(cfg.stoploss),
      online: true,
      last_seen: now,
      synced_at: now,
      error: null,
      bot_start_at: ms(profit.bot_start_timestamp),
      starting_capital: num(balance.starting_capital),
      balance_total: num(balance.total_bot ?? balance.total),
      profit_closed_abs: num(profit.profit_closed_coin),
      profit_closed_ratio: num(profit.profit_closed_ratio),
      profit_all_abs: num(profit.profit_all_coin),
      profit_all_ratio: num(profit.profit_all_ratio),
      closed_trade_count: num(profit.closed_trade_count),
      winning_trades: num(profit.winning_trades),
      losing_trades: num(profit.losing_trades),
      max_drawdown: num(profit.max_drawdown),
    },
    rows: [...byId.values()].map((t) => toRow(bot.id, t)),
  };
}

async function saveBot({ bot, rows }) {
  const at = new Date(Math.floor(Date.now() / SNAPSHOT_MS) * SNAPSHOT_MS);
  const openRows = rows.filter((r) => r.is_open);
  await sql.begin(async (tx) => {
    await tx`insert into monitor_bot ${tx(bot)}
      on conflict (id) do update set ${tx(bot, Object.keys(bot).filter((k) => k !== 'id'))}`;
    if (rows.length) {
      for (let i = 0; i < rows.length; i += 500) {
        const chunk = rows.slice(i, i + 500);
        await tx`insert into monitor_trade ${tx(chunk)}
          on conflict (bot_id, trade_id) do update set
            pair = excluded.pair, is_open = excluded.is_open, is_short = excluded.is_short,
            leverage = excluded.leverage, filled = excluded.filled, open_at = excluded.open_at,
            close_at = excluded.close_at, open_rate = excluded.open_rate, close_rate = excluded.close_rate,
            current_rate = excluded.current_rate, amount = excluded.amount, stake_amount = excluded.stake_amount,
            profit_abs = excluded.profit_abs, profit_ratio = excluded.profit_ratio, enter_tag = excluded.enter_tag,
            exit_reason = excluded.exit_reason, stop_loss_abs = excluded.stop_loss_abs,
            liquidation_price = excluded.liquidation_price, pending_side = excluded.pending_side,
            pending_price = excluded.pending_price, updated_at = excluded.updated_at`;
      }
      // Lệnh chờ bị hủy thì Freqtrade xóa khỏi cơ sở dữ liệu của nó; xóa theo ở đây.
      await tx`delete from monitor_trade where bot_id = ${bot.id}
        and trade_id not in ${tx(rows.map((r) => r.trade_id))}`;
    } else {
      await tx`delete from monitor_trade where bot_id = ${bot.id}`;
    }
    await tx`insert into monitor_snapshot ${tx({
      bot_id: bot.id,
      at,
      balance_total: bot.balance_total,
      profit_closed_abs: bot.profit_closed_abs,
      profit_all_abs: bot.profit_all_abs,
      open_positions: openRows.filter((r) => r.filled).length,
      pending_orders: openRows.filter((r) => r.pending_side === 'buy' && !r.filled).length,
    })} on conflict (bot_id, at) do nothing`;
  });
  return openRows;
}

async function markOffline(bot, sortOrder, err) {
  const row = { id: bot.id, name: bot.name, sort_order: sortOrder, online: false, synced_at: new Date(), error: String(err?.message ?? err).slice(0, 500) };
  await sql`insert into monitor_bot ${sql(row)}
    on conflict (id) do update set name = excluded.name, sort_order = excluded.sort_order,
      online = false, synced_at = excluded.synced_at, error = excluded.error`;
}

async function cycle() {
  const parts = [];
  await Promise.all(
    BOTS.map(async (bot, i) => {
      let data;
      try {
        data = await fetchBot(bot, i);
      } catch (err) {
        parts[i] = `${bot.id}: KHONG TRA LOI (${err.message})`;
        await markOffline(bot, i, err);
        return;
      }
      const open = await saveBot(data);
      const held = open.filter((r) => r.filled).length;
      const waiting = open.length - held;
      parts[i] = `${bot.id}: ${held} vi the, ${waiting} cho`;
    }),
  );
  log(parts.join(' | '));
}

const once = process.argv.includes('--once');
log(`Dong bo ${BOTS.length} bot moi ${INTERVAL_MS / 1000} giay. Dung: Ctrl+C.`);
for (;;) {
  try {
    await cycle();
  } catch (err) {
    log('LOI khi ghi co so du lieu:', err.message);
  }
  if (once) break;
  await new Promise((r) => setTimeout(r, INTERVAL_MS));
}
await sql.end({ timeout: 5 });
