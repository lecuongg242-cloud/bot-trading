# Backtest và kiểm chứng

Backtest là chạy chiến lược trên dữ liệu quá khứ. Nó loại được chiến lược tồi, nhưng không chứng minh được chiến lược tốt.

## Các bẫy làm backtest đẹp giả

| Bẫy | Mô tả | Cách phòng |
|---|---|---|
| Quá khớp (overfitting) | Chỉnh tham số cho đến khi kết quả đẹp trên dữ liệu đã có | Giới hạn số lần thử; kiểm tra trên dữ liệu chưa dùng |
| Nhìn trước tương lai (look-ahead) | Tín hiệu dùng thông tin chưa có tại thời điểm ra quyết định | Chỉ dùng nến đã đóng; dịch chỉ báo đi một nến; chạy công cụ kiểm tra của Freqtrade |
| Sai lệch do sống sót (survivorship) | Chỉ thử trên các coin còn niêm yết hôm nay | Ghi nhận kết quả bị nghiêng về phía lạc quan; chọn coin bằng dữ liệu trước giai đoạn thử |
| Chọn lọc (selection bias) | Thử nhiều chiến lược rồi chỉ báo cáo cái tốt nhất | Ghi lại mọi biến thể đã thử; hạ kỳ vọng theo số lần thử |
| Bỏ qua chi phí | Không tính phí, trượt giá, funding | Luôn bật phí; trừ thêm biên an toàn cho trượt giá |
| Giả định khớp lệnh lý tưởng | Stoploss khớp đúng giá đặt, lệnh limit luôn khớp | Coi kết quả là giới hạn trên, nhất là với coin biến động mạnh |
| Mẫu nhỏ | Kết luận từ vài chục lệnh hoặc một giai đoạn thị trường | Cần nhiều lệnh và nhiều giai đoạn (tăng, giảm, đi ngang) |

[Chung]

## Nghiên cứu về quá khớp

- Bailey, Borwein, López de Prado và Zhu, "The Probability of Backtest Overfitting": đưa ra phương pháp (CSCV) để ước lượng xác suất một backtest bị quá khớp. Ý chính: càng thử nhiều cấu hình trên cùng một bộ dữ liệu, càng nhiều kết quả đẹp giả. [Nguồn 1]
- Bailey và López de Prado, "The Deflated Sharpe Ratio": hiệu chỉnh chỉ số Sharpe theo số lần thử và theo phân phối lợi nhuận không chuẩn. Kết quả tốt nhất trong nhiều lần thử không đại diện cho một lần thử điển hình. [Nguồn 2]
- Hệ quả thực hành: với mỗi lần thử thêm, kết quả tốt nhất càng ít đáng tin. Ghi lại số biến thể đã thử cùng với kết quả.

## Quy trình kiểm chứng

1. **Chia dữ liệu trước khi thử**: một phần để phát triển (in-sample), một phần để kiểm tra (out-of-sample) chỉ dùng một lần sau khi đã chốt chiến lược.
2. **Giới hạn số biến thể** và quyết định trước tiêu chí chọn.
3. **Kiểm tra độ bền**: kết quả có giữ được khi đổi nhẹ tham số, đổi nhóm coin, đổi giai đoạn không. Kết quả đổi dấu khi thay đổi nhỏ nghĩa là không có lợi thế ổn định.
4. **Dry-run** với giá thật trong vài tuần, so với backtest cùng giai đoạn.
5. **Chạy thật với vốn nhỏ**, tăng dần khi kết quả thật khớp với kỳ vọng.

Dữ liệu out-of-sample chỉ còn giá trị khi chưa bị dùng để ra quyết định. Sau khi đã xem kết quả trên đó và chỉnh chiến lược, nó trở thành in-sample. [Chung]

## Cách đọc các chỉ số

- **Tổng lợi nhuận**: luôn so với mức thay đổi của thị trường trong cùng giai đoạn. [Chung]
- **Sụt giảm lớn nhất (max drawdown)**: mức giảm lớn nhất từ đỉnh xuống đáy. Đây là con số quyết định chiến lược có chịu đựng được không. [Chung]
- **Profit factor**: tổng lãi chia tổng lỗ. Trên 1 là có lãi; giá trị chỉ hơi trên 1 (ví dụ 1,05) dễ biến mất khi tính trượt giá. [Chung]
- **Tỷ lệ thắng**: phải đọc cùng tỷ lệ lãi/lỗ trung bình, xem file 02. [Toán]
- **Sharpe**: lợi nhuận trung bình chia độ lệch chuẩn của lợi nhuận, quy theo năm. Sharpe rất cao trong backtest ngắn thường là dấu hiệu quá khớp. [Chung]
- **Số lệnh**: vài chục lệnh là quá ít để kết luận. [Chung]
- **Phân bổ lợi nhuận**: kiểm tra lợi nhuận có dồn vào một coin hoặc một tháng không. Nếu bỏ phần đó đi mà kết quả về 0 thì chiến lược phụ thuộc vào may mắn. [Chung]

## Dry-run khác backtest thế nào

- Dry-run dùng giá thật theo thời gian thực nên không thể nhìn trước tương lai, và phản ánh đúng thời gian vận hành.
- Dry-run vẫn giả định khớp lệnh, không tác động thị trường, không gặp lỗi API thật.
- Dry-run vài tuần chỉ phủ một giai đoạn thị trường; nó xác nhận bot hoạt động đúng nhiều hơn là xác nhận chiến lược có lãi.

[Chung]

## Nguồn

1. Bailey, Borwein, López de Prado, Zhu, "The Probability of Backtest Overfitting": https://papers.ssrn.com/abstract=2326253
2. Bailey, López de Prado, "The Deflated Sharpe Ratio": https://papers.ssrn.com/abstract=2460551
