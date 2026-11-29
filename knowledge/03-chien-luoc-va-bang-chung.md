# Chiến lược và bằng chứng

## Điểm xuất phát: phần lớn người giao dịch ngắn hạn thua lỗ

- **Brazil**: nghiên cứu theo dõi gần 1.600 người day trade trong một năm cho thấy chỉ khoảng 3% có lãi. Kết quả này thường được gắn với bài "Day Trading for a Living?" của Chague, De-Losso và Giovannetti; lần tra này chỉ xác nhận được con số qua bài báo tổng hợp, chưa đọc bản gốc. [Nguồn 1]
- **Đài Loan, 1992–2006** (Barber, Lee, Liu, Odean): phần lớn người day trade thua lỗ; chỉ nhóm dưới 1% có lãi ổn định từ năm này sang năm khác. Người thua lỗ lâu năm vẫn tiếp tục giao dịch với tần suất gần như người có lãi. [Nguồn 2]
- Hai nghiên cứu trên thuộc thị trường cổ phiếu và hợp đồng tương lai, không phải crypto. Chúng cho thấy mặc định nên giả định một chiến lược ngắn hạn là không có lợi thế cho đến khi có bằng chứng ngược lại.

## Vì sao khó có lợi thế ở khung ngắn

- **Phí và trượt giá** chiếm tỷ trọng lớn so với biến động giá trong một khoảng ngắn. Khung càng ngắn, số lệnh càng nhiều, phí càng ăn vào kết quả. [Toán]
- **Đối thủ**: ở khung ngắn, đối thủ là các tổ chức có hạ tầng nhanh hơn và phí thấp hơn. [Chung]
- **Nhiễu**: biến động giá ngắn hạn phần lớn là ngẫu nhiên, nên dễ tìm thấy quy luật giả trong dữ liệu quá khứ. [Chung]

## Các họ chiến lược

| Họ | Ý tưởng | Đặc điểm kết quả | Yếu khi |
|---|---|---|---|
| Bám xu hướng (trend following, momentum) | Giá đang chạy một chiều thì có xu hướng chạy tiếp | Thắng ít lệnh, lệnh thắng lớn, chuỗi thua dài | Thị trường đi ngang |
| Hồi về trung bình (mean reversion) | Giá lệch xa mức trung bình thì có xu hướng quay lại | Thắng nhiều lệnh nhỏ, thỉnh thoảng thua rất lớn | Thị trường có xu hướng mạnh |
| Phá vỡ (breakout) | Một dạng bám xu hướng: vào khi giá vượt đỉnh hoặc thủng đáy gần đây | Như bám xu hướng; nhiều lần phá vỡ giả | Thị trường đi ngang |
| Grid, DCA | Đặt nhiều lệnh mua bán theo lưới giá, hoặc mua thêm khi giá giảm | Lãi đều khi giá dao động trong vùng | Giá chạy một chiều ra khỏi vùng; kết hợp đòn bẩy dễ mất sạch |
| Tạo lập thị trường (market making) | Đặt lệnh hai phía, ăn chênh lệch mua bán | Cần phí thấp và tốc độ cao | Biến động mạnh một chiều |
| Chênh lệch giá (arbitrage) | Khai thác lệch giá giữa các sàn hoặc sản phẩm | Lợi nhuận mỏng, cần vốn và hạ tầng | Cạnh tranh làm biến mất chênh lệch |

[Chung; đặc điểm của bám xu hướng và hồi về trung bình khớp với số đo trong file 05]

## Bằng chứng về bám xu hướng

