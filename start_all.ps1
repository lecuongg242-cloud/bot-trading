# Khoi dong ca 5 bot dry-run, moi bot mot cua so thu nho. Bo qua bot nao dang chay.
Set-Location $PSScriptRoot
$running = (Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'config_\w+\.json|sync\.mjs' }).CommandLine -join "`n"
foreach ($name in 'spot', 'spot_volatile', 'futures_volatile', 'spot_dip', 'futures_dip') {
    if ($running -match "config_$name\.json") {
        Write-Host "$name : dang chay, bo qua"
        continue
    }
    Start-Process powershell -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "run_$name.ps1" `
        -WorkingDirectory $PSScriptRoot -WindowStyle Minimized
    Write-Host "$name : da khoi dong"
}

# Chuong trinh dong bo cho trang theo doi: chi chay khi da cau hinh co so du lieu.
if (-not ((Test-Path .env.local) -and (Select-String -Path .env.local -Pattern '^\s*DATABASE_URL\s*=' -Quiet))) {
    Write-Host 'sync : chua co DATABASE_URL trong .env.local, bo qua'
} elseif ($running -match 'sync\.mjs') {
    Write-Host 'sync : dang chay, bo qua'
} else {
    Start-Process powershell -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'run_sync.ps1' `
        -WorkingDirectory $PSScriptRoot -WindowStyle Minimized
    Write-Host 'sync : da khoi dong'
}
