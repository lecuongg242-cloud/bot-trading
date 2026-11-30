'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export type ChartSeries = { id: string; name: string; points: [number, number][] }; // [thời điểm ms, lãi/lỗ USDT]

const H = 260;
const PAD = { top: 12, right: 16, bottom: 28, left: 56 };
const fmtNum = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const fmtTick = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const fmtDay = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit' });

function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) { min -= 1; max += 1; }
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const lo = Math.floor(min / step);
  const hi = Math.ceil(max / step);
  const out: number[] = [];
  for (let i = lo; i <= hi; i++) out.push(Number((i * step).toFixed(10)));
  return out;
}

/** Giá trị của một chuỗi tại thời điểm t: điểm gần nhất không sau t. */
function valueAt(points: [number, number][], t: number): number | null {
  let v: number | null = null;
  for (const [x, y] of points) { if (x <= t) v = y; else break; }
  return v;
}

export function ProfitChart({ series }: { series: ChartSeries[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);

  const times = useMemo(() => [...new Set(series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b), [series]);
  const drawable = times.length >= 2;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [drawable]);

  if (!drawable) {
    return <p className="muted chart-empty">Chưa đủ dữ liệu để vẽ. Biểu đồ có số liệu mới mỗi 15 phút, nên sẽ hiện sau khoảng nửa giờ.</p>;
  }

  const ys = series.flatMap((s) => s.points.map((p) => p[1]));
  const yTicks = niceTicks(Math.min(0, ...ys), Math.max(0, ...ys));
  const [y0, y1] = [yTicks[0], yTicks[yTicks.length - 1]];
  const [x0, x1] = [times[0], times[times.length - 1]];
  const iw = width - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const sx = (t: number) => PAD.left + ((t - x0) / (x1 - x0)) * iw;
  const sy = (v: number) => PAD.top + (1 - (v - y0) / (y1 - y0 || 1)) * ih;
  const span = x1 - x0;
  const xTickCount = Math.max(2, Math.min(6, Math.floor(iw / 120)));
  const xTicks = Array.from({ length: xTickCount }, (_, i) => x0 + (span * i) / (xTickCount - 1));
  const tickLabel = (t: number) => (span > 3 * 86_400_000 ? fmtDay.format(t) : fmtTick.format(t));

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const t = x0 + ((e.clientX - rect.left) / rect.width) * span;
    let best = times[0];
    for (const x of times) if (Math.abs(x - t) < Math.abs(best - t)) best = x;
    setHover(best);
  };

  // Đặt khung số liệu bên phải đường dóng, hoặc bên trái nếu sát mép phải.
  const tipW = Math.min(290, width - 8);
  const tipLeft = hover === null ? 0 : sx(hover) + 12 + tipW <= width ? sx(hover) + 12 : Math.max(0, sx(hover) - 12 - tipW);

  return (
    <div className="chart" ref={wrap}>
      <ul className="legend">
        {series.map((s, i) => (
          <li key={s.id}><span className="legend-key" style={{ background: `var(--series-${i + 1})` }} />{s.name}</li>
        ))}
      </ul>
      <div className="chart-plot">
        <svg width={width} height={H} role="img" aria-label="Lãi/lỗ tổng của từng bot theo thời gian, đơn vị USDT">
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={width - PAD.right} y1={sy(v)} y2={sy(v)} className={v === 0 ? 'axis-zero' : 'gridline'} />
              <text x={PAD.left - 8} y={sy(v)} className="tick" textAnchor="end" dominantBaseline="middle">{fmtNum.format(v)}</text>
            </g>
          ))}
          {xTicks.map((t, i) => (
            <text key={t} x={sx(t)} y={H - 8} className="tick" textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}>{tickLabel(t)}</text>
          ))}
          {series.map((s, i) => (
            <polyline key={s.id} fill="none" stroke={`var(--series-${i + 1})`} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
              points={s.points.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} />
          ))}
          {hover !== null && (
            <g>
              <line x1={sx(hover)} x2={sx(hover)} y1={PAD.top} y2={PAD.top + ih} className="crosshair" />
              {series.map((s, i) => {
                const v = valueAt(s.points, hover);
                return v === null ? null : <circle key={s.id} cx={sx(hover)} cy={sy(v)} r={4} fill={`var(--series-${i + 1})`} className="dot" />;
              })}
            </g>
          )}
          <rect x={PAD.left} y={PAD.top} width={iw} height={ih} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
        </svg>
        {hover !== null && (
          <div className="tooltip" style={{ left: tipLeft }}>
            <div className="tooltip-title">{fmtTick.format(hover)}</div>
            {series.map((s, i) => {
              const v = valueAt(s.points, hover);
              return (
                <div key={s.id} className="tooltip-row">
                  <span className="tooltip-key" style={{ background: `var(--series-${i + 1})` }} />
                  <strong>{v === null ? '–' : `${v > 0 ? '+' : ''}${fmtNum.format(v)}`}</strong>
                  <span className="muted">{s.name}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
