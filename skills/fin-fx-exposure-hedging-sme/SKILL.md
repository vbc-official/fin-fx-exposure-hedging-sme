---
name: fin-fx-exposure-hedging-sme
description: >-
  Kích hoạt khi: Doanh nghiệp nhập khẩu nguyên vật liệu/hàng hóa bằng USD/EUR/CNY nhưng bán ra thị trường nội địa bằng VND (hoặc ngược lại là doanh nghiệp xuất khẩu). Đo lường mức độ phơi nhiễm rủi ro tỷ giá (FX Exposure) từ hợp đồng xuất nhập khẩu hoặc khoản vay ngoại tệ, từ đó áp dụng các công cụ phòng vệ tự nhiên (Natural Hedging) và công cụ tài chính (Forward, Swap) phù hợp quy mô SME. Đầu ra: Bảng theo dõi Phơi nhiễm tỷ giá ròng (Net FX Exposure Schedule) theo tháng/quý.
---

# Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME

> **Nhóm chuyên môn:** Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn | **Repository:** `vbc-official/fin-fx-exposure-hedging-sme`

## 1. Khi nào kích hoạt
- Doanh nghiệp nhập khẩu nguyên vật liệu/hàng hóa bằng USD/EUR/CNY nhưng bán ra thị trường nội địa bằng VND (hoặc ngược lại là doanh nghiệp xuất khẩu).
- Tỷ giá biến động mạnh 3-5% trong quý làm xói mòn toàn bộ biên lợi nhuận ròng của các đơn hàng đã chốt giá.
- Cần xây dựng chính sách phòng ngừa rủi ro tỷ giá và quy trình giao dịch ngoại hối với ngân hàng thương mại.

## 2. Căn cứ pháp lý & Chuẩn nghiệp vụ
- Pháp lệnh Ngoại hối và Thông tư 02/2021/TT-NHNN hướng dẫn giao dịch ngoại tệ trên thị trường ngoại tệ của các tổ chức tín dụng được phép.
- Thông tư 200/2014/TT-BTC (VAS 10 - Ảnh hưởng của việc thay đổi tỷ giá hối đoái: tỷ giá giao dịch thực tế và đánh giá lại cuối kỳ TK 413).
- Nguyên tắc quản trị rủi ro ngoại hối doanh nghiệp: Transaction Exposure, Translation Exposure và Economic Exposure.

## 3. Dữ liệu đầu vào cần thu thập
| Thông tin cần có | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Lịch dòng tiền ngoại tệ (FX Cash Flow)** | Danh sách các khoản phải thu xuất khẩu và phải trả nhập khẩu/nợ vay bằng ngoại tệ theo từng tuần/tháng. |
| **Tỷ giá dự toán & Biên lợi nhuận** | Tỷ giá USD/VND đang dùng để tính giá bán (Budget Rate) và mức biên lợi nhuận gộp tối thiểu chấp nhận được. |
| **Điều khoản hợp đồng thương mại** | Khả năng điều chỉnh giá bán theo biến động tỷ giá (FX Adjustment Clause) và thời hạn thanh toán L/C, T/T. |
| **Báo giá công cụ phái sinh ngân hàng** | Tỷ giá giao ngay (Spot), tỷ giá kỳ hạn (Forward 1M, 3M, 6M) và hạn mức giao dịch phái sinh tại ngân hàng. |

## 4. Quy trình thực hiện từng bước
### Bước 1: Lập Bản đồ phơi nhiễm tỷ giá ròng (Net FX Exposure)
  - Tổng hợp toàn bộ luồng thu ngoại tệ (AR xuất khẩu) và luồng chi ngoại tệ (AP nhập khẩu, trả nợ vay USD) theo từng loại tiền và từng tháng đáo hạn.
  - Tính Net FX Exposure = Tổng Thu ngoại tệ - Tổng Chi ngoại tệ trong cùng kỳ; phần bù trừ được gọi là Phòng vệ tự nhiên (Natural Hedge).

