# Thị trường và sản phẩm

## Spot và Futures

| | Spot | Futures vĩnh cửu (perpetual, USDⓈ-M) |
|---|---|---|
| Bản chất | Mua bán coin thật, sở hữu coin trong ví | Hợp đồng đặt cược theo giá, không sở hữu coin, không có ngày đáo hạn |
| Chiều lệnh | Chỉ kiếm lời khi giá lên (long) | Long và short (kiếm lời khi giá xuống) |
| Đòn bẩy | Không | Có |
| Lỗ tối đa | Coin về 0 thì mất số tiền đã mua | Mất toàn bộ ký quỹ của vị thế (isolated) hoặc cả ví (cross) |
| Chi phí giữ lệnh | Không | Funding, trả hoặc nhận định kỳ |

## Đòn bẩy, ký quỹ, thanh lý

- **Giá trị vị thế (notional)** = ký quỹ × đòn bẩy. Lãi lỗ tính trên giá trị vị thế, không phải trên ký quỹ. [Toán]
- **Lãi lỗ trên ký quỹ** ≈ biến động giá × đòn bẩy. Giá đi ngược 5% ở 10x là mất 50% ký quỹ. [Toán]
- **Thanh lý**: khi ký quỹ còn lại xuống dưới mức ký quỹ duy trì, sàn đóng vị thế. Khoảng cách tới giá thanh lý ≈ 1/đòn bẩy − tỷ lệ ký quỹ duy trì. Ước lượng thô: 2x khoảng 50%, 5x khoảng 20%, 10x khoảng 10%, 20x khoảng 5%. [Toán, bỏ qua phí và các bậc ký quỹ]
- **Ký quỹ duy trì** trên Binance tính theo bậc: giá trị vị thế × tỷ lệ duy trì của bậc − một khoản khấu trừ của bậc. Vị thế càng lớn, tỷ lệ càng cao. [Nguồn 3]
- **Thanh lý dựa trên giá đánh dấu (mark price)**, không phải giá khớp cuối. Mark price là trung vị của ba giá, nhằm tránh thanh lý do giá bị giật trong chốc lát. [Nguồn 2, 3]
- **Isolated và cross**: isolated giới hạn mức lỗ ở ký quỹ của từng vị thế; cross dùng cả số dư ví Futures làm ký quỹ, nên một vị thế xấu có thể kéo theo cả ví. Dự án này dùng isolated. [Chung]

Hệ quả cho thiết kế: stoploss phải nằm gần hơn hẳn so với giá thanh lý. Stoploss 5% theo giá kết hợp đòn bẩy 20x thì stoploss trùng với mức thanh lý. [Đo, xem file 05]

## Funding

- Funding là khoản thanh toán định kỳ giữa bên long và bên short để giữ giá hợp đồng gần giá spot. Funding dương thì long trả short, funding âm thì ngược lại. [Chung]
- Số tiền funding = giá trị vị thế × funding rate, trong đó giá trị vị thế tính theo mark price. [Nguồn 2]
- Trên Binance, funding được thanh toán mỗi 8 giờ, lúc 00:00, 08:00 và 16:00 UTC. Thành phần lãi suất mặc định là 0,03% mỗi ngày, tức 0,01% mỗi kỳ. [Nguồn 2] Một số hợp đồng có thể có chu kỳ ngắn hơn; kiểm tra từng hợp đồng. [Chung]
- Binance đã đăng thông báo ngày 18/09/2025 về việc cập nhật công thức funding và mark price. Chi tiết chưa được tra lại. [Nguồn 2]
- Chỉ ai đang giữ vị thế tại thời điểm thanh toán mới trả hoặc nhận funding. [Chung]

## Phí giao dịch trên Binance (người dùng thường)

| | Maker | Taker | Trả phí bằng BNB |
|---|---|---|---|
| Spot | 0,10% | 0,10% | Giảm 25%, còn 0,075% |
| Futures USDⓈ-M | 0,02% | 0,05% | Giảm 10% |

[Nguồn 1; khớp với giá trị đọc từ API ngày 28/11/2026: Spot 0,1%/0,1%, Futures 0,02%/0,05% (Đo)]

- **Maker** là lệnh nằm chờ trong sổ lệnh (limit chưa khớp ngay). **Taker** là lệnh khớp ngay với lệnh đang chờ (market, hoặc limit vượt giá). [Chung]
- Phí Futures tính trên giá trị vị thế, nên tính theo ký quỹ thì phí nhân với đòn bẩy. Ở 10x, một lượt vào và ra bằng taker tốn khoảng 1% ký quỹ. [Toán]
- Một lượt mua rồi bán trên Spot tốn khoảng 0,2% giá trị lệnh. Chiến lược có lãi trung bình mỗi lệnh dưới mức này sẽ lỗ. [Toán]
- Phí thay đổi theo cấp VIP và chương trình khuyến mãi. Tra bảng phí hiện hành trước khi chạy thật.

## Giới hạn lệnh trên Binance

Đọc từ API ngày 28/11/2026. [Đo]

- **Spot**: giá trị lệnh tối thiểu 5 USDT cho các cặp đã kiểm tra.
- **Futures USDⓈ-M**: phần lớn các cặp là 5 USDT; ETH, LINK, LTC, BCH là 20 USDT; BTC là 50 USDT.
- Freqtrade cộng thêm phần dự trữ cho stoploss, nên mức vốn tối thiểu thực tế mỗi lệnh cao hơn giá trị trên.

## Khung nến

Binance cung cấp các khung 1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 8h, 12h, 1d và dài hơn. Không có khung 10 phút; muốn dùng phải tự gộp từ nến 5 phút. [Chung]

## Loại lệnh

- **Market**: khớp ngay ở giá tốt nhất hiện có; chịu trượt giá. [Chung]
- **Limit**: khớp ở giá đặt hoặc tốt hơn; có thể không khớp. [Chung]
- **Stop (stoploss)**: lệnh chờ, kích hoạt khi giá chạm mức đặt. Stop dạng market gần như chắc chắn khớp nhưng có thể ở giá xấu hơn mức đặt khi thị trường chạy nhanh. [Chung]
- **Trượt giá (slippage)**: chênh lệch giữa giá mong muốn và giá khớp thật. Lớn hơn ở coin thanh khoản thấp và lúc biến động mạnh. Backtest thường giả định không có trượt giá. [Chung]

## Môi trường thử của Binance

- **Testnet** và **Demo Trading** là thị trường riêng, giá không giống thị trường thật. Freqtrade tắt Demo Trading cho Binance vì lý do này. [Đo: mã nguồn Freqtrade 2026.10]
- Để thử chiến lược với giá thật, dùng chế độ dry-run của Freqtrade.

## Nguồn

1. Binance, bảng phí Futures: https://www.binance.com/support/faq/360033544231 và hướng dẫn phí trên Binance Square: https://www.binance.com/square/post/25992597333673
2. Binance, Introduction to Binance Futures Funding Rates: https://www.binance.com/en/support/faq/360033525031 ; thông báo cập nhật công thức 18/09/2025: https://www.binance.com/en-AE/support/announcement/detail/c00588a7e8504b3eb28d02a2da00530b
3. Binance, Futures Liquidation Protocols: https://www.binance.com/en-AE/support/faq/360033525271
