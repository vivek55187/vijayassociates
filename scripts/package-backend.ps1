<#
  Builds a clean upload package of the PHP backend for production hosting.

    powershell -ExecutionPolicy Bypass -File scripts\package-backend.ps1

  Creates  deploy\vijay-api-backend.zip  containing everything the live
  server needs, and LEAVES OUT:
    - .env files (secrets are created on the server itself)
    - dev\ test pages
    - database\backups\ (they contain customer data)
    - uploaded images from your computer
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root 'backend'
$deploy = Join-Path $root 'deploy'
$staging = Join-Path $deploy 'vijay-api'
$zip = Join-Path $deploy 'vijay-api-backend.zip'

if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }
New-Item -ItemType Directory -Force $staging | Out-Null

# Copy everything except the excluded folders and files.
robocopy $source $staging /E /NFL /NDL /NJH /NJS /NP `
    /XD (Join-Path $source 'dev') (Join-Path $source 'database\backups') `
    /XF '.env' '.env.local' | Out-Null

# Keep the uploads folder structure and its protection, but not local images.
Get-ChildItem (Join-Path $staging 'uploads\projects') -File |
    Where-Object { $_.Name -ne '.gitkeep' } | Remove-Item -Force

# Build the zip entry by entry with forward-slash paths, so Linux hosts unpack
# real folders (Compress-Archive on Windows PowerShell writes backslashes) and
# hidden files such as .htaccess are always included.
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
try {
    Get-ChildItem $staging -Recurse -Force -File | ForEach-Object {
        $relative = $_.FullName.Substring($staging.Length + 1).Replace('\', '/')
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $relative) | Out-Null
    }
} finally {
    $archive.Dispose()
}
Remove-Item $staging -Recurse -Force

$entries = [System.IO.Compression.ZipFile]::OpenRead($zip)
$count = $entries.Entries.Count
$hasEnv = [bool]($entries.Entries | Where-Object { $_.FullName -match '(^|/)\.env$' })
$hasDev = [bool]($entries.Entries | Where-Object { $_.FullName -like 'dev/*' })
$entries.Dispose()

Write-Host "Created $zip ($count files)."
Write-Host "Contains .env: $hasEnv   Contains dev/: $hasDev   (both should be False)"
