import { requireSession } from '@/lib/auth';
import { getDashboard, type Bot, type Trade } from '@/lib/data';
import { ago, coin, dateTime, duration, exitReason, pct, price, usdt } from '@/lib/format';
import { AutoRefresh } from './auto-refresh';
import { logout } from './login/actions';
import { ProfitChart, type ChartSeries } from './profit-chart';

const STALE_MS = 3 * 60_000; // chương trình đồng bộ ghi mỗi phút; quá 3 phút coi như mất liên lạc

function Signed({ v, children }: { v: number | null | undefined; children: React.ReactNode }) {
  const cls = v === null || v === undefined || v === 0 ? '' : v > 0 ? 'up' : 'down';
  return <span className={cls}>{children}</span>;
}

function botStatus(b: Bot, now: number): { label: string; cls: string } {
  if (!b.synced_at || now - b.synced_at.getTime() > STALE_MS) return { label: 'Không rõ', cls: 'warn' };
  if (!b.online) return { label: 'Không trả lời', cls: 'bad' };
  if (b.state !== 'running') return { label: 'Đã dừng', cls: 'warn' };
  return { label: 'Đang chạy', cls: 'good' };
}

function mode(b: Bot, trades: Trade[]): string {
  if (b.trading_mode !== 'futures') return 'Spot';
  const lev = trades.find((t) => t.bot_id === b.id)?.leverage;
  return lev ? `Futures ${lev}x` : 'Futures';
}

