# Bài học từ dự án này

Mọi số liệu ở đây đo bằng backtest Freqtrade 2026.10 trên dữ liệu Binance, nến 15 phút, đã tính phí, có bật các lớp bảo vệ. Chạy lại được bằng lệnh trong [README.md](../README.md). Ngày đo: 28/11/2026.

## Kết quả các chiến lược đã thử

Giai đoạn phát triển 01/12/2025 – 01/09/2026 (thị trường khoảng −30%), nhóm 10 coin lớn, vốn 50 USDT.

| Chiến lược | Spot | Futures 2x |
|---|---|---|
| Hồi giá theo RSI, lọc xu hướng bằng EMA trên nến 1h | −33% | −21%, sụt giảm 46% |
| Như trên, lọc xu hướng trên nến 4h | −22% | −62% |
| Phá vỡ đỉnh/đáy 24 giờ, lọc xu hướng trên nến 4h (đang dùng) | +1,7% | Xem bảng dưới |

Ghi nhận:

- Chiến lược RSI thắng 60–69% số lệnh nhưng vẫn lỗ, vì lệnh thắng trung bình khoảng 1,4% còn lệnh chạm stoploss mất 4,2%.
- Chiến lược phá vỡ thắng 30–45% số lệnh và lãi nhờ các lệnh thắng lớn.
- Đã thử 3 biến thể. Số lần thử ít, nhưng chiến lược được chọn vẫn là cái tốt nhất trong 3, nên kết quả đã có phần sai lệch do chọn lọc.

## Đánh ngược đỉnh/đáy 24 giờ (short khi phá đỉnh, long khi thủng đáy)

Thử ngày 28/11/2026 theo ý tưởng của người dùng. Cả năm 01/12/2025 – 28/11/2026, thoát lệnh khi giá về giữa vùng dao động 24 giờ, stoploss 5% theo giá, Futures 2x với bot dùng 25 trong ví 50 USDT.

| Cách vào lệnh | Spot coin lớn | Spot coin biến động mạnh | Futures coin lớn | Futures coin biến động mạnh |
|---|---|---|---|---|
| Vào ngay khi nến đóng ngoài đỉnh/đáy 24 giờ | −55,6% | −60,2% | −36,2% | −30,9% |
| Như trên, bỏ lệnh ngược xu hướng 4h | −36,7% | −45,0% | −25,6% | −37,7% |
| Chờ giá vượt đỉnh/đáy rồi đóng cửa quay lại vào trong | −51,0% | −49,5% | −34,4% | −33,3% |

- Cả 12 kết quả đều lỗ, dù tỷ lệ thắng 58–66%. Bản Spot chỉ có chiều long.
- Đây là chiều ngược lại của chiến lược phá vỡ đang dùng (đi theo hướng phá vỡ), vốn cho kết quả từ hòa vốn đến dương trên cùng dữ liệu.
- Mã thử nghiệm không được giữ trong dự án.

## Lệnh chờ ngoài đỉnh/đáy 24 giờ, cắt lỗ rộng (chiến lược DipBuy)

Thử ngày 29/11/2026 theo ý tưởng của người dùng. Giá đặt lệnh = đáy 24 giờ − K × biên độ ngày (trung bình 7 ngày của mức dao động 24 giờ); short thì đối xứng trên đỉnh. Thoát khi giá về giữa vùng 24 giờ; cắt lỗ 15% theo giá.

Phép thử rộng: 19 cặp Futures, cả năm 01/12/2025 – 28/11/2026, mỗi lệnh 10 USDT ký quỹ ở 2x, không giới hạn số lệnh.

| K | Chiều mua | Chiều short |
|---|---|---|
| 0,25 | −34,6 USDT, 1.111 lệnh, thắng 59,5% | −153,8 USDT, 1.095 lệnh, 95 lần cắt lỗ |
| 0,5 | +74,3 USDT, 360 lệnh, thắng 65%, 6 lần cắt lỗ | −83,0 USDT, 325 lệnh, 45 lần cắt lỗ |
| 1,0 | +28,8 USDT, 50 lệnh, thắng 84%, 1 lần cắt lỗ | −39,0 USDT, 57 lệnh, 17 lần cắt lỗ |

- Chiều mua K = 0,5: 16 trên 19 coin có lãi; 10 trên 12 tháng có lãi (lỗ tháng 12/2025 và 1/2026).
- Chiều short lỗ ở mọi mức K. Người dùng cho rằng short hiệu quả hơn theo kinh nghiệm riêng; chưa có quy tắc cụ thể của họ để thử.

