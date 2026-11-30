import 'server-only';
import { db } from './db';

export type Bot = {
  id: string;
  name: string;
  strategy: string | null;
  trading_mode: string | null;
  dry_run: boolean | null;
  state: string | null;
  stake_currency: string | null;
  max_open_trades: number | null;
  timeframe: string | null;
  online: boolean;
  last_seen: Date | null;
  synced_at: Date | null;
  error: string | null;
  bot_start_at: Date | null;
  starting_capital: number | null;
  balance_total: number | null;
  profit_closed_abs: number | null;
  profit_all_abs: number | null;
  profit_all_ratio: number | null;
  closed_trade_count: number | null;
  winning_trades: number | null;
  losing_trades: number | null;
  max_drawdown: number | null;
};

export type Trade = {
  bot_id: string;
  trade_id: number;
  pair: string;
  is_open: boolean;
  is_short: boolean;
  leverage: number | null;
  filled: boolean;
  open_at: Date | null;
  close_at: Date | null;
  open_rate: number | null;
  close_rate: number | null;
  current_rate: number | null;
  stake_amount: number | null;
  profit_abs: number | null;
  profit_ratio: number | null;
  exit_reason: string | null;
  stop_loss_abs: number | null;
  liquidation_price: number | null;
  pending_side: string | null;
  pending_price: number | null;
};

export type Snapshot = { bot_id: string; at: Date; profit_all_abs: number | null };

export type DashboardData = {
  bots: Bot[];
  open: Trade[];
  closed: Trade[];
  snapshots: Snapshot[];
  lastSync: Date | null;
  now: number; // thời điểm đọc số liệu, dùng để tính "x phút trước"
};

export async function getDashboard(): Promise<DashboardData> {
  const sql = db();
  const [bots, open, closed, snapshots] = await Promise.all([
    sql<Bot[]>`select * from monitor_bot order by sort_order, id`,
    sql<Trade[]>`select * from monitor_trade where is_open order by filled desc, open_at desc`,
    sql<Trade[]>`select * from monitor_trade where not is_open order by close_at desc limit 100`,
    sql<Snapshot[]>`select bot_id, at, profit_all_abs from monitor_snapshot
      where at > now() - interval '30 days' order by at`,
  ]);
  const lastSync = bots.reduce<Date | null>((m, b) => (b.synced_at && (!m || b.synced_at > m) ? b.synced_at : m), null);
  return { bots: [...bots], open: [...open], closed: [...closed], snapshots: [...snapshots], lastSync, now: Date.now() };
}
