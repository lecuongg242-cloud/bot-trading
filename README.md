# Bot trading Binance (Freqtrade)

Hai bot chạy độc lập trên nến 15 phút, cùng một chiến lược bám xu hướng:

| | Bot Spot | Bot Futures |
|---|---|---|
| Vốn | 50 USDT | 50 USDT |
| Chiều lệnh | Chỉ long | Long và short |
| Đòn bẩy | Không | 2x (3x cho ETH, LINK, LTC để đủ giá trị lệnh tối thiểu 20 USDT), ký quỹ isolated |
| Vốn bot được dùng | 50 USDT | 25 USDT (một nửa, để giảm mức sụt giảm) |
| Số lệnh cùng lúc | Tối đa 4 | Tối đa 3 |
| Giao diện web | http://127.0.0.1:9080 | http://127.0.0.1:9081 |
| Cấu hình | `user_data/config_spot.json` | `user_data/config_futures.json` |

**Trạng thái hiện tại: dry-run** (giá thật, tiền ảo, không cần API key).

## Chiến lược

File: `user_data/strategies/TrendBreakout.py`

1. Xác định xu hướng lớn trên nến 4h bằng EMA 50 và EMA 150.
2. Vào lệnh khi nến 15m đóng cửa vượt đỉnh 24 giờ (long, xu hướng tăng) hoặc thủng đáy 24 giờ (short, xu hướng giảm, chỉ Futures).
3. Thoát khi giá thủng đáy 12 giờ (long) hoặc vượt đỉnh 12 giờ (short), hoặc chạm stoploss 5% theo giá.

Chiến lược này thắng ít lệnh (30–45%) nhưng lệnh thắng lớn hơn lệnh thua. Nó lãi khi thị trường có xu hướng rõ và lỗ dần khi thị trường đi ngang.

## Kết quả backtest

Đã tính phí giao dịch. Giai đoạn 1 dùng để chọn chiến lược, giai đoạn 2 là dữ liệu chiến lược chưa thấy.

| Giai đoạn | Thị trường | Spot | Futures |
|---|---|---|---|
| 1: 01/12/2025 – 01/09/2026 | khoảng −30% | +1,7% (sụt giảm tối đa 12%) | −23,4% (sụt giảm tối đa 32%) |
| 2: 01/09/2026 – 28/11/2026 | khoảng −22% | +17,0% (sụt giảm tối đa 6%) | +39,3% (sụt giảm tối đa 12%) |
| Cả hai | | +19,1% | −4,2% |

Cách đọc: với Spot, 9 tháng đầu gần như hòa vốn và phần lớn lợi nhuận đến từ 3 tháng cuối. Với Futures nhóm coin lớn, kết quả cả năm dao động từ −4% đến +39% chỉ do thay đổi nhỏ trong cấu hình (cách chia vốn, đòn bẩy 2x hay 3x cho vài cặp), nghĩa là chiến lược chưa có lợi thế ổn định ở nhóm này. Phần trăm của Futures tính trên ví 50 USDT, trong đó bot chỉ được dùng 25 USDT. Dry-run là bước kiểm chứng tiếp theo.

Chạy lại backtest:

```powershell
.\.venv\Scripts\freqtrade.exe backtesting -c user_data\config_spot.json --userdir user_data -s TrendBreakout --timerange 20251201-20261128 --enable-protections
.\.venv\Scripts\freqtrade.exe backtesting -c user_data\config_futures.json --userdir user_data -s TrendBreakoutFutures --timerange 20251201-20261128 --enable-protections
```

## Vận hành

**Khởi động**: nhấp chuột phải vào `run_spot.ps1` và `run_futures.ps1`, chọn "Run with PowerShell" (mỗi bot một cửa sổ). Hoặc trong PowerShell:

```powershell
.\run_spot.ps1
.\run_futures.ps1
```

Để khởi động tất cả các bot một lần (bỏ qua bot đang chạy): nhấp chuột phải vào `start_all.ps1`, chọn "Run with PowerShell".

**Dừng**: nhấn Ctrl+C trong cửa sổ của bot, hoặc đóng cửa sổ.

**Xem kết quả**: mở http://127.0.0.1:9080 (Spot) hoặc http://127.0.0.1:9081 (Futures). Tên đăng nhập là `trader`, mật khẩu nằm ở mục `api_server.password` trong file cấu hình. Giao diện chỉ truy cập được từ chính máy này.