Cấu hình đang chạy dry-run (Spot, không đòn bẩy, ví 50 USDT, 4 cặp PUMP, ZEC, ENA, WLD, tối đa 4 lệnh):

| Giai đoạn | Lợi nhuận | Số lệnh | Sụt giảm lớn nhất |
|---|---|---|---|
| Cả năm | +35,4% | 43 (2 lần cắt lỗ) | 7,4% |
| 01/12/2025 – 01/09/2026 | +26,7% | 31 | 7,4% |
| 01/09/2026 – 28/11/2026 | +6,8% | 12 | 0,5% |

Cùng chiến lược trên Futures có đòn bẩy (chỉ long, 4 cặp trên, ví 50 USDT dùng hết, tối đa 4 lệnh, thử ngày 29/11/2026):

| Đòn bẩy | Cắt lỗ theo giá | Cả năm | 9 tháng đầu | 3 tháng cuối | Sụt giảm lớn nhất |
|---|---|---|---|---|---|
| 2x | 15% | +76,8%, 48 lệnh | +48,2% | +19,3% | 14,5% |
| 3x | 15% | +125,5% | +73,6% | +29,9% | 21,3% |
| 5x | 15% | +242,5% | +123,5% | +53,2% | 34,2% |
| 10x | 8% (15% không dùng được vì thanh lý ở khoảng 10%) | +75,7%, 53 lệnh | +27,3% | +38,1% | 62,0% |

- Từ 2x đến 5x, lợi nhuận và sụt giảm tăng gần tỷ lệ với đòn bẩy. Ở 10x phải siết cắt lỗ, kết quả kém hơn 3x và sụt giảm gấp ba.
- Cắt lỗ 15% theo giá giới hạn đòn bẩy ở khoảng 5x: trên mức đó giá thanh lý nằm gần hơn mức cắt lỗ.
- Ở 5x, mỗi lần cắt lỗ mất 75% ký quỹ của lệnh, khoảng 19% tài khoản khi chia 4 lệnh. Mẫu chỉ có 48 lệnh.

Các điểm cần nhớ:

- K được chọn sau khi xem ba giá trị và hai chiều trên cả năm, nên có sai lệch do chọn lọc; không có dữ liệu out-of-sample thật cho K. Bốn cặp được chọn theo xếp hạng biên độ của tháng 8–11/2025, không theo kết quả.
- Mẫu nhỏ: 43 lệnh. Bản danh mục 19–20 cặp cho +105% (Futures 2x) và +26% (Spot) nhưng không có lần cắt lỗ nào rơi vào mẫu, nên bị thổi phồng.
- Lệnh chờ chiếm chỗ trong `max_open_trades`: bot chỉ đặt được lệnh chờ trên số cặp bằng số chỗ. Với vốn nhỏ nên giữ số cặp bằng số chỗ.
- Backtest giả định lệnh limit khớp khi đáy nến chạm giá đặt; rủi ro coin sập hẳn không có trong mẫu (chỉ gồm coin còn niêm yết).
- Cần `custom_price_max_distance_ratio` (đặt 0,6) vì giá đặt cách xa giá thị trường; `unfilledtimeout.entry` = 15 phút để lệnh được đặt lại mỗi nến.
- Backtest chiến lược này chậm (10 phút trở lên cho 19 cặp) vì đặt lại lệnh ở mỗi nến; chạy nền.

### Tăng số lệnh của DipBuy (mô phỏng ngày 29/11/2026) [Đo]

Người dùng muốn ít nhất 2 lệnh mỗi ngày. Thử bằng mô phỏng riêng viết bằng pandas (không phải Freqtrade; phí 0,05% mỗi chiều, không tính funding), chỉ chiều mua, Futures, 01/12/2025 – 28/11/2026. Mô phỏng khớp với Freqtrade ở các phép thử đã có (19 coin K = 0,5: 356 lệnh và +74,3 USDT so với 360 lệnh và +74,3 USDT; 4 coin 5x: +229%, sụt giảm 34% so với +242,5%, 34,2%).

Hai cách tăng số lệnh:

- **Đặt lệnh gần đáy hơn (giảm K)**, 19 coin: K = 0,4 cho 1,5 lệnh/ngày, lãi trung bình mỗi lệnh 0,31% theo giá; K = 0,3 cho 2,35 lệnh/ngày và lỗ (−0,08% mỗi lệnh); K = 0,25 lỗ. Cách này không dùng được.
- **Giữ K = 0,5, tăng số coin lên 43** (thêm 1000BONK, 1000PEPE, AAVE, APT, ARB, ATOM, BCH, CRV, DOT, ETC, FET, HBAR, JUP, LDO, ONDO, OP, PENDLE, RENDER, SEI, SUI, TIA, TRX, WIF, XLM; danh sách chọn trước khi xem kết quả): 808 tín hiệu khớp (2,2/ngày), thắng 66%, lãi trung bình 1,23% theo giá, 14 lần cắt lỗ. Riêng 24 coin mới (không dùng để chọn K): 452 lệnh, +1,38% mỗi lệnh.

