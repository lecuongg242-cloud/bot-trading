// Định dạng số và thời gian kiểu Việt Nam, giờ Việt Nam.
const TZ = 'Asia/Ho_Chi_Minh';

export function usdt(v: number | null | undefined, signed = false): string {
  if (v === null || v === undefined) return '–';
  const s = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  return signed && v > 0 ? `+${s}` : s;
}

export function pct(ratio: number | null | undefined, signed = true): string {
  if (ratio === null || ratio === undefined) return '–';
  const s = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(ratio * 100);
  return `${signed && ratio > 0 ? '+' : ''}${s}%`;
}

/** Giá coin: giữ khoảng 5 chữ số có nghĩa. */
export function price(v: number | null | undefined): string {
  if (v === null || v === undefined) return '–';
  return new Intl.NumberFormat('vi-VN', { maximumSignificantDigits: 5 }).format(v);
}

export function dateTime(d: Date | null | undefined): string {
  if (!d) return '–';
  return new Intl.DateTimeFormat('vi-VN', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(d);
}

export function ago(d: Date | null | undefined, now = Date.now()): string {
  if (!d) return 'chưa có';
  const s = Math.max(0, Math.round((now - d.getTime()) / 1000));
  if (s < 60) return `${s} giây trước`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} phút trước`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h} giờ trước`;
  return `${Math.round(h / 24)} ngày trước`;
}

export function duration(from: Date | null, to: Date | null = null, now = Date.now()): string {
  if (!from) return '–';
  const min = Math.max(0, Math.round(((to?.getTime() ?? now) - from.getTime()) / 60000));
  if (min < 60) return `${min} phút`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} giờ ${min % 60} phút`;
  return `${Math.floor(h / 24)} ngày ${h % 24} giờ`;
}

/** 'ARB/USDT:USDT' -> 'ARB' */
export function coin(pair: string): string {
  return pair.split('/')[0];
}

const EXIT_REASONS: Record<string, string> = {
  roi: 'Chốt lời theo mục tiêu',
  stop_loss: 'Cắt lỗ',
  stoploss_on_exchange: 'Cắt lỗ (lệnh trên sàn)',
  trailing_stop_loss: 'Cắt lỗ đuổi theo giá',
  exit_signal: 'Tín hiệu thoát',
  force_exit: 'Đóng tay',
  emergency_exit: 'Đóng khẩn cấp',
  liquidation: 'Bị thanh lý',
};

export function exitReason(r: string | null): string {
  if (!r) return '–';
  return EXIT_REASONS[r] ?? r;
}
