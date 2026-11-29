# Khoi dong bot Futures nhom coin bien dong manh (dry-run). Dung bot: Ctrl+C trong cua so nay.
Set-Location $PSScriptRoot
& .\.venv\Scripts\freqtrade.exe trade `
    --config user_data\config_futures_volatile.json `
    --userdir user_data `
    --strategy TrendBreakoutFutures10x `
    --logfile user_data\logs\futures_volatile.log