**Log**: `user_data/logs/spot.log` và `user_data/logs/futures.log`.

**Lưu ý**: bot chỉ chạy khi máy bật và cửa sổ bot còn mở. Sau khi khởi động lại máy phải chạy lại hai file `.ps1`. Nên tắt chế độ Sleep của Windows trong thời gian chạy.

## Trang theo dõi trên mạng (Vercel)

Trang web xem tình hình cả 5 bot từ điện thoại hoặc máy khác: trạng thái từng bot, số dư, lãi/lỗ, vị thế đang giữ, lệnh chờ mua, lệnh đã đóng và biểu đồ lãi/lỗ theo thời gian. Trang **chỉ xem**, không điều khiển được bot, và cần mật khẩu.

Cách hoạt động: bot chỉ nghe trên `127.0.0.1` nên Vercel không gọi thẳng được. Chương trình đồng bộ (`run_sync.ps1`) chạy trên máy này, mỗi phút hỏi các bot rồi ghi số liệu lên cơ sở dữ liệu Postgres (Supabase); trang trên Vercel đọc từ đó. Khi máy tắt, trang vẫn mở được nhưng báo "Mất liên lạc với máy chạy bot" và hiện số liệu cũ.

- Mã nguồn: thư mục `dashboard/` (Next.js). Hướng dẫn cài đặt chi tiết: [dashboard/README.md](dashboard/README.md).
- Chuỗi kết nối cơ sở dữ liệu nằm trong file `.env.local` ở thư mục gốc (không đưa lên GitHub; mẫu ở `.env.example`).
- `start_all.ps1` tự khởi động chương trình đồng bộ khi `.env.local` đã có `DATABASE_URL`. Nhật ký: `user_data/logs/sync.log`.

## Các lớp bảo vệ

- Stoploss 5% theo giá cho mọi lệnh. Ở Futures, stoploss được đặt sẵn trên sàn nên vẫn có hiệu lực khi máy tắt.
- Dính stoploss 3 lần trong 24 giờ: ngừng mở lệnh 12 giờ.
- Vốn sụt quá 20% trong 30 ngày: ngừng mở lệnh 7 ngày. Lưu ý đây là tạm ngừng, không phải dừng hẳn; trong backtest mức sụt giảm của Futures vẫn lên tới 25%.

## Nhóm coin biến động mạnh (thử nghiệm)

Hai bot dry-run bổ sung chạy cùng chiến lược trên 10 coin biến động mạnh: PUMP, ZEC, ENA, WLD, INJ, TAO, HYPE, FIL, UNI, NEAR. Nhóm này được chọn theo biên độ ngày trong tháng 8–11/2025, trước giai đoạn backtest.

| | Spot | Futures |
|---|---|---|
| Giao diện web | http://127.0.0.1:9082 | http://127.0.0.1:9083 |
| Cấu hình | `user_data/config_spot_volatile.json` | `user_data/config_futures_volatile.json` |
| Khởi động | `run_spot_volatile.ps1` | `run_futures_volatile.ps1` |
| Đòn bẩy | Không | 10x (lớp `TrendBreakoutFutures10x`) |
| Backtest 01/12/2025 – 28/11/2026 | +58,1% (sụt giảm tối đa 29,5%) | +272% (sụt giảm tối đa 70%) |

So với nhóm coin lớn: lợi nhuận cao hơn nhưng sụt giảm sâu hơn nhiều, và lợi nhuận dồn vào vài coin (ZEC, ENA).

### Backtest theo mức đòn bẩy (Futures, cả năm, bot dùng 25 USDT trong ví 50 USDT)

| Đòn bẩy | Coin lớn | Coin biến động mạnh |
|---|---|---|
| 2x | +7% (sụt giảm 29%) | +20,5% (sụt giảm 28%) |
| 5x | −17% (sụt giảm 50%) | +146% (sụt giảm 43%) |
| 10x | −48%, mất gần hết 25 USDT | +272% (sụt giảm 70%) |
| 20x | −49%, mất hết 25 USDT | −49%, mất hết 25 USDT, 11 lần bị thanh lý |

Ở 10x, mỗi lần chạm stoploss mất khoảng 50% ký quỹ của lệnh. Ở 20x, giá đi ngược khoảng 5% là bị thanh lý, trùng với mức stoploss, nên chiến lược này không dùng được 20x.

