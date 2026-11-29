# Khoi dong bot Spot (dry-run mac dinh). Dung bot: Ctrl+C trong cua so nay.
Set-Location $PSScriptRoot
& .\.venv\Scripts\freqtrade.exe trade `
    --config user_data\config_spot.json `
    --userdir user_data `
    --strategy TrendBreakout `
    --logfile user_data\logs\spot.log
