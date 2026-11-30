# Cai dat du an tren mot may moi (Windows). Chay mot lan: .\setup.ps1
# Can co san Python 3.12 (https://www.python.org/downloads/).
Set-Location $PSScriptRoot

if (-not (Test-Path .venv)) {
    py -3.12 -m venv .venv
    if (-not $?) { Write-Host 'Khong tim thay Python 3.12. Hay cai Python 3.12 roi chay lai.'; exit 1 }
}
& .\.venv\Scripts\python.exe -m pip install --upgrade pip
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt
& .\.venv\Scripts\freqtrade.exe install-ui

# Tao file cau hinh that tu file mau, voi mat khau giao dien web moi sinh ngau nhien.
function New-Secret([int]$bytes) {
    $b = New-Object byte[] $bytes
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
    return ([BitConverter]::ToString($b) -replace '-', '').ToLower()
}
$password = New-Secret 12
$created = $false
foreach ($example in Get-ChildItem user_data -Filter 'config_*.example.json') {
    $target = $example.FullName -replace '\.example\.json$', '.json'
    if (Test-Path $target) { Write-Host "$(Split-Path $target -Leaf): da co, giu nguyen"; continue }
    $text = [IO.File]::ReadAllText($example.FullName)
    $text = $text.Replace('DOI_MAT_KHAU', $password).Replace('DOI_CHUOI_BI_MAT', (New-Secret 32)).Replace('DOI_TOKEN', (New-Secret 24))
    [IO.File]::WriteAllText($target, $text, (New-Object Text.UTF8Encoding $false))
    Write-Host "$(Split-Path $target -Leaf): da tao"
    $created = $true
}
New-Item -ItemType Directory -Force user_data\logs | Out-Null

# Thu vien cho chuong trinh dong bo cua trang theo doi (can Node.js; bo qua neu chua cai).
if (Get-Command npm -ErrorAction SilentlyContinue) {
    Push-Location dashboard
    npm ci --no-audit --no-fund
    Pop-Location
} else {
    Write-Host 'Chua co Node.js: bo qua trang theo doi (cai Node.js 22+ roi chay lai setup.ps1 neu can).'
}

Write-Host ''
Write-Host 'Xong. Khoi dong cac bot: .\start_all.ps1'
Write-Host 'Giao dien web: http://127.0.0.1:9080 den 9084, ten dang nhap: trader'
if ($created) { Write-Host 'Mat khau: xem muc api_server.password trong user_data\config_spot.json' }