Danh mục 43 coin, K = 0,5, vốn chia đều cho số lệnh tối đa:

| Số lệnh tối đa, đòn bẩy | Cả năm | 9 tháng đầu | 3 tháng cuối | Sụt giảm lớn nhất | Lệnh thực hiện |
|---|---|---|---|---|---|
| 4 lệnh, 5x | +70% | −17% | +104% | 84% | 259 |
| 8 lệnh, 5x | +264% | +60% | +128% | 66% | 386 |
| 12 lệnh, 3x | +159% | +55% | +67% | 33% | 481 (1,3/ngày) |
| 20 lệnh, 3x | +155% | +55% | +64% | 27% | 632 (1,75/ngày) |
| 20 lệnh, 2x | +90% | +36% | +40% | 19% | 632 |
| 20 lệnh, 5x | +339% | +95% | +125% | 43% | 632 |

- **Lệnh dồn cục**: chỉ 121 trên 362 ngày có lệnh khớp, 63 ngày có từ 2 lệnh; có ngày khớp 34–41 lệnh (19/01, 31/01, 29/10, 08/11/2026) vì các coin rơi cùng lúc. "2 lệnh mỗi ngày" chỉ đúng theo trung bình.
- Vì lệnh khớp cùng lúc, ít ô lệnh với đòn bẩy cao rất nguy hiểm (4 lệnh 5x: sụt giảm 84%). Nhiều ô lệnh nhỏ an toàn hơn.
- Tháng 12/2025 và 01/2026 lỗ; cả 12 lần cắt lỗ của danh mục nằm trong 9 tháng đầu.
- 20 ô lệnh cần vốn đủ lớn: với 100 USDT ở 3x, mỗi lệnh 15 USDT giá trị, dưới mức tối thiểu 20 USDT của ETH, LINK, LTC, BCH.
- **Chỉ 1–2 lệnh cùng lúc trên 43 coin (K = 0,5)**: lỗ ở mọi mức đòn bẩy cả năm (1 lệnh: −12% ở 1x, −38% ở 2x, −67% ở 3x; 2 lệnh: −4% ở 2x, −22% ở 3x, −72% ở 5x), sụt giảm 40–95%, và chỉ 0,3–0,46 lệnh/ngày vì ô lệnh bị chiếm. Riêng 3 tháng cuối thì lãi. Trên 4 coin gốc với 2 lệnh: +86% ở 2x, +136% ở 3x, sụt giảm 28–40%, 0,11 lệnh/ngày. Kết quả phụ thuộc mạnh vào coin nào chiếm ô lệnh trước, nên không ổn định.
- **Mô phỏng này sai ở một giả định**: nó coi như lệnh chờ nằm sẵn trên cả 43 coin. Trong Freqtrade (và trên sàn, vì lệnh chờ giữ ký quỹ), lệnh chờ chưa khớp cũng tính vào `max_open_trades`. Với ít ô lệnh, bot chỉ đặt lệnh chờ trên vài coin đầu danh sách có tín hiệu, nên các số ở bảng trên chỉ đúng khi số ô lệnh gần bằng số coin.

### Backtest Freqtrade: 43 coin, tối đa 5 lệnh (29/11/2026) [Đo]

Người dùng yêu cầu tối đa 5 lệnh, mỗi lệnh lớn hơn. Ví 100 USDT, mỗi lệnh 1/5 vốn, 5x trừ khi ghi khác, cả năm 01/12/2025 – 28/11/2026.

| Biến thể | Lãi | Số lệnh | Cắt lỗ | Sụt giảm lớn nhất |
|---|---|---|---|---|
| K = 0,7, chọn coin theo thứ tự danh sách (đang chạy, `DipBuyFutures5xWide`) | +377,4% | 60 | 0 | 5,1% |
| K = 0,7, ưu tiên 5 coin gần mức mua nhất (`DipBuyFutures5xNearest`, đã thử rồi bỏ) | +130,1% | 108 | 1 | 35,9% |
| K = 0,5, ưu tiên 5 coin gần mức mua nhất | +51,2% | 243 | 6 | 62,2% |
| K = 0,7 ở 3x | +167,3% | 60 | 0 | 3,2% |
| K = 0,5 | +335,1% | 115 | 1 | 7,5% |
| K = 0,7, chỉ đặt lệnh khi giá cách mức mua dưới 3% | +146,2% | 77 | 1 | 23,0% |
| Như trên, dưới 6% | +186,0% | 74 | 0 | 5,6% |
| Như trên, dưới 10% | +333,4% | 63 | 0 | 5,1% |
| K = 0,5, dưới 5% | +261,2% | 150 | 1 | 30,9% |

