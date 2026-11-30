# Trang theo dõi bot

Trang web (Next.js 16) hiển thị tình hình các bot Freqtrade, đọc từ cơ sở dữ liệu Postgres. Chỉ xem, không điều khiển bot.

```
máy chạy bot                                 trên mạng
┌───────────────────────┐                ┌──────────────────┐      ┌─────────────────┐
│ 5 bot (127.0.0.1:908x)│ ← hỏi mỗi phút │                  │      │                 │
│ sync/sync.mjs ────────┼───────────────→│ Postgres         │ ←────│ Trang (Vercel)  │
│ (run_sync.ps1)        │   ghi số liệu  │ (Supabase)       │ đọc  │ có mật khẩu     │
└───────────────────────┘                └──────────────────┘      └─────────────────┘
```

## Thành phần

| Đường dẫn | Vai trò |
|---|---|
| `db/001-bot-monitor.sql` | Tạo 3 bảng `monitor_bot`, `monitor_trade`, `monitor_snapshot`; bật RLS để khóa công khai của Supabase không đọc được. |
| `sync/sync.mjs` | Chạy trên máy có bot. Mỗi 60 giây gọi API của từng bot (`show_config`, `status`, `profit`, `balance`, `trades`) và ghi lên Postgres; mỗi 15 phút lưu một ảnh chụp lãi/lỗ cho biểu đồ. Mật khẩu API của bot không bao giờ được ghi lên cơ sở dữ liệu. |
| `app/` | Trang chính và trang đăng nhập. |
| `proxy.ts`, `lib/session.ts` | Chặn truy cập khi chưa đăng nhập. Phiên đăng nhập là cookie ký bằng HMAC, hạn 30 ngày. |

## Biến môi trường

| Biến | Ở đâu | Ý nghĩa |
|---|---|---|
| `DATABASE_URL` | `.env.local` ở thư mục gốc dự án (cho chương trình đồng bộ) **và** Vercel | Chuỗi kết nối Postgres. Trên Vercel nên dùng chuỗi qua pooler của Supabase (cổng 6543, "Transaction pooler"). |
| `DASHBOARD_PASSWORD` | Vercel | Mật khẩu đăng nhập trang. |
| `SESSION_SECRET` | Vercel | Chuỗi ngẫu nhiên ít nhất 32 ký tự để ký cookie. Đổi chuỗi này thì mọi phiên đăng nhập cũ hết hiệu lực. |

## Cài đặt lần đầu

1. **Tạo cơ sở dữ liệu**: tạo một project trên https://supabase.com (gói miễn phí đủ dùng). Vào *Connect* lấy chuỗi kết nối, điền vào `.env.local` ở thư mục gốc dự án theo mẫu `.env.example`.
2. **Tạo bảng** (từ thư mục gốc dự án): `run-sql dashboard/db/001-bot-monitor.sql`.
3. **Chạy đồng bộ**: `.\run_sync.ps1` (hoặc `.\start_all.ps1`, tự bật khi có `DATABASE_URL`). Thử một vòng rồi thoát: `node dashboard/sync/sync.mjs --once`.
4. **Đưa trang lên Vercel**: tạo project từ kho GitHub, *Root Directory* = `dashboard`, khai báo 3 biến môi trường ở trên, rồi Deploy. Mỗi lần đẩy code lên nhánh `main`, Vercel tự build lại.

## Chạy thử trên máy

```powershell
cd dashboard
# tạo dashboard\.env.local với DATABASE_URL, DASHBOARD_PASSWORD, SESSION_SECRET
npm run dev   # http://localhost:3000
```
