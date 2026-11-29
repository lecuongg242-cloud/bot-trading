# Khoi dong bot Futures 5x "mua bang lenh cho duoi day 24 gio", 43 coin, toi da 5 lenh (dry-run). Dung bot: Ctrl+C trong cua so nay.
Set-Location $PSScriptRoot
& .\.venv\Scripts\freqtrade.exe trade `
    --config user_data\config_futures_dip.json `
    --userdir user_data `
    --strategy DipBuyFutures5xWide `
    --logfile user_data\logs\futures_dip.log