- **Thị trường truyền thống**: Moskowitz, Ooi và Pedersen (2012), "Time Series Momentum", tìm thấy hiệu ứng momentum theo chuỗi thời gian có ý nghĩa thống kê trên cả 58 hợp đồng tương lai thanh khoản cao được khảo sát (chỉ số cổ phiếu, tiền tệ, hàng hóa, trái phiếu). Hiệu ứng kéo dài khoảng một năm rồi đảo chiều một phần. Nghiên cứu này dùng dữ liệu tháng, không phải khung phút. [Nguồn 3]
- **Crypto**:
  - Một bài nghiên cứu NBER tìm thấy momentum theo chuỗi thời gian ở tần suất ngày và tuần trên ba đồng crypto được khảo sát. [Nguồn 4]
  - Han, Kang và Ryu: bằng chứng cho momentum theo chuỗi thời gian mạnh, còn momentum cắt ngang (mua đồng mạnh nhất, bán đồng yếu nhất) thì yếu. Các tác giả cảnh báo rằng kiểm định đơn giản phóng đại lợi nhuận khi chưa tính chi phí thực tế và rủi ro thanh lý. [Nguồn 5]
  - Chiến lược momentum có những đợt sụp đổ đột ngột; một bài năm 2025 khảo sát hiện tượng này trên crypto. [Nguồn 6]
- **Giới hạn khi áp dụng vào dự án này**: các nghiên cứu trên dùng khung ngày, tuần hoặc tháng. Chúng không chứng minh rằng phá vỡ trên nến 15 phút có lợi thế. Kết quả ở khung 15 phút của dự án chỉ dựa trên backtest của chính dự án. [Suy luận]

## Chỉ báo kỹ thuật

- **EMA (đường trung bình động lũy thừa)**: trung bình giá có trọng số lớn hơn cho các nến gần đây. Dùng để xác định hướng của xu hướng. [Chung]
- **RSI**: thang 0–100 đo tốc độ tăng giảm gần đây; dưới 30 thường gọi là quá bán, trên 70 là quá mua. Trong xu hướng mạnh, RSI có thể ở vùng cực đoan rất lâu. [Chung]
- **ATR**: biên độ dao động trung bình; dùng để đặt stoploss theo mức biến động của từng coin thay vì một tỷ lệ cố định. [Chung]
- **Kênh Donchian**: đỉnh cao nhất và đáy thấp nhất của N nến gần nhất; cơ sở của chiến lược phá vỡ trong dự án này. [Chung]
- Chỉ báo là phép biến đổi của giá và khối lượng trong quá khứ, không chứa thông tin mới. Thêm nhiều chỉ báo làm tăng nguy cơ quá khớp. [Chung]

## Dùng AI trong trading

- **LLM ra quyết định theo từng nến**: chậm, tốn phí liên tục, kết quả không lặp lại được nên không backtest tin cậy được. Chưa có bằng chứng đáng tin rằng LLM dự đoán được giá ngắn hạn. [Chung]
- **Machine learning truyền thống** (ví dụ FreqAI trong Freqtrade): backtest được, nhưng nguy cơ quá khớp cao hơn chiến lược theo quy tắc. [Chung]
- **Cách dùng hợp lý**: AI hỗ trợ viết code, phân tích kết quả, rà soát định kỳ; quy tắc cố định thực hiện giao dịch. [Suy luận]

## Nguồn

1. CNBC (2020), tổng hợp nghiên cứu về day trader: https://www.cnbc.com/2020/11/20/attention-robinhood-power-users-most-day-traders-lose-money.html
2. Barber, Lee, Liu, Odean, nghiên cứu day trader Đài Loan: https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf
3. Moskowitz, Ooi, Pedersen (2012), "Time Series Momentum": https://papers.ssrn.com/abstract=2089463
4. NBER Working Paper 24877 (momentum trên crypto): https://www.nber.org/system/files/working_papers/w24877/w24877.pdf
5. Han, Kang, Ryu, "Time-Series and Cross-Sectional Momentum in the Cryptocurrency Market": https://acfr.aut.ac.nz/__data/assets/pdf_file/0009/918729/Time_Series_and_Cross_Sectional_Momentum_in_the_Cryptocurrency_Market_with_IA.pdf
6. Bài về momentum crash trên crypto (2025): https://link.springer.com/article/10.1007/s11408-025-00474-9