## Bot mua bằng lệnh chờ dưới đáy 24 giờ (thử nghiệm)

Bot dry-run thứ năm, chiến lược `DipBuy` trong `user_data/strategies/DipBuy.py`, chỉ chạy Spot, không đòn bẩy, trên 4 coin: PUMP, ZEC, ENA, WLD.

- Luôn đặt sẵn một lệnh mua chờ ở sâu dưới đáy 24 giờ, cách đáy 0,5 lần biên độ dao động ngày. Lệnh được đặt lại mỗi 15 phút theo giá mới.
- Khi giá cắm xuống tới đó, lệnh khớp. Bot bán khi giá hồi về giữa vùng dao động 24 giờ.
- Cắt lỗ khi giá giảm 15% dưới giá mua.

| | |
|---|---|
| Giao diện web | http://127.0.0.1:9084 |
| Cấu hình | `user_data/config_spot_dip.json` |
| Khởi động | `run_spot_dip.ps1` |
| Backtest 01/12/2025 – 28/11/2026 | +35,4%, 43 lệnh, 2 lần cắt lỗ, sụt giảm tối đa 7,4% |
| 9 tháng đầu / 3 tháng cuối | +26,7% / +6,8% |

### Bản Futures 5x của cùng chiến lược (43 coin, tối đa 5 lệnh)

Bot này chạy ở cổng 9081 thay cho bot "Futures, coin lớn" (đã dừng vì không có lợi thế ổn định; `config_futures.json` và `run_futures.ps1` vẫn còn trong thư mục nhưng không nằm trong `start_all.ps1`). Từ chiều 29/11/2026 bot chuyển từ 4 coin sang 43 coin với tối đa 5 lệnh, theo yêu cầu "ít lệnh cùng lúc, mỗi lệnh lớn hơn".

| | |
|---|---|
| Giao diện web | http://127.0.0.1:9081 |
| Cấu hình | `user_data/config_futures_dip.json` (ví ảo 100 USDT, tối đa 5 lệnh, mỗi lệnh 1/5 vốn) |
| Lớp chiến lược | `DipBuyFutures5xWide`: chỉ long, đòn bẩy 5x, ký quỹ isolated, đặt lệnh sâu hơn (K = 0,7), chọn 5 coin theo thứ tự trong danh sách |
| Khởi động | `run_futures_dip.ps1` |
| Backtest 01/12/2025 – 28/11/2026 | +377,4% (+377 USDT trên ví 100 USDT), 60 lệnh, 48 thắng, không lần nào chạm cắt lỗ, sụt giảm tối đa 5,1% |
| 9 tháng đầu / 3 tháng cuối | +223,6% / +47,3% |
| Bản đã thử rồi bỏ (`DipBuyFutures5xNearest`, ưu tiên 5 coin gần mức mua nhất) | +130,1%, 108 lệnh, 1 lần cắt lỗ, sụt giảm 35,9%; 9 tháng đầu +75,4%, 3 tháng cuối +31,1% |

Cách đọc kết quả này:

- **Lệnh chờ chưa khớp cũng chiếm chỗ.** Với tối đa 5 lệnh, tại mỗi thời điểm bot chỉ đặt lệnh chờ trên 5 coin, không phải cả 43. Bản đang chạy chọn theo thứ tự trong danh sách; bản ưu tiên 5 coin gần mức đặt mua nhất đã chạy thử vài phút tối 29/11/2026 rồi bỏ.
- **Ưu tiên coin gần mức mua cho nhiều lệnh hơn nhưng kết quả backtest kém hơn**: khoảng 2 lệnh mỗi tuần thay vì 1, lãi +130% thay vì +377%, sụt giảm 36% thay vì 5%. Khi thị trường sập, 5 chỗ bị lấp đầy ngay bởi những coin rơi đầu tiên.
- **Các con số này dao động lớn giữa các biến thể** (+130% đến +377% cả năm, sụt giảm 5% đến 36%), nên kết quả phụ thuộc nhiều vào việc coin nào giữ chỗ. Mỗi lần cắt lỗ mất khoảng 15% tài khoản.
- Mức K = 0,7 được chọn sau khi xem dữ liệu của chính năm này.