- K = 0,7: 9 tháng đầu +223,6% (41 lệnh), 3 tháng cuối +47,3% (19 lệnh). K = 0,5: +138,2% (sụt giảm 25,2%) và +82,2%.
- Bản ưu tiên coin gần mức mua (người dùng yêu cầu tối 29/11/2026): 9 tháng đầu +75,4% (79 lệnh, sụt giảm 35,9%), 3 tháng cuối +31,1% (29 lệnh). Nhiều lệnh hơn nhưng lãi thấp hơn và sụt giảm lớn hơn bản chọn theo thứ tự danh sách: khi thị trường sập, ô lệnh bị những coin rơi đầu tiên lấp đầy, giống kết quả mô phỏng ở trên. Cách làm: `confirm_trade_entry` chỉ cho đặt lệnh nếu coin nằm trong nhóm có khoảng cách `close / buy_price − 1` nhỏ nhất, số lượng bằng số ô chưa có lệnh đã khớp.
- Mọi biến thể đều lãi nhưng chênh nhau lớn (+51% đến +377%): kết quả phụ thuộc vào coin nào đang giữ ô lệnh. Xem con số +377% là cận trên may mắn; không có lần cắt lỗ nào trong 60 lệnh là do mẫu nhỏ, mỗi lần cắt lỗ mất khoảng 15% tài khoản.
- Số lệnh chỉ 60–150 mỗi năm (1–3 lệnh/tuần), không đạt mong muốn 2 lệnh/ngày.
- **Bản short đối xứng** (người dùng yêu cầu thử, 29/11/2026): lệnh short chờ ở đỉnh 24 giờ + K × biên độ ngày, thoát khi giá về giữa vùng, cắt lỗ 15% theo giá, cùng 43 coin, tối đa 5 lệnh, ví 100 USDT, cả năm. Lỗ ở mọi biến thể: K = 0,7 ở 5x −87,6% (68 lệnh, 14 lần cắt lỗ, sụt giảm 89,8%); K = 0,5 ở 5x −96,5% (141 lệnh, 22 lần cắt lỗ); K = 1,0 ở 5x −67,8% (23 lệnh, 7 lần cắt lỗ); K = 0,7 ở 3x −67,3% (72 lệnh, 15 lần cắt lỗ). Chiều mua cùng điều kiện có 0–1 lần cắt lỗ. Không triển khai.
- K = 0,7 chọn sau khi xem dữ liệu cùng năm (vùng 0,6–0,9 cho kết quả tương tự trong mô phỏng).

## Phương pháp kiểu Photon Trading / Smart Money Concepts (30/11/2026) [Đo]

Thử theo yêu cầu của người dùng sau khi tra kênh Photon Trading (xem file 03). Đây là mô phỏng riêng bằng Python trên nến 5 phút Binance Futures, không phải backtest Freqtrade. Phạm vi: 20 coin (10 coin lớn gồm cả BTC, 10 coin biến động mạnh), 01/12/2025 – 28/11/2026. Quy tắc chốt trước khi chạy:

- **Hướng**: theo lần phá đỉnh/đáy gần nhất trên nến 4 giờ.
- **Vùng vào lệnh**: chỉ mua khi mức bị quét nằm dưới 50% khoảng đỉnh–đáy 4 giờ, chỉ bán khi nằm trên.
- **Quét thanh khoản**: giá thủng đáy/đỉnh 15 phút gần nhất.
- **Xác nhận**: trong 3 giờ sau cú quét, nến 5 phút đóng cửa vượt đỉnh/đáy 5 phút gần nhất thì vào lệnh ở giá mở nến kế tiếp.
- **Cắt lỗ và chốt lời**: cắt lỗ ở cực trị của cú quét. Đỉnh/đáy là cực trị của 5 nến, chỉ tính khi 2 nến bên phải đã đóng.
- **Phí**: vào 0,05%, chốt lời 0,02%, cắt lỗ 0,05%.
- **Khi mơ hồ**: nếu cùng một nến chạm cả cắt lỗ lẫn chốt lời thì tính cắt lỗ.
- **Vốn**: mỗi lệnh rủi ro 1% tài khoản, đòn bẩy tối đa 10x.
- **Chưa tính**: funding và trượt giá.

