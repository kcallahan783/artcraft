$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot/../.."
node offline/build.mjs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
cargo run --frozen -p artcraft
exit $LASTEXITCODE