### Bước 2: Xác định điểm hòa vốn tỷ giá và Ngân sách rủi ro (FX Budget Rate)
  - Tính mức tỷ giá tối đa (đối với nhà nhập khẩu) hoặc tối thiểu (đối với nhà xuất khẩu) làm biên lợi nhuận ròng về 0.
  - Thiết lập ngưỡng kích hoạt phòng vệ (ví dụ: khóa tỷ giá ngay khi thị trường chạm ngưỡng bảo vệ biên lợi nhuận mục tiêu).

### Bước 3: Triển khai các giải pháp Phòng vệ tự nhiên và Điều khoản hợp đồng
  - Đồng bộ đồng tiền thu và chi (Invoice Matching), đàm phán điều khoản chia sẻ rủi ro tỷ giá nếu tỷ giá biến động vượt quá +/- 2%.
  - Tối ưu thời điểm thanh toán sớm (Leading) hoặc giãn thanh toán (Lagging) hợp pháp khi nhận thấy xu hướng tỷ giá bất lợi.

### Bước 4: Sử dụng hợp đồng Mua/Bán ngoại tệ kỳ hạn (FX Forward) đúng chuẩn NHNN
  - Ký hợp đồng FX Forward với ngân hàng cho phần phơi nhiễm ròng chắc chắn (ví dụ 50-80% giá trị L/C đến hạn sau 60-90 ngày) để cố định giá vốn VND.
  - Chuẩn bị đầy đủ chứng từ chứng minh mục đích sử dụng ngoại tệ hợp pháp (Hợp đồng ngoại thương, Tờ khai hải quan, L/C) theo Thông tư 02/2021/TT-NHNN.

### Bước 5: Hạch toán chênh lệch tỷ giá và đánh giá hiệu quả phòng vệ
  - Theo dõi lãi/lỗ tỷ giá đã thực hiện (TK 515/635) và đánh giá lại các khoản mục tiền tệ có gốc ngoại tệ cuối kỳ (TK 413).
  - Đo lường độ lệch giữa tỷ giá thực tế thanh toán sau phòng vệ với tỷ giá ngân sách (Budget Rate), không đánh giá phòng vệ theo kiểu 'tiếc vì tỷ giá thị trường giảm'.

## 5. Công thức & Quy tắc kiểm soát
- Net FX Exposure (kỳ t) = Dòng thu ngoại tệ (t) - Dòng chi ngoại tệ (t).
- Tỷ giá kỳ hạn (Forward Rate) xấp xỉ = Tỷ giá giao ngay (Spot) x [1 + (Lãi suất VND - Lãi suất USD) x (Số ngày / 365)].
- Nguyên tắc vàng SME: Phòng vệ (Hedging) là để khóa biên lợi nhuận kinh doanh chắc chắn, KHÔNG phải để đầu cơ kiếm lời từ chênh lệch tỷ giá.

## 6. Lỗi thường gặp & Checklist nghiệm thu
### Lỗi thực tế cần tránh
- [!] Đợi tỷ giá tăng vọt mới cuống cuồng mua Forward ở đỉnh, hoặc thấy phí Forward hơi cao nên bỏ mặc toàn bộ rủi ro thả nổi.
- [!] Vay ngoại tệ (USD) chỉ vì thấy lãi suất danh nghĩa thấp hơn VND mà quên cộng rủi ro mất giá VND hàng năm (2-4%/năm).
- [!] Thiếu chứng từ gốc hợp lệ khi giao dịch ngoại tệ kỳ hạn với ngân hàng dẫn đến không được giải ngân đúng hạn.

### Checklist đầu ra bắt buộc
- [ ] Bảng theo dõi Phơi nhiễm tỷ giá ròng (Net FX Exposure Schedule) theo tháng/quý.
- [ ] Chính sách phòng vệ tỷ giá nội bộ (FX Hedging Policy) quy định tỷ lệ khóa Forward (50-80%) và ngưỡng kích hoạt.
- [ ] Bảng tính so sánh chi phí Forward vs Rủi ro thả nổi tỷ giá (Spot Risk) trên biên lợi nhuận đơn hàng.
- [ ] Checklist chứng từ giao dịch ngoại tệ kỳ hạn theo quy định Thông tư 02/2021/TT-NHNN.