| Biến thể | Lệnh | Thắng | R trung bình trước phí | Phí (R) | R trung bình sau phí | Tổng R | Sụt giảm (R) |
|---|---|---|---|---|---|---|---|
| A: chốt 3R | 6.774 | 26% | +0,042 | 0,122 | −0,080 | −542 | 598 |
| B: chốt 5R | 5.335 | 17% | +0,039 | 0,124 | −0,085 | −454 | 600 |
| C: 5R, dời cắt lỗ về giá vào khi lời 2R | 6.233 | 14% | +0,025 | 0,125 | −0,100 | −623 | 753 |
| D: như B, chỉ vào lệnh 07–16 giờ UTC | 3.626 | 18% | +0,052 | 0,134 | −0,081 | −294 | 384 |

- **Không có lợi thế ngay cả trước phí.** Nếu giá đi ngẫu nhiên, xác suất chạm +kR trước −1R là 1/(k+1): 25% với 3R, 16,7% với 5R. Tỷ lệ thắng đo được là 26% và 17%. [Toán]
- **Phí nuốt khoảng 0,12R mỗi lệnh** vì cắt lỗ rất sát (trung vị 0,9% giá). Một lượt vào–ra tốn khoảng 0,1% giá, tức hơn 1/10 khoản rủi ro.
- **Cả hai giai đoạn và cả hai nhóm coin đều lỗ.**
  - Giai đoạn: 9 tháng đầu và 3 tháng cuối đều lỗ; 3 tháng cuối âm trước cả phí.
  - Nhóm coin: coin lớn và coin biến động mạnh đều lỗ.
- **Hai chiều**: chiều bán ít lỗ hơn chiều mua (A: −0,04R so với −0,13R mỗi lệnh) nhưng vẫn lỗ sau phí.
- **Ba coin có lãi ở biến thể B** (ETH +62R, TAO +37R, PUMP +19R). Trong 20 coin không có lợi thế, vài coin dương nhờ ngẫu nhiên là bình thường. Chọn riêng 3 coin này là chọn theo kết quả.
- Với rủi ro 1% mỗi lệnh, tổng R tương đương phần trăm tài khoản (cộng đơn): khoảng −450%, tức tài khoản cháy nhiều lần. Chuỗi thua dài nhất 60–78 lệnh.
- **Giới hạn của phép thử**: không mô phỏng được vùng cung/cầu vẽ bằng mắt và các "quy tắc cá nhân" của người dạy. Bản này vào khoảng 0,7 lệnh mỗi coin mỗi ngày, nhiều hơn cách giao dịch chọn lọc của họ. Phép thử chỉ cho thấy khung cơ bản (hướng 4h + quét thanh khoản + xác nhận khung nhỏ) không có lợi thế trên crypto ở giai đoạn này. Nó không chứng minh được hay bác bỏ được phần phán đoán bằng mắt.
- Mã mô phỏng không giữ trong dự án (thư mục tạm của phiên làm việc).

## Short đà giảm sau một đợt tăng mạnh

Thử ngày 29/11/2026 theo ý tưởng của người dùng, trên 19 cặp Futures (9 coin lớn và 10 coin biến động mạnh), 2x, bot dùng 25 trong ví 50 USDT.

Quy tắc: đỉnh 10 ngày gần nhất cao hơn đáy của 10 ngày trước đó ít nhất 40%; giá đã lùi ít nhất 15% từ đỉnh và nến 4h đóng dưới EMA50; vào short khi nến 15m thủng đáy 24 giờ; thoát khi vượt đỉnh 12 giờ hoặc giá đi ngược 5%.

| Phiên bản | Cả năm | 9 tháng đầu | 3 tháng cuối |
|---|---|---|---|
| Tăng ≥40%, lùi ≥15% | −23,0%, 137 lệnh, thắng 27,7% | −14,4% | −12,9% |
| Tăng ≥25%, lùi ≥10% | −28,5%, 252 lệnh, thắng 28,6% | −30,2% | +3,2% |

- Lỗ dù thị trường chung giảm khoảng 21% trong năm. 28 trên 137 lệnh chạm stoploss: đà giảm sau đỉnh có nhiều cú bật ngược mạnh.
- Chỉ có lãi trên WLD, UNI, ZEC, ADA; lỗ nặng nhất trên PUMP và ENA.
- Chưa thử trên coin nhỏ, nơi hiện tượng tăng dựng đứng rồi sập rõ hơn; ở đó còn thêm rủi ro thanh khoản, funding âm và giật ngược mạnh.
- Mã thử nghiệm không được giữ trong dự án.

## Chiến lược phá vỡ: kết quả cả năm 01/12/2025 – 28/11/2026

