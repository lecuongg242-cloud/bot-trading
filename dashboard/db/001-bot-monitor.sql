-- Bảng cho trang theo dõi bot. Chạy lại nhiều lần vẫn an toàn (chỉ tạo khi chưa có).
-- Chạy từ thư mục gốc dự án: run-sql dashboard/db/001-bot-monitor.sql

-- Mỗi bot một dòng, chương trình đồng bộ ghi đè mỗi phút.
create table if not exists monitor_bot (
  id                  text primary key,          -- tên file cấu hình, vd 'futures_dip'
  name                text not null,             -- tên hiển thị
  sort_order          int  not null default 0,
  port                int,
  strategy            text,
  trading_mode        text,                      -- 'spot' | 'futures'
  dry_run             boolean,
  state               text,                      -- 'running' | 'stopped' ...
  stake_currency      text,
  max_open_trades     int,
  timeframe           text,
  stoploss            double precision,          -- tỷ lệ, vd -0.75
  online              boolean not null default false,
  last_seen           timestamptz,               -- lần cuối bot trả lời
  synced_at           timestamptz,               -- lần cuối chương trình đồng bộ ghi dòng này
  error               text,                      -- lỗi gần nhất khi hỏi bot (nếu có)
  bot_start_at        timestamptz,
  starting_capital    double precision,
  balance_total       double precision,
  profit_closed_abs   double precision,
  profit_closed_ratio double precision,
  profit_all_abs      double precision,
  profit_all_ratio    double precision,
  closed_trade_count  int,
  winning_trades      int,
  losing_trades       int,
  max_drawdown        double precision
);

-- Lệnh của bot: đang mở (đã khớp hoặc còn chờ khớp) và đã đóng.
create table if not exists monitor_trade (
  bot_id            text not null references monitor_bot(id) on delete cascade,
  trade_id          int  not null,
  pair              text not null,
  is_open           boolean not null,
  is_short          boolean not null default false,
  leverage          double precision,
  filled            boolean not null,            -- lệnh vào đã khớp (đang giữ coin)
  open_at           timestamptz,
  close_at          timestamptz,
  open_rate         double precision,
  close_rate        double precision,
  current_rate      double precision,
  amount            double precision,
  stake_amount      double precision,
  profit_abs        double precision,
  profit_ratio      double precision,
  enter_tag         text,
  exit_reason       text,
  stop_loss_abs     double precision,
  liquidation_price double precision,
  pending_side      text,                        -- 'buy' | 'sell' khi có lệnh chờ
  pending_price     double precision,
  updated_at        timestamptz not null default now(),
  primary key (bot_id, trade_id)
);
create index if not exists monitor_trade_closed_idx on monitor_trade (close_at desc) where not is_open;

-- Ảnh chụp số dư và lãi/lỗ mỗi 15 phút, để vẽ biểu đồ theo thời gian.
create table if not exists monitor_snapshot (
  bot_id            text not null references monitor_bot(id) on delete cascade,
  at                timestamptz not null,
  balance_total     double precision,
  profit_closed_abs double precision,
  profit_all_abs    double precision,
  open_positions    int,
  pending_orders    int,
  primary key (bot_id, at)
);

-- Supabase mở bảng trong schema public qua REST API cho khóa công khai (anon).
-- Bật RLS và không tạo policy nào: chỉ kết nối Postgres trực tiếp (chủ bảng) mới đọc/ghi được.
alter table monitor_bot      enable row level security;
alter table monitor_trade    enable row level security;
alter table monitor_snapshot enable row level security;
