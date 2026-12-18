#!/usr/bin/env python3
"""Python runner and input validator for fin-fx-exposure-hedging-sme."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "242",
  "slug": "fin-fx-exposure-hedging-sme",
  "title": "Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME",
  "description": "Đo lường mức độ phơi nhiễm rủi ro tỷ giá (FX Exposure) từ hợp đồng xuất nhập khẩu hoặc khoản vay ngoại tệ, từ đó áp dụng các công cụ phòng vệ tự nhiên (Natural Hedging) và công cụ tài chính (Forward, Swap) phù hợp quy mô SME.",
  "category": "Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Lịch dòng tiền ngoại tệ (FX Cash Flow)",
      "detail": "Danh sách các khoản phải thu xuất khẩu và phải trả nhập khẩu/nợ vay bằng ngoại tệ theo từng tuần/tháng."
    },
    {
      "field": "Tỷ giá dự toán & Biên lợi nhuận",
      "detail": "Tỷ giá USD/VND đang dùng để tính giá bán (Budget Rate) và mức biên lợi nhuận gộp tối thiểu chấp nhận được."
    },
    {
      "field": "Điều khoản hợp đồng thương mại",
      "detail": "Khả năng điều chỉnh giá bán theo biến động tỷ giá (FX Adjustment Clause) và thời hạn thanh toán L/C, T/T."
    },
    {
      "field": "Báo giá công cụ phái sinh ngân hàng",
      "detail": "Tỷ giá giao ngay (Spot), tỷ giá kỳ hạn (Forward 1M, 3M, 6M) và hạn mức giao dịch phái sinh tại ngân hàng."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Lập Bản đồ phơi nhiễm tỷ giá ròng (Net FX Exposure)",
      "actions": [
        "Tổng hợp toàn bộ luồng thu ngoại tệ (AR xuất khẩu) và luồng chi ngoại tệ (AP nhập khẩu, trả nợ vay USD) theo từng loại tiền và từng tháng đáo hạn.",
        "Tính Net FX Exposure = Tổng Thu ngoại tệ - Tổng Chi ngoại tệ trong cùng kỳ; phần bù trừ được gọi là Phòng vệ tự nhiên (Natural Hedge)."
      ]
    },
    {
      "stepTitle": "Xác định điểm hòa vốn tỷ giá và Ngân sách rủi ro (FX Budget Rate)",
      "actions": [
        "Tính mức tỷ giá tối đa (đối với nhà nhập khẩu) hoặc tối thiểu (đối với nhà xuất khẩu) làm biên lợi nhuận ròng về 0.",
        "Thiết lập ngưỡng kích hoạt phòng vệ (ví dụ: khóa tỷ giá ngay khi thị trường chạm ngưỡng bảo vệ biên lợi nhuận mục tiêu)."
      ]
    },
    {
      "stepTitle": "Triển khai các giải pháp Phòng vệ tự nhiên và Điều khoản hợp đồng",
      "actions": [
        "Đồng bộ đồng tiền thu và chi (Invoice Matching), đàm phán điều khoản chia sẻ rủi ro tỷ giá nếu tỷ giá biến động vượt quá +/- 2%.",
        "Tối ưu thời điểm thanh toán sớm (Leading) hoặc giãn thanh toán (Lagging) hợp pháp khi nhận thấy xu hướng tỷ giá bất lợi."
      ]
    },
    {
      "stepTitle": "Sử dụng hợp đồng Mua/Bán ngoại tệ kỳ hạn (FX Forward) đúng chuẩn NHNN",
      "actions": [
        "Ký hợp đồng FX Forward với ngân hàng cho phần phơi nhiễm ròng chắc chắn (ví dụ 50-80% giá trị L/C đến hạn sau 60-90 ngày) để cố định giá vốn VND.",
        "Chuẩn bị đầy đủ chứng từ chứng minh mục đích sử dụng ngoại tệ hợp pháp (Hợp đồng ngoại thương, Tờ khai hải quan, L/C) theo Thông tư 02/2021/TT-NHNN."
      ]
    },
    {
      "stepTitle": "Hạch toán chênh lệch tỷ giá và đánh giá hiệu quả phòng vệ",
      "actions": [
        "Theo dõi lãi/lỗ tỷ giá đã thực hiện (TK 515/635) và đánh giá lại các khoản mục tiền tệ có gốc ngoại tệ cuối kỳ (TK 413).",
        "Đo lường độ lệch giữa tỷ giá thực tế thanh toán sau phòng vệ với tỷ giá ngân sách (Budget Rate), không đánh giá phòng vệ theo kiểu 'tiếc vì tỷ giá thị trường giảm'."
      ]
    }
  ],
  "rules": [
    "Net FX Exposure (kỳ t) = Dòng thu ngoại tệ (t) - Dòng chi ngoại tệ (t).",
    "Tỷ giá kỳ hạn (Forward Rate) xấp xỉ = Tỷ giá giao ngay (Spot) x [1 + (Lãi suất VND - Lãi suất USD) x (Số ngày / 365)].",
    "Nguyên tắc vàng SME: Phòng vệ (Hedging) là để khóa biên lợi nhuận kinh doanh chắc chắn, KHÔNG phải để đầu cơ kiếm lời từ chênh lệch tỷ giá."
  ],
  "pitfalls": [
    "Đợi tỷ giá tăng vọt mới cuống cuồng mua Forward ở đỉnh, hoặc thấy phí Forward hơi cao nên bỏ mặc toàn bộ rủi ro thả nổi.",
    "Vay ngoại tệ (USD) chỉ vì thấy lãi suất danh nghĩa thấp hơn VND mà quên cộng rủi ro mất giá VND hàng năm (2-4%/năm).",
    "Thiếu chứng từ gốc hợp lệ khi giao dịch ngoại tệ kỳ hạn với ngân hàng dẫn đến không được giải ngân đúng hạn."
  ],
  "checklist": [
    "Bảng theo dõi Phơi nhiễm tỷ giá ròng (Net FX Exposure Schedule) theo tháng/quý.",
    "Chính sách phòng vệ tỷ giá nội bộ (FX Hedging Policy) quy định tỷ lệ khóa Forward (50-80%) và ngưỡng kích hoạt.",
    "Bảng tính so sánh chi phí Forward vs Rủi ro thả nổi tỷ giá (Spot Risk) trên biên lợi nhuận đơn hàng.",
    "Checklist chứng từ giao dịch ngoại tệ kỳ hạn theo quy định Thông tư 02/2021/TT-NHNN."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
