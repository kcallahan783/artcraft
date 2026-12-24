$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot/../.."
node offline/build.mjs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
cargo build --release --frozen -p artcraft
exit $LASTEXITCODE
