<#
.SYNOPSIS
PowerShell runner for standalone skill repository fin-fx-exposure-hedging-sme.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/fin-fx-exposure-hedging-sme'
)

$ErrorActionPreference = 'Stop'
$SkillId = '242'
$SkillSlug = 'fin-fx-exposure-hedging-sme'
$RepoUrl = 'https://github.com/vbc-official/fin-fx-exposure-hedging-sme.git'

$RequiredInputs = @(
    @{ Field = 'Lịch dòng tiền ngoại tệ (FX Cash Flow)'; Detail = 'Danh sách các khoản phải thu xuất khẩu và phải trả nhập khẩu/nợ vay bằng ngoại tệ theo từng tuần/tháng.' },
    @{ Field = 'Tỷ giá dự toán & Biên lợi nhuận'; Detail = 'Tỷ giá USD/VND đang dùng để tính giá bán (Budget Rate) và mức biên lợi nhuận gộp tối thiểu chấp nhận được.' },
    @{ Field = 'Điều khoản hợp đồng thương mại'; Detail = 'Khả năng điều chỉnh giá bán theo biến động tỷ giá (FX Adjustment Clause) và thời hạn thanh toán L/C, T/T.' },
    @{ Field = 'Báo giá công cụ phái sinh ngân hàng'; Detail = 'Tỷ giá giao ngay (Spot), tỷ giá kỳ hạn (Forward 1M, 3M, 6M) và hạn mức giao dịch phái sinh tại ngân hàng.' }
)
$Checklist = @(
    'Bảng theo dõi Phơi nhiễm tỷ giá ròng (Net FX Exposure Schedule) theo tháng/quý.',
    'Chính sách phòng vệ tỷ giá nội bộ (FX Hedging Policy) quy định tỷ lệ khóa Forward (50-80%) và ngưỡng kích hoạt.',
    'Bảng tính so sánh chi phí Forward vs Rủi ro thả nổi tỷ giá (Spot Risk) trên biên lợi nhuận đơn hàng.',
    'Checklist chứng từ giao dịch ngoại tệ kỳ hạn theo quy định Thông tư 02/2021/TT-NHNN.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Quản trị rủi ro tỷ giá ngoại tệ cho doanh nghiệp xuất nhập khẩu SME'
            Category = 'Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
