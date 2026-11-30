# Dong bo so lieu cac bot len co so du lieu cho trang theo doi (Vercel). Dung: Ctrl+C trong cua so nay.
# Can file .env.local o thu muc nay co dong DATABASE_URL=postgresql://...
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force user_data\logs | Out-Null
& node dashboard\sync\sync.mjs 2>&1 | Tee-Object -FilePath user_data\logs\sync.log -Append
