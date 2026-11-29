# Khoi dong bot Spot "mua bang lenh cho duoi day 24 gio" (dry-run). Dung bot: Ctrl+C trong cua so nay.
Set-Location $PSScriptRoot
& .\.venv\Scripts\freqtrade.exe trade `
    --config user_data\config_spot_dip.json `
    --userdir user_data `
    --strategy DipBuy `
    --logfile user_data\logs\spot_dip.log
