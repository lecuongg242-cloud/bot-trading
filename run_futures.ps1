# Khoi dong bot Futures (dry-run mac dinh). Dung bot: Ctrl+C trong cua so nay.
Set-Location $PSScriptRoot
& .\.venv\Scripts\freqtrade.exe trade `
    --config user_data\config_futures.json `
    --userdir user_data `
    --strategy TrendBreakoutFutures `
    --logfile user_data\logs\futures.log