export default async function Page() {
  await requireSession();
  const { bots, open, closed, snapshots, lastSync, now } = await getDashboard();
  const names = new Map(bots.map((b) => [b.id, b.name]));
  const held = open.filter((t) => t.filled);
  const pending = open.filter((t) => !t.filled);
  const stale = !lastSync || now - lastSync.getTime() > STALE_MS;
  const allDry = bots.length > 0 && bots.every((b) => b.dry_run !== false);

  const startTotal = bots.reduce((s, b) => s + (b.starting_capital ?? 0), 0);
  const balanceTotal = bots.reduce((s, b) => s + (b.balance_total ?? 0), 0);
  const closedTotal = bots.reduce((s, b) => s + (b.profit_closed_abs ?? 0), 0);
  const unrealized = held.reduce((s, t) => s + (t.profit_abs ?? 0), 0);

  const series: ChartSeries[] = bots.map((b) => ({
    id: b.id,
    name: b.name,
    points: snapshots.filter((s) => s.bot_id === b.id && s.profit_all_abs !== null).map((s) => [s.at.getTime(), s.profit_all_abs as number]),
  }));
  const tableTimes = [...new Set(snapshots.map((s) => s.at.getTime()))].sort((a, b) => b - a).slice(0, 12);

  return (
    <main className="page">
      <AutoRefresh />
      <header className="top">
        <div>
          <h1>Theo dõi bot</h1>
          <p className="muted">
            Cập nhật {ago(lastSync, now)} · trang tự tải lại mỗi 30 giây
            {allDry ? <> · <span className="pill neutral">Dry-run: tiền ảo, không phải tiền thật</span></> : null}
          </p>
        </div>
        <form action={logout}><button className="ghost" type="submit">Đăng xuất</button></form>
      </header>

      {stale && (
        <div className="banner" role="alert">
          <strong>Mất liên lạc với máy chạy bot.</strong> Lần cập nhật cuối: {lastSync ? dateTime(lastSync) : 'chưa có'}.
          Có thể máy đã tắt, mất mạng, hoặc chương trình đồng bộ (<code>run_sync.ps1</code>) không chạy. Số liệu bên dưới là số liệu cũ.
        </div>
      )}

      <section className="stats">
        <div className="card stat"><div className="stat-label">Vốn ban đầu</div><div className="stat-value">{usdt(startTotal)}</div><div className="muted">USDT, cộng cả {bots.length} bot</div></div>
        <div className="card stat"><div className="stat-label">Số dư hiện tại</div><div className="stat-value">{usdt(balanceTotal)}</div><div className="muted">USDT</div></div>
        <div className="card stat"><div className="stat-label">Lãi/lỗ đã chốt</div><div className="stat-value"><Signed v={closedTotal}>{usdt(closedTotal, true)}</Signed></div><div className="muted">từ các lệnh đã đóng</div></div>
        <div className="card stat"><div className="stat-label">Lãi/lỗ đang mở</div><div className="stat-value"><Signed v={unrealized}>{usdt(unrealized, true)}</Signed></div><div className="muted">chưa chốt, đổi theo giá</div></div>
      </section>

      <section>
        <h2>Từng bot</h2>
        <div className="bots">
          {bots.map((b) => {
            const st = botStatus(b, now);
            const h = held.filter((t) => t.bot_id === b.id).length;
            const p = pending.filter((t) => t.bot_id === b.id).length;
            return (
              <article key={b.id} className="card bot">
                <div className="bot-head">
                  <h3>{b.name}</h3>
                  <span className={`pill ${st.cls}`}>{st.label}</span>
                </div>
                <p className="muted small">{mode(b, open)} · chiến lược {b.strategy ?? '–'} · nến {b.timeframe ?? '–'}</p>
                <dl>
                  <dt>Số dư</dt><dd>{usdt(b.balance_total)} <span className="muted">/ vốn {usdt(b.starting_capital)}</span></dd>
                  <dt>Lãi/lỗ tổng</dt><dd><Signed v={b.profit_all_abs}>{usdt(b.profit_all_abs, true)} ({pct(b.profit_all_ratio)})</Signed></dd>
                  <dt>Đang giữ</dt><dd>{h} / tối đa {b.max_open_trades ?? '–'} lệnh</dd>
                  <dt>Lệnh chờ mua</dt><dd>{p}</dd>
                  <dt>Đã đóng</dt><dd>{b.closed_trade_count ?? 0} lệnh{b.closed_trade_count ? ` (thắng ${b.winning_trades ?? 0}, thua ${b.losing_trades ?? 0})` : ''}</dd>
                </dl>
                {!b.online && b.error ? <p className="error small">Lỗi: {b.error}</p> : null}
                <p className="muted small">Bot trả lời lần cuối {ago(b.last_seen, now)}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2>Lãi/lỗ tổng theo thời gian (USDT)</h2>
        <p className="muted small">Gồm lãi/lỗ đã chốt và lãi/lỗ của lệnh đang giữ. Đường nằm trên mốc 0 là đang lời.</p>
        <ProfitChart series={series} />
        {tableTimes.length > 0 && (
          <details>
            <summary>Xem số liệu dạng bảng</summary>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Thời điểm</th>{bots.map((b) => <th key={b.id} className="num">{b.name}</th>)}</tr></thead>
                <tbody>
                  {tableTimes.map((t) => (
                    <tr key={t}>
                      <td>{dateTime(new Date(t))}</td>
                      {bots.map((b) => {
                        const v = snapshots.find((s) => s.bot_id === b.id && s.at.getTime() === t)?.profit_all_abs;
                        return <td key={b.id} className="num"><Signed v={v}>{usdt(v, true)}</Signed></td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </section>

      <section className="card">
        <h2>Vị thế đang giữ ({held.length})</h2>
        <p className="muted small">Lệnh mua đã khớp, bot đang giữ coin và chờ bán.</p>
        {held.length === 0 ? <p className="muted">Không có.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Bot</th><th>Coin</th><th className="num">Giá vào</th><th className="num">Giá hiện tại</th><th className="num">Lãi/lỗ</th><th className="num">Vốn bỏ ra</th><th>Giữ được</th><th className="num">Giá cắt lỗ</th><th className="num">Giá thanh lý</th></tr></thead>
              <tbody>
                {held.map((t) => (
                  <tr key={`${t.bot_id}-${t.trade_id}`}>
                    <td>{names.get(t.bot_id)}</td>
                    <td><strong>{coin(t.pair)}</strong>{t.is_short ? <span className="muted"> bán khống</span> : null}{t.leverage && t.leverage > 1 ? <span className="muted"> {t.leverage}x</span> : null}</td>
                    <td className="num">{price(t.open_rate)}</td>
                    <td className="num">{price(t.current_rate)}</td>
                    <td className="num"><Signed v={t.profit_abs}>{usdt(t.profit_abs, true)} ({pct(t.profit_ratio)})</Signed></td>
                    <td className="num">{usdt(t.stake_amount)}</td>
                    <td>{duration(t.open_at, null, now)}</td>
                    <td className="num">{price(t.stop_loss_abs)}</td>
                    <td className="num">{price(t.liquidation_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Lệnh chờ mua ({pending.length})</h2>
        <p className="muted small">Lệnh đặt sẵn ở giá thấp hơn giá hiện tại; chỉ khớp khi giá rơi xuống tới mức đó. Bot tự hủy và đặt lại theo giá mới khoảng 15 phút một lần.</p>
        {pending.length === 0 ? <p className="muted">Không có.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Bot</th><th>Coin</th><th className="num">Giá đặt mua</th><th className="num">Giá hiện tại</th><th className="num">Giá phải giảm thêm</th><th className="num">Vốn dự kiến</th><th>Đặt lúc</th></tr></thead>
              <tbody>
                {pending.map((t) => {
                  const target = t.pending_price ?? t.open_rate;
                  const gap = target && t.current_rate ? (t.current_rate - target) / t.current_rate : null;
                  return (
                    <tr key={`${t.bot_id}-${t.trade_id}`}>
                      <td>{names.get(t.bot_id)}</td>
                      <td><strong>{coin(t.pair)}</strong></td>
                      <td className="num">{price(target)}</td>
                      <td className="num">{price(t.current_rate)}</td>
                      <td className="num">{gap === null ? '–' : pct(gap, false)}</td>
                      <td className="num">{usdt(t.stake_amount)}</td>
                      <td>{dateTime(t.open_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Lệnh đã đóng (100 lệnh gần nhất)</h2>
        {closed.length === 0 ? <p className="muted">Chưa có lệnh nào đóng.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Bot</th><th>Coin</th><th>Mở lúc</th><th>Đóng lúc</th><th>Thời gian giữ</th><th className="num">Giá vào</th><th className="num">Giá ra</th><th className="num">Lãi/lỗ</th><th>Lý do đóng</th></tr></thead>
              <tbody>
                {closed.map((t) => (
                  <tr key={`${t.bot_id}-${t.trade_id}`}>
                    <td>{names.get(t.bot_id)}</td>
                    <td><strong>{coin(t.pair)}</strong>{t.is_short ? <span className="muted"> bán khống</span> : null}</td>
                    <td>{dateTime(t.open_at)}</td>
                    <td>{dateTime(t.close_at)}</td>
                    <td>{duration(t.open_at, t.close_at)}</td>
                    <td className="num">{price(t.open_rate)}</td>
                    <td className="num">{price(t.close_rate)}</td>
                    <td className="num"><Signed v={t.profit_abs}>{usdt(t.profit_abs, true)} ({pct(t.profit_ratio)})</Signed></td>
                    <td>{exitReason(t.exit_reason)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card glossary">
        <h2>Giải thích nhanh</h2>
        <dl>
          <dt>Spot</dt><dd>Mua coin thật bằng tiền của mình, chỉ lời khi giá tăng.</dd>
          <dt>Futures, đòn bẩy 5x/10x</dt><dd>Giao dịch hợp đồng, lời/lỗ được nhân 5 hoặc 10 lần so với biến động giá. Giá đi ngược đủ xa thì bị thanh lý (mất phần vốn ký quỹ của lệnh).</dd>
          <dt>Lãi/lỗ đã chốt</dt><dd>Tiền lời/lỗ thật sự từ các lệnh đã bán xong.</dd>
          <dt>Lãi/lỗ đang mở</dt><dd>Lời/lỗ tạm tính của lệnh đang giữ, thay đổi theo giá, chỉ thành thật khi bán.</dd>
          <dt>Giá cắt lỗ</dt><dd>Mức giá mà bot sẽ bán để chặn lỗ.</dd>
          <dt>Dry-run</dt><dd>Bot chạy với tiền ảo trên giá thật để thử chiến lược, không đặt lệnh thật lên sàn.</dd>
        </dl>
      </section>
    </main>
  );
}
