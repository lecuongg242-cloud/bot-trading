# Kho kiến thức trading và tài chính

Mục đích: kiến thức nền để ra quyết định trong dự án bot trading này. Đọc file liên quan trước khi tư vấn hoặc sửa chiến lược.

## Mục lục

| File | Nội dung | Đọc khi |
|---|---|---|
| [01-thi-truong-va-san-pham.md](01-thi-truong-va-san-pham.md) | Spot, Futures, đòn bẩy, thanh lý, funding, phí, loại lệnh, quy định của Binance | Giải thích khái niệm, tính phí, tính giá thanh lý |
| [02-quan-ly-rui-ro.md](02-quan-ly-rui-ro.md) | Khối lượng lệnh, stoploss, sụt giảm, đòn bẩy, công thức | Chọn vốn mỗi lệnh, đòn bẩy, giới hạn lỗ |
| [03-chien-luoc-va-bang-chung.md](03-chien-luoc-va-bang-chung.md) | Các họ chiến lược và bằng chứng nghiên cứu về hiệu quả | Đề xuất hoặc đánh giá chiến lược |
| [04-backtest-va-kiem-chung.md](04-backtest-va-kiem-chung.md) | Cách backtest đúng, các bẫy, cách đọc chỉ số | Chạy backtest, đọc kết quả, quyết định chạy thật |
| [05-bai-hoc-du-an.md](05-bai-hoc-du-an.md) | Số liệu đo được và lỗi đã gặp trong dự án này | Trước mọi thay đổi cấu hình hoặc vận hành bot |

## Mức độ kiểm chứng

Mỗi nhận định quan trọng được gắn một trong các nhãn sau:

- **[Nguồn]**: đã tra lại từ nguồn bên ngoài, có đường dẫn ở cuối file. Ngày tra: 28/11/2026.
- **[Đo]**: đo trực tiếp trong dự án (API Binance hoặc backtest), có thể chạy lại để kiểm tra.
- **[Toán]**: suy ra bằng số học, tự kiểm tra được.
- **[Chung]**: kiến thức phổ biến trong ngành, chưa tra lại nguồn trong lần viết này. Cần kiểm tra trước khi dựa vào cho quyết định có tiền thật.

## Quy tắc cập nhật

- Số liệu của sàn (phí, giá trị lệnh tối thiểu, công thức funding) thay đổi theo thời gian. Trước khi chạy tiền thật, tra lại trên trang chính thức của Binance.
- Khi thêm nhận định mới, ghi nhãn kiểm chứng và nguồn. Không ghi điều chưa kiểm tra dưới nhãn [Nguồn] hay [Đo].
- Khi một nhận định bị chứng minh là sai, sửa hoặc xóa nó, không để song song hai phiên bản.
- Kiến thức ở đây không phải lời khuyên đầu tư và không đảm bảo lợi nhuận.
