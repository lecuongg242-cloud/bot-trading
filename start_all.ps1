# Khoi dong ca 5 bot dry-run, moi bot mot cua so thu nho. Bo qua bot nao dang chay.
Set-Location $PSScriptRoot
$running = (Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'config_\w+\.json' }).CommandLine -join "`n"
foreach ($name in 'spot', 'spot_volatile', 'futures_volatile', 'spot_dip', 'futures_dip') {
    if ($running -match "config_$name\.json") {
        Write-Host "$name : dang chay, bo qua"
        continue
    }
    Start-Process powershell -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "run_$name.ps1" `
        -WorkingDirectory $PSScriptRoot -WindowStyle Minimized
    Write-Host "$name : da khoi dong"
}
