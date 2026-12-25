$ErrorActionPreference="Stop"
Set-Location $PSScriptRoot
$pg="node_modules/@embedded-postgres/windows-x64/native/bin"
New-Item -Force -ItemType Directory .private | Out-Null
if (!(Test-Path .private/key)) { [guid]::NewGuid().ToString("N") | Set-Content .private/key -Encoding ascii }
$key=Get-Content .private/key
if (!(Test-Path .private/db/PG_VERSION)) {
 & "$pg/initdb.exe" -D .private/db -U veritas --pwfile=.private/key -A scram-sha-256 -E UTF8 --locale=C
 if ($LASTEXITCODE) {throw "Database initialization failed"}
}
if (!(Test-NetConnection 127.0.0.1 -Port 55489 -InformationLevel Quiet -WarningAction SilentlyContinue)){
 Start-Process -WindowStyle Hidden "$pg/postgres.exe" -ArgumentList '-D .private/db -h 127.0.0.1 -p 55489' -RedirectStandardError "$PWD/.private/postgres.log"
 Start-Sleep 2
}
$env:DATABASE_URL="postgresql://veritas:$key@127.0.0.1:55489/postgres"
$env:VERITAS_DEMO="1"
if ($args -contains "db") {return}
.venv/Scripts/python -m uvicorn backend.main:app --port 8010
