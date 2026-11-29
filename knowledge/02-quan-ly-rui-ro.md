# Quản lý rủi ro

Nguyên tắc nền: chiến lược quyết định có lợi thế hay không; quản lý rủi ro quyết định tài khoản có sống đủ lâu để lợi thế đó thể hiện hay không.

## Rủi ro mỗi lệnh

- **Mức lỗ khi chạm stoploss** = giá trị vị thế × khoảng cách stoploss theo giá. [Toán]
  - Ví dụ: vị thế 80 USDT, stoploss 5% theo giá: lỗ 4 USDT, bất kể ký quỹ là 8 USDT ở 10x hay 40 USDT ở 2x.
- **Thứ cần kiểm soát là giá trị vị thế so với tài khoản**, không phải con số đòn bẩy. Đòn bẩy cao với ký quỹ nhỏ có thể cho cùng mức rủi ro như đòn bẩy thấp với ký quỹ lớn. Đòn bẩy cao trở nên nguy hiểm khi giữ nguyên ký quỹ và để giá trị vị thế phình ra. [Toán]
- **Quy ước phổ biến**: mỗi lệnh rủi ro khoảng 0,5–2% tài khoản. Đây là quy ước kinh nghiệm, không phải kết quả nghiên cứu. [Chung]
- **Tính khối lượng lệnh từ rủi ro**: giá trị vị thế = (tài khoản × % rủi ro mỗi lệnh) / khoảng cách stoploss. Ví dụ tài khoản 50 USDT, rủi ro 2%, stoploss 5%: vị thế 20 USDT. [Toán]

## Sụt giảm (drawdown)

Sụt giảm là mức giảm từ đỉnh tài khoản xuống đáy sau đó. Mức lãi cần để gỡ lại lớn hơn mức đã mất: [Toán]

| Mất | Cần lãi để về lại đỉnh |
|---|---|
| 10% | 11% |
| 20% | 25% |
| 30% | 43% |
| 50% | 100% |
| 70% | 233% |
| 90% | 900% |

Hệ quả: tránh sụt giảm sâu quan trọng hơn tăng lợi nhuận. Sụt giảm trong thực tế thường sâu hơn trong backtest. [Chung]

## Tỷ lệ thắng và tỷ lệ lãi/lỗ

- Gọi R = lãi trung bình của lệnh thắng / lỗ trung bình của lệnh thua. **Tỷ lệ thắng hòa vốn** = 1 / (1 + R), chưa tính phí. [Toán]
  - R = 1: cần thắng trên 50%.
  - R = 2: cần thắng trên 33%.
  - R = 0,33 (thắng 1,4%, thua 4,2%): cần thắng trên 75%.
- **Kỳ vọng mỗi lệnh** = tỷ lệ thắng × lãi trung bình − tỷ lệ thua × lỗ trung bình − phí. Chiến lược chỉ đáng chạy khi kỳ vọng dương sau phí. [Toán]
- Tỷ lệ thắng cao không có nghĩa là có lãi. Chiến lược bám xu hướng thường thắng 30–45% số lệnh nhưng vẫn có thể lãi nhờ R lớn; chiến lược chốt lời sớm, cắt lỗ xa thường thắng nhiều lệnh nhưng lỗ tổng. [Đo, xem file 05]

## Tiêu chí Kelly

- Tỷ lệ vốn tối ưu mỗi lần đặt cược: f = p − (1 − p) / b, với p là xác suất thắng và b là tỷ lệ lãi/lỗ. [Toán]
- Kelly giả định biết chính xác p và b. Trong trading, hai số này chỉ là ước lượng từ dữ liệu quá khứ và thường bị ước lượng quá cao, nên dùng đủ Kelly dẫn tới sụt giảm rất sâu. Thực hành phổ biến là dùng một phần nhỏ của Kelly (một nửa hoặc ít hơn). [Chung]
- Nếu kỳ vọng âm, Kelly cho f ≤ 0: không nên giao dịch. [Toán]

## Đòn bẩy

- Đòn bẩy không tạo ra lợi thế; nó nhân cả lãi lẫn lỗ, và nhân luôn phí tính theo ký quỹ. [Toán]
- Nghiên cứu về giới hạn đòn bẩy cho nhà đầu tư cá nhân trên thị trường ngoại hối Mỹ (Heimer và Simsek, Journal of Financial Economics 2019): sau khi áp trần đòn bẩy năm 2010, khối lượng giao dịch giảm 23% và mức lỗ của nhóm dùng đòn bẩy cao giảm 40%. Kết quả này thuộc thị trường ngoại hối, không phải crypto. [Nguồn 1]
- Trong dự án này, cùng một chiến lược ở 20x mất hết vốn trên cả hai nhóm coin trong backtest. [Đo, xem file 05]
- Quy tắc thiết kế: chọn stoploss trước, rồi chọn đòn bẩy sao cho khoảng cách thanh lý lớn hơn khoảng cách stoploss ít nhất vài lần. [Chung]

## Các lớp bảo vệ ở cấp tài khoản

- **Stoploss đặt trên sàn**: vẫn có hiệu lực khi bot hoặc máy tắt. [Chung]
- **Giới hạn số lệnh mở cùng lúc** và **giới hạn vốn bot được dùng**. Các coin crypto thường biến động cùng chiều, nên nhiều vị thế cùng chiều thực chất là một vị thế lớn. [Chung]
- **Ngừng giao dịch khi sụt giảm vượt ngưỡng**. Lưu ý cách cài đặt: lớp MaxDrawdown của Freqtrade chỉ tạm ngừng một khoảng thời gian rồi chạy lại, nên nó không phải trần cứng cho mức sụt giảm. [Đo, xem file 05]
- **API key không có quyền rút tiền**, giới hạn theo IP. [Chung]
- **Chỉ dùng số tiền chấp nhận mất hết.** [Chung]

## Rủi ro ngoài chiến lược

- **Sự kiện đột ngột**: giá có thể nhảy qua mức stoploss; mức lỗ thực lớn hơn mức đặt. Ví dụ ngày 28/11/2026, WLFI giảm khoảng 55% trong 24 giờ. [Đo: dữ liệu Binance; nguyên nhân theo báo chí]
- **Rủi ro sàn và kỹ thuật**: sàn bảo trì, mất mạng, lỗi API, lỗi trong bot. [Chung]
- **Rủi ro vận hành**: cấu hình sai, chạy trùng hai bot trên cùng tài khoản. [Đo, xem file 05]

## Nguồn

1. Heimer, R. và Simsek, A. (2019), "Should Retail Investors' Leverage Be Limited?", Journal of Financial Economics 132(3): https://www.nber.org/papers/w24176 ; tóm tắt: https://corpgov.law.harvard.edu/2019/06/13/should-retail-investors-leverage-be-limited