Bản cũ 4 coin (PUMP, ZEC, ENA, WLD; lớp `DipBuyFutures5x`, K = 0,5, ví 50 USDT, 4 lệnh): +242,5%, 48 lệnh, 3 lần cắt lỗ, sụt giảm 34,2%. Các mức đòn bẩy khác của bản đó: 2x +76,8% (sụt giảm 14,5%), 3x +125,5% (sụt giảm 21,3%), 10x với cắt lỗ 8% +75,7% (sụt giảm 62%).

Lưu ý: mẫu chỉ có 43 lệnh; mức đặt lệnh 0,5 được chọn sau khi thử ba mức; chiến lược mua khi giá đang rơi mạnh nên một coin sập hẳn sẽ gây lỗ 15% hoặc hơn trên lệnh đó. Bản short (bán chờ trên đỉnh) lỗ ở mọi mức đã thử nên không được dùng.

## Cài trên máy khác

Mã nguồn nằm ở https://github.com/lecuongg242-cloud/bot-trading (kho công khai).

1. Cài [Python 3.12](https://www.python.org/downloads/) và [Git](https://git-scm.com/download/win). Nếu dùng trang theo dõi, cài thêm [Node.js](https://nodejs.org/) bản 22 trở lên.
2. Mở PowerShell, chạy:
   ```powershell
   git clone https://github.com/lecuongg242-cloud/bot-trading.git
   cd bot-trading
   powershell -ExecutionPolicy Bypass -File .\setup.ps1
   ```
   `setup.ps1` cài Freqtrade đúng phiên bản (theo `requirements.txt`), cài giao diện web, và tạo các file `user_data/config_*.json` từ file mẫu `config_*.example.json` với mật khẩu giao diện web mới.
3. Khởi động: `.\start_all.ps1`. Mật khẩu đăng nhập nằm ở mục `api_server.password` trong `user_data/config_spot.json`.

Những thứ **không** nằm trên GitHub và không chuyển sang máy mới:

- File cấu hình thật `user_data/config_*.json` (chứa mật khẩu và có thể chứa API key). Nếu sau này chạy tiền thật, phải tự điền API key lại trên máy mới.
- Lịch sử lệnh của bot (các file `tradesv3.*.sqlite`): máy mới bắt đầu dry-run từ đầu.
- Dữ liệu giá để backtest (`user_data/data/`): tải lại bằng `freqtrade download-data` khi cần.
- File `.env.local` (chuỗi kết nối cơ sở dữ liệu của trang theo dõi): chép lại bằng tay. Chỉ để **một** máy chạy chương trình đồng bộ, nếu không hai máy sẽ ghi đè số liệu của nhau.

Khi chạy tiền thật, không chạy cùng một bot trên hai máy cùng lúc: hai bản sẽ đặt lệnh trùng nhau trên cùng tài khoản.

Đưa thay đổi mới lên GitHub: `git add -A`, `git commit -m "mô tả"`, `git push`. File `.gitignore` đã chặn các file cấu hình thật.

## Chuyển sang tiền thật

Chỉ làm sau khi dry-run 2–4 tuần cho kết quả không tệ hơn nhiều so với backtest.

1. Nạp USDT vào ví Spot và ví Futures (USDⓈ-M) trên Binance.
2. Tạo API key trên Binance: bật "Enable Reading", "Enable Spot & Margin Trading" và "Enable Futures"; **tắt "Enable Withdrawals"**; giới hạn theo IP nếu được.
3. Điền `key` và `secret` vào mục `exchange` của file cấu hình. Không gửi key cho ai và không đưa file cấu hình lên mạng.
4. Trong file cấu hình: đổi `"dry_run": true` thành `false`, và đổi tên file trong `db_url` từ `dryrun` thành `live`.
5. Với Futures: trên Binance, đặt "Position Mode" là One-way và "Asset Mode" là Single-Asset.
6. Khởi động lại bot.

Nên bật Spot trước, chạy ổn rồi mới bật Futures.

## Thông tin cần bạn cung cấp

- **Telegram (tùy chọn)**: nếu muốn nhận thông báo lệnh trên điện thoại, tạo bot qua @BotFather để lấy token, và lấy chat ID của bạn. Có hai giá trị này thì bật được thông báo trong file cấu hình.
- **Quyết định sau dry-run**: có bật tiền thật không, và bật Spot, Futures hay cả hai.
- **Máy chạy 24/7**: máy này có để bật liên tục được không, hay cần chuyển sang VPS.