| Nhóm coin | Spot | Futures (bot dùng 25 trong ví 50 USDT) |
|---|---|---|
| Coin lớn | +19,1%, sụt giảm 12% | −4,2% đến +7% tùy quy tắc đòn bẩy, sụt giảm khoảng 30% |
| Coin biến động mạnh | +58,1%, sụt giảm 29,5% | 2x: +20,5%, sụt giảm 28% |

- **Kết quả không ổn định theo giai đoạn**: Spot coin lớn gần hòa vốn trong 9 tháng đầu, phần lớn lãi đến từ 3 tháng cuối. Spot coin biến động mạnh lãi 71,5% trong 9 tháng đầu rồi lỗ 8% trong 3 tháng cuối.
- **Futures coin lớn không có lợi thế ổn định**: kết quả cả năm nhảy giữa −4%, +7%, +28% và +39% chỉ do thay đổi cách chia vốn và đòn bẩy của vài cặp.
- **Lợi nhuận dồn vào vài coin**: ở nhóm biến động mạnh, ZEC và ENA đóng góp phần lớn lợi nhuận.
- Nhóm coin biến động mạnh được chọn theo biên độ ngày trong tháng 8–11/2025, trước giai đoạn backtest, nhưng chỉ gồm coin còn niêm yết, nên vẫn có sai lệch do sống sót.

## Đòn bẩy trên cùng một chiến lược (Futures, cả năm, bot dùng 25 trong ví 50 USDT)

| Đòn bẩy | Coin lớn | Coin biến động mạnh |
|---|---|---|
| 2x | +7%, sụt giảm 29% | +20,5%, sụt giảm 28% |
| 5x | −17%, sụt giảm 50% | +146%, sụt giảm 43% |
| 10x | −48%, mất gần hết 25 USDT | +272%, sụt giảm 70% |
| 20x | −49%, mất hết 25 USDT | −49%, mất hết 25 USDT, 11 lần bị thanh lý |

- Ở 20x, stoploss 5% theo giá trùng với mức thanh lý.
- Đòn bẩy phóng đại kết quả sẵn có: chiến lược gần hòa vốn trở thành cháy tài khoản.
- Phần trăm tính trên ví 50 USDT; "−49%" nghĩa là mất gần hết 25 USDT bot được dùng.

## Đòn bẩy với toàn bộ 100 USDT (mục tiêu 5 USD mỗi ngày của người dùng)

Thử ngày 29/11/2026. Chiến lược phá vỡ Futures, ví 100 USDT dùng hết, cả năm 01/12/2025 – 28/11/2026. Mục tiêu 5 USD mỗi ngày tương đương +1.825 USDT mỗi năm.

| Đòn bẩy | Stoploss theo giá | Coin biến động mạnh | Coin lớn |
|---|---|---|---|
| 5x | 5% | +287 USDT, sụt giảm 73% | −7 USDT, sụt giảm 73% |
| 5x | 2,5% | −43 USDT, sụt giảm 82% | −42 USDT, sụt giảm 63% |
| 10x | 5% | +553 USDT, sụt giảm 90% | −97 USDT |
| 10x | 2,5% | −25 USDT, sụt giảm 92% | −52 USDT, sụt giảm 91% |
| 15x | 5% | +183 USDT, sụt giảm 97% | −96 USDT |
| 15x | 2,5% | −88 USDT | −85 USDT |
| 20x | 5% | −99,5 USDT | −99 USDT |
| 20x | 2,5% | −99 USDT | −97 USDT |

- Không cấu hình nào đạt mục tiêu. Cấu hình tốt nhất tương đương khoảng 1,5 USD mỗi ngày, với sụt giảm 90%.
- 13 trên 16 cấu hình lỗ; 9 cấu hình mất từ 85% vốn trở lên.
- Siết stoploss xuống 2,5% để dùng đòn bẩy cao làm kết quả xấu hơn ở mọi mức trên nhóm coin biến động mạnh.

## Hiểu biết về Freqtrade đã kiểm chứng

