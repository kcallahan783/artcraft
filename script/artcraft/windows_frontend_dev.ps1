$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot/../.."
node offline/build.mjs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "Canvas built in offline/dist. See OFFLINE.md."
exit $LASTEXITCODE
