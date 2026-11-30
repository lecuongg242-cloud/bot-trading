# Dự án bot trading Binance (Freqtrade)

Người dùng nói tiếng Việt và gần như chưa có nền tảng tài chính: trả lời bằng tiếng Việt, giải thích thuật ngữ khi dùng lần đầu.

## Kho kiến thức

Thư mục [knowledge/](knowledge/README.md) chứa kiến thức trading và tài chính đã gắn nhãn mức độ kiểm chứng. Đọc file liên quan trước khi tư vấn, đề xuất chiến lược, đổi đòn bẩy hoặc đọc kết quả backtest:

- `knowledge/01-thi-truong-va-san-pham.md`: Spot, Futures, đòn bẩy, thanh lý, funding, phí, giới hạn lệnh của Binance.
- `knowledge/02-quan-ly-rui-ro.md`: khối lượng lệnh, sụt giảm, tỷ lệ thắng hòa vốn, Kelly, đòn bẩy.
- `knowledge/03-chien-luoc-va-bang-chung.md`: các họ chiến lược và bằng chứng nghiên cứu.
- `knowledge/04-backtest-va-kiem-chung.md`: bẫy backtest, quy trình kiểm chứng, cách đọc chỉ số.
- `knowledge/05-bai-hoc-du-an.md`: số liệu đã đo, hiểu biết về Freqtrade, bài học vận hành, trạng thái bot.

Khi học được điều mới đã kiểm chứng, cập nhật file tương ứng kèm nhãn và nguồn. Số liệu của sàn (phí, lệnh tối thiểu) phải tra lại trước khi dùng cho tiền thật.

## Cấu trúc

- `.venv/`: Python 3.12 với Freqtrade 2026.10. Lệnh: `.\.venv\Scripts\freqtrade.exe`.
- `user_data/strategies/TrendBreakout.py`: chiến lược (Spot, Futures, Futures 10x).
- `user_data/strategies/DipBuy.py`: chiến lược mua bằng lệnh chờ dưới đáy 24 giờ (Spot; Futures 5x bản 4 coin `DipBuyFutures5x` và bản 43 coin tối đa 5 lệnh `DipBuyFutures5xWide` đang chạy, và bản ưu tiên coin gần mức mua `DipBuyFutures5xNearest` đã thử rồi bỏ).
- `user_data/config_*.json`: cấu hình từng bot. Chứa mật khẩu giao diện web và có thể chứa API key: không in nội dung ra, không đưa lên mạng.
- `run_*.ps1`: khởi động từng bot; `start_all.ps1` khởi động tất cả (5 bot dry-run, cổng 9080–9084; danh sách trong `knowledge/05-bai-hoc-du-an.md`).
- `dashboard/`: trang theo dõi (Next.js 16, đưa lên Vercel) và chương trình đồng bộ `dashboard/sync/sync.mjs` (chạy bằng `run_sync.ps1`, ghi số liệu bot lên Postgres). Chuỗi kết nối nằm trong `.env.local` ở thư mục gốc (không đưa lên GitHub). Chi tiết trong `dashboard/README.md`. Next.js 16 khác bản cũ (middleware đổi thành `proxy.ts`...): đọc `dashboard/node_modules/next/dist/docs/` trước khi sửa.
- `README.md`: hướng dẫn vận hành cho người dùng.
- Git: kho công khai `github.com/lecuongg242-cloud/bot-trading`, nhánh `main`. `.gitignore` chặn `user_data/config_*.json`, dữ liệu, nhật ký và cơ sở dữ liệu; chỉ đưa lên các file mẫu `config_*.example.json` (đã thay mật khẩu bằng chữ giữ chỗ). Khi sửa cấu hình thật, cập nhật file mẫu tương ứng. `setup.ps1` và `requirements.txt` dùng để cài trên máy mới.

## Quy tắc làm việc

- **Tiền thật**: không chuyển `dry_run` sang `false` khi người dùng chưa nói rõ bật bot nào. Người dùng tự điền API key; không yêu cầu họ gửi key vào khung chat.
- **Trung thực về kết quả**: backtest lỗ thì báo lỗ. Nêu rõ điều kiện của mỗi con số (vốn bot dùng, đòn bẩy, giai đoạn, nhóm coin). Không chỉnh tham số cho đến khi đẹp.
- **Sau mỗi thay đổi cấu hình hoặc chiến lược**: chạy lại backtest trước khi so sánh với số liệu cũ, rồi cập nhật README và `knowledge/05-bai-hoc-du-an.md`.
- **Dừng và khởi động lại bot**: tìm tiến trình theo tên file cấu hình trong dòng lệnh (bot chạy dưới tên `python.exe`), xác nhận không còn bản cũ rồi mới khởi động. Chi tiết trong `knowledge/05-bai-hoc-du-an.md`.
- **Thử nghiệm chiến lược** đặt ở thư mục tạm, chỉ đưa vào `user_data/strategies/` khi đã chọn.