- **`available_capital` vô hiệu hóa `tradable_balance_ratio`**. Muốn giới hạn vốn bot dùng thì đặt thẳng `available_capital` bằng số mong muốn.
- **`initial_state` phải là `running`** trong cấu hình, nếu không bot khởi động ở trạng thái dừng.
- **`can_short = True` không dùng được ở Spot**, nên cần lớp chiến lược riêng cho Futures.
- **Stoploss và ROI tính trên ký quỹ** (đã nhân đòn bẩy). Để giữ mức cắt lỗ theo giá, dùng `custom_stoploss` với `stoploss_from_open(-mức_theo_giá × đòn_bẩy, ..., leverage=đòn_bẩy)`.
- **Vốn dưới mức tối thiểu**: nếu vốn mỗi lệnh thấp hơn mức tối thiểu của cặp quá 30%, Freqtrade bỏ qua lệnh; trong khoảng 30% thì tự nâng lên mức tối thiểu.
- **Giới hạn nến khởi động**: `startup_candle_count` tối đa khoảng 2.494 nến 15m với Binance Futures, nên EMA trên nến 4h không thể dài hơn khoảng 150.
- **Lớp bảo vệ MaxDrawdown chỉ tạm ngừng** theo `stop_duration_candles` rồi chạy lại; sụt giảm trong backtest vẫn vượt ngưỡng đặt.
- **Biến trong thân lớp Python** không dùng được bên trong dict comprehension của chính lớp đó; đặt hằng số ở cấp module.
- **`--strategy-list` yêu cầu `-i <khung nến>`**.
- **Demo Trading của Binance bị tắt** trong Freqtrade (`supports_demo_trading: False`).

## Bài học vận hành

- **Dừng bot bằng dòng lệnh, không bằng tên tiến trình**: trên Windows, bot chạy dưới tên `python.exe`. Tìm bằng `Get-CimInstance Win32_Process` và lọc theo tên file cấu hình trong `CommandLine`. Mỗi bot hiện thành 2 tiến trình python, đó là bình thường.
- **Kiểm tra không còn bản cũ trước khi khởi động lại**. Hai bản cùng dùng một cơ sở dữ liệu có thể mở lệnh trùng. Dấu hiệu: log báo không bind được cổng API.
- **Không sinh file `.ps1` bằng chuỗi Python có `\f`, `\t`, `\n`**: chúng bị hiểu thành ký tự điều khiển. Dùng công cụ ghi file trực tiếp.
- **Mất kết nối websocket (mã 1006)** thỉnh thoảng xuất hiện trong log; bot tự kết nối lại.
- **Sau mỗi thay đổi cấu hình, chạy lại backtest** trước khi so sánh với số liệu cũ. Một thay đổi tưởng vô hại (thêm `available_capital`) đã làm lệch toàn bộ bảng so sánh Futures.
- **Khi báo số liệu, nêu rõ điều kiện**: vốn bot được dùng, đòn bẩy, giai đoạn, nhóm coin.
- **Khởi động 5 bot cùng lúc trên máy mới có thể hỏng ở lần đầu** [Đo, 30/11/2026]: các bot cùng tạo thư mục con trong `user_data` (`hyperopts`, `hyperopt_results`) và va nhau (`FileExistsError`), 3 bot Spot dừng ngay. Chạy lại `start_all.ps1` là lên; từ lần thứ hai thư mục đã có nên không lặp lại.
- **API của bot có lúc trả lời chậm hơn 15 giây** [Đo, 30/11/2026]: lần đầu chương trình đồng bộ gọi bot Futures 10x bị quá thời gian chờ 15 giây, lần sau bình thường. Thời gian chờ trong `dashboard/sync/sync.mjs` đặt 30 giây.
- **Tắt máy khi bot đang giữ lệnh** [Đo, 01/12/2026]: lệnh dry-run đầu tiên của bot Futures 10x là bán khống INJ (vào 5,903 lúc 15:45 ngày 30/11). Máy tắt từ 21:58 đến 09:40 hôm sau; bật lại thì bot thoát ngay theo tín hiệu `trail_high` ở 6,173, lỗ 3,87 USDT (−46,5% ký quỹ 8,32 USDT). Trong lúc tắt, giá cao nhất là 6,197, chỉ thiếu 0,001 là chạm cắt lỗ 6,198. Dry-run không mô phỏng gì khi bot tắt. Khi chạy thật, lệnh cắt lỗ đặt trên sàn (`stoploss_on_exchange`) vẫn hoạt động, nhưng tín hiệu thoát của chiến lược thì không. Vì vậy bot cần chạy liên tục (VPS).
- **Đã bỏ `fiat_display_currency` khỏi mọi cấu hình** [Đo, 01/12/2026]: khi có mục này (`"USD"`), mỗi bot gọi CoinGecko để đổi lời/lỗ từ USDT sang USD. Năm bot cùng gọi thì bị CoinGecko trả lỗi 429 (vượt giới hạn gọi), và nhật ký Spot ghi lỗi mỗi phút. Ngay sau khi khởi động, cả 5 bot có lúc không trả lời API trong 30 giây. Bỏ mục này thì Freqtrade không khởi tạo bộ đổi tiền (`rpc.py`: chỉ tạo khi mục có giá trị). Sau khi bỏ, `status`/`profit`/`balance`/`trades` trả lời dưới 0,1 giây ngay sau khởi động, không còn lỗi 429. Mục này chỉ để hiển thị, không ảnh hưởng quyết định giao dịch hay backtest; trang theo dõi không dùng giá trị quy đổi.
- **Lệnh chờ bị hủy thì Freqtrade xóa hẳn khỏi cơ sở dữ liệu của nó** (không giữ lại với trạng thái hủy), nên số thứ tự lệnh nhảy cóc. Chương trình đồng bộ cũng xóa theo.

