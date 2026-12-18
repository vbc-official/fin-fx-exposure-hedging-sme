# Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME

> **Nhóm chuyên môn:** Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn | **Kho độc lập:** `vbc-official/fin-fx-exposure-hedging-sme` | **Giấy phép:** MIT

Đo lường mức độ phơi nhiễm rủi ro tỷ giá (FX Exposure) từ hợp đồng xuất nhập khẩu hoặc khoản vay ngoại tệ, từ đó áp dụng các công cụ phòng vệ tự nhiên (Natural Hedging) và công cụ tài chính (Forward, Swap) phù hợp quy mô SME.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Doanh nghiệp nhập khẩu nguyên vật liệu/hàng hóa bằng USD/EUR/CNY nhưng bán ra thị trường nội địa bằng VND (hoặc ngược lại là doanh nghiệp xuất khẩu).
- Tỷ giá biến động mạnh 3-5% trong quý làm xói mòn toàn bộ biên lợi nhuận ròng của các đơn hàng đã chốt giá.
- Cần xây dựng chính sách phòng ngừa rủi ro tỷ giá và quy trình giao dịch ngoại hối với ngân hàng thương mại.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `fin-fx-exposure-hedging-sme` để thực hiện: Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Pháp lệnh Ngoại hối và Thông tư 02/2021/TT-NHNN hướng dẫn giao dịch ngoại tệ trên thị trường ngoại tệ của các tổ chức tín dụng được phép.
- Thông tư 200/2014/TT-BTC (VAS 10 - Ảnh hưởng của việc thay đổi tỷ giá hối đoái: tỷ giá giao dịch thực tế và đánh giá lại cuối kỳ TK 413).
- Nguyên tắc quản trị rủi ro ngoại hối doanh nghiệp: Transaction Exposure, Translation Exposure và Economic Exposure.

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Lịch dòng tiền ngoại tệ (FX Cash Flow)** | Danh sách các khoản phải thu xuất khẩu và phải trả nhập khẩu/nợ vay bằng ngoại tệ theo từng tuần/tháng. |
| **Tỷ giá dự toán & Biên lợi nhuận** | Tỷ giá USD/VND đang dùng để tính giá bán (Budget Rate) và mức biên lợi nhuận gộp tối thiểu chấp nhận được. |
| **Điều khoản hợp đồng thương mại** | Khả năng điều chỉnh giá bán theo biến động tỷ giá (FX Adjustment Clause) và thời hạn thanh toán L/C, T/T. |
| **Báo giá công cụ phái sinh ngân hàng** | Tỷ giá giao ngay (Spot), tỷ giá kỳ hạn (Forward 1M, 3M, 6M) và hạn mức giao dịch phái sinh tại ngân hàng. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Lịch dòng tiền ngoại tệ (FX Cash Flow)": "<Danh sách các khoản phải thu xuất khẩu và phải t>",
  "Tỷ giá dự toán & Biên lợi nhuận": "<Tỷ giá USD/VND đang dùng để tính giá bán (Budget>",
  "Điều khoản hợp đồng thương mại": "<Khả năng điều chỉnh giá bán theo biến động tỷ gi>",
  "Báo giá công cụ phái sinh ngân hàng": "<Tỷ giá giao ngay (Spot), tỷ giá kỳ hạn (Forward >"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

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

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Net FX Exposure (kỳ t) = Dòng thu ngoại tệ (t) - Dòng chi ngoại tệ (t).
- Tỷ giá kỳ hạn (Forward Rate) xấp xỉ = Tỷ giá giao ngay (Spot) x [1 + (Lãi suất VND - Lãi suất USD) x (Số ngày / 365)].
- Nguyên tắc vàng SME: Phòng vệ (Hedging) là để khóa biên lợi nhuận kinh doanh chắc chắn, KHÔNG phải để đầu cơ kiếm lời từ chênh lệch tỷ giá.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Đợi tỷ giá tăng vọt mới cuống cuồng mua Forward ở đỉnh, hoặc thấy phí Forward hơi cao nên bỏ mặc toàn bộ rủi ro thả nổi.
- [!] Vay ngoại tệ (USD) chỉ vì thấy lãi suất danh nghĩa thấp hơn VND mà quên cộng rủi ro mất giá VND hàng năm (2-4%/năm).
- [!] Thiếu chứng từ gốc hợp lệ khi giao dịch ngoại tệ kỳ hạn với ngân hàng dẫn đến không được giải ngân đúng hạn.

### Checklist đầu ra bắt buộc
- [ ] Bảng theo dõi Phơi nhiễm tỷ giá ròng (Net FX Exposure Schedule) theo tháng/quý.
- [ ] Chính sách phòng vệ tỷ giá nội bộ (FX Hedging Policy) quy định tỷ lệ khóa Forward (50-80%) và ngưỡng kích hoạt.
- [ ] Bảng tính so sánh chi phí Forward vs Rủi ro thả nổi tỷ giá (Spot Risk) trên biên lợi nhuận đơn hàng.
- [ ] Checklist chứng từ giao dịch ngoại tệ kỳ hạn theo quy định Thông tư 02/2021/TT-NHNN.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/fin-fx-exposure-hedging-sme.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\fin-fx-exposure-hedging-sme` (Windows) hoặc `~/.gemini/config/plugins/fin-fx-exposure-hedging-sme` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/fin-fx-exposure-hedging-sme/` vào `.agents/skills/fin-fx-exposure-hedging-sme` hoặc `.claude/skills/fin-fx-exposure-hedging-sme`.

### Cấu trúc tệp trong Repository
```text
fin-fx-exposure-hedging-sme/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/fin-fx-exposure-hedging-sme/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
