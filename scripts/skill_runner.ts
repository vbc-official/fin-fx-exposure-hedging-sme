import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