## Trang theo dõi (từ 30/11/2026)

- Vercel không gọi thẳng được bot (bot chỉ nghe trên `127.0.0.1`). Cách làm: `dashboard/sync/sync.mjs` chạy trên máy có bot, ghi lên Postgres (Supabase), trang Next.js trên Vercel đọc từ đó. Trang chỉ xem, không có nút điều khiển bot; mở cổng API của bot ra mạng là rủi ro không cần thiết.
- Bảng trong schema `public` của Supabase đọc/ghi được qua REST API bằng khóa công khai nếu chưa bật RLS. Ba bảng `monitor_*` đã bật RLS và không có policy, chỉ kết nối Postgres trực tiếp đọc/ghi được.
- Kết nối qua pooler chế độ transaction của Supabase (cổng 6543) cần `prepare: false`; thư viện `postgres` bản 4 còn khuyên `max_pipeline: 1` với Supavisor cũ hơn 2.10.
- Chỉ một máy được chạy chương trình đồng bộ, nếu không hai máy ghi đè số liệu của nhau.
- **Đã triển khai 01/12/2026** [Đo]:
  - Cơ sở dữ liệu: project Supabase `bot-trading-monitor`, vùng Singapore, đã tắt Data API (trang chỉ dùng kết nối Postgres).
  - Máy bot (`.env.local`) dùng Session pooler cổng 5432. Kết nối trực tiếp `db.<ref>.supabase.co` chỉ có IPv6 nên không dùng.
  - Trang: project Vercel `bot-trading-dashboard`, thư mục gốc `dashboard`, máy chủ ở Singapore (`dashboard/vercel.json`). Biến `DATABASE_URL` trên Vercel dùng Transaction pooler cổng 6543. Mỗi lần đẩy lên `main`, Vercel tự build lại.
  - Bot Spot đôi khi mất khoảng 18 giây mới trả lời API, nằm trong mức chờ 30 giây của chương trình đồng bộ.
  - Thư mục gốc kho có `requirements.txt`, nên khi nhập dự án Vercel nhận nhầm là FastAPI; phải chọn "Import single project" cho `dashboard`.

## Trạng thái bot (29/11/2026)

Năm bot dry-run, mỗi bot ví ảo 50 USDT:

| Bot | Cấu hình | Lớp chiến lược | Cổng |
|---|---|---|---|
| Spot, coin lớn | `config_spot.json` | `TrendBreakout` | 9080 |
| Futures 5x, mua bằng lệnh chờ dưới đáy (43 coin, tối đa 5 lệnh, ví 100 USDT; từ chiều 29/11/2026, trước đó là 4 coin với `DipBuyFutures5x`; bản ưu tiên coin gần mức mua chạy thử vài phút tối 29/11/2026 rồi người dùng chọn quay lại) | `config_futures_dip.json` | `DipBuyFutures5xWide` | 9081 |
| Spot, coin biến động mạnh | `config_spot_volatile.json` | `TrendBreakout` | 9082 |
| Futures, coin biến động mạnh | `config_futures_volatile.json` | `TrendBreakoutFutures10x` | 9083 |
| Spot, mua bằng lệnh chờ dưới đáy (PUMP, ZEC, ENA, WLD) | `config_spot_dip.json` | `DipBuy` | 9084 |

Bot "Futures, coin lớn" (`config_futures.json`, `TrendBreakoutFutures`) đã dừng ngày 29/11/2026 theo lựa chọn của người dùng, để nhường cổng 9081 cho bản DipBuy 5x; hai lệnh dry-run đang mở của nó (AVAX, XRP) bị bỏ lại trong cơ sở dữ liệu cũ.

Chưa có bot nào chạy tiền thật. Chưa có API key trong cấu hình.

Ngày 30/11/2026 dự án được cài lại trên máy mới (Python 3.12 cài bằng winget cho tài khoản người dùng). Các bot bắt đầu dry-run lại từ đầu, lịch sử lệnh của máy cũ không chuyển theo. Cùng ngày, cổng giao diện web đổi từ 8080–8084 sang 9080–9084 theo yêu cầu của người dùng, để tránh trùng với chương trình khác.
