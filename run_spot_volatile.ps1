# Khoi dong bot Spot nhom coin bien dong manh (dry-run). Dung bot: Ctrl+C trong cua so nay.
Set-Location $PSScriptRoot
& .\.venv\Scripts\freqtrade.exe trade `
    --config user_data\config_spot_volatile.json `
    --userdir user_data `
    --strategy TrendBreakout `
    --logfile user_data\logs\spot_volatile.log
