$ErrorActionPreference = 'Stop'
$sourceRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$backupParent = 'C:\Users\lenovo\PickMe Backups'
$backupRoot = Join-Path $backupParent (Get-Date -Format 'yyyy-MM-dd-HHmmss')
$snapshot = Join-Path $backupRoot 'project-files'
New-Item -ItemType Directory -Path $snapshot -Force | Out-Null
if ($backupRoot.StartsWith($sourceRoot + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Backup must be outside the project.' }
# Environment backups contain credentials. Restrict the backup to this Windows user and SYSTEM.
$sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
& icacls.exe $backupRoot /inheritance:r /grant:r "*$($sid):(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Could not restrict backup permissions.' }
$copyLog = Join-Path $backupRoot 'copy.log'
& robocopy.exe $sourceRoot $snapshot /E /XJ /R:1 /W:1 /NFL /NDL /NP `
    /XD node_modules .git __pycache__ .pytest_cache .venv venv env dist build (Join-Path $sourceRoot 'tmp') `
    /XF '*.pyc' "/LOG:$copyLog" | Out-Null
if ($LASTEXITCODE -ge 8) { throw 'Project snapshot copy failed. Review copy.log.' }
# Keep standalone diagnostic scripts and captures, but not disposable browser-profile caches.
$localTmp = Join-Path $sourceRoot 'tmp'
if (Test-Path -LiteralPath $localTmp) {
    $tmpBackup = Join-Path $snapshot 'tmp'
    New-Item -ItemType Directory -Path $tmpBackup -Force | Out-Null
    Get-ChildItem -LiteralPath $localTmp -File -Force | Copy-Item -Destination $tmpBackup
}
$records = @(Get-ChildItem -LiteralPath $snapshot -File -Recurse -Force | ForEach-Object {
    $relative = $_.FullName.Substring($snapshot.Length + 1)
    $sourceFile = Join-Path $sourceRoot $relative
    $originalHash = (Get-FileHash -LiteralPath $sourceFile -Algorithm SHA256).Hash
    $copiedHash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash
    if ($originalHash -ne $copiedHash) { throw "File changed while backing up: $relative. Run again when files are stable." }
    [pscustomobject]@{ Path = $relative.Replace('\','/'); Bytes = $_.Length; SHA256 = $copiedHash }
})
if (!(Test-Path -LiteralPath (Join-Path $snapshot '.env.local'))) { throw 'Root environment backup missing.' }
if (!(Test-Path -LiteralPath (Join-Path $snapshot 'server\.env'))) { throw 'Backend environment backup missing.' }
if (!(Test-Path -LiteralPath (Join-Path $snapshot 'endterm content\PickMe_AI_Report_Vishesh_Gupta_240692.pdf'))) { throw 'Final report backup missing.' }
$records | ConvertTo-Json -Depth 3 | Set-Content -LiteralPath (Join-Path $backupRoot 'file-manifest.json') -Encoding utf8
& git -C $sourceRoot bundle create (Join-Path $backupRoot 'PickMe-history.bundle') --all
if ($LASTEXITCODE -ne 0) { throw 'Git history backup failed.' }
& git -C $sourceRoot bundle verify (Join-Path $backupRoot 'PickMe-history.bundle') 2>&1 | Out-File (Join-Path $backupRoot 'git-bundle-verification.txt')
if ($LASTEXITCODE -ne 0) { throw 'Git history bundle failed verification.' }
$oldWorktree = Join-Path $sourceRoot '.kilo\worktrees\obtainable-buffer'
if (Test-Path -LiteralPath $oldWorktree) {
    & git -C $oldWorktree bundle create (Join-Path $backupRoot 'Older-worktree-history.bundle') HEAD
    if ($LASTEXITCODE -ne 0) { throw 'Older worktree history backup failed.' }
    & git -C $oldWorktree bundle verify (Join-Path $backupRoot 'Older-worktree-history.bundle') 2>&1 | Out-File (Join-Path $backupRoot 'older-worktree-verification.txt')
    if ($LASTEXITCODE -ne 0) { throw 'Older worktree verification failed.' }
}
@'
PickMe private recovery backup

KEEP THIS BACKUP PRIVATE. It contains API keys, database connection details and local room snapshots.
This directory is outside the original PickMe folder. Do not delete it with the project.

Contents
- project-files: source, reports, environment files, local settings, old worktree files and local data.
- PickMe-history.bundle: offline Git history with all refs.
- Older-worktree-history.bundle: the detached older worktree history, if it was present.
- file-manifest.json: SHA-256 hashes of the copied project files.
- project-files.zip: verified portable copy, including hidden environment files.

Restore from GitHub
1. git clone https://github.com/visheshgupta0404/PickMe.git
2. Copy .env.local and server/.env from project-files to matching locations in the clone.
3. Restore any other private files or reports you need from project-files.
4. npm ci; npm --prefix client ci; npm --prefix server ci
5. Install Python and run: python -m pip install -r ml_service/requirements.txt
6. Double-click Start PickMe.cmd.

Offline recovery
git clone PickMe-history.bundle PickMe-Restored
Then restore the environment/private files as above. A Git worktree pointer inside the saved
.kilo directory is archival metadata; use Older-worktree-history.bundle to clone that old checkout.

Excluded rebuildable/disposable material
node_modules, virtual environments, build output, Python caches, Git internal metadata
(preserved as bundles), and generated browser profiles under tmp. Standalone tmp files are retained.

Important limits
This backs up local files and Git history, not the hosted PostgreSQL database or hosting-account
environment variables that were never saved on this laptop. Local environment files reflect local
configuration. Keep access to GitHub, Vercel, Render, your database host and AI provider accounts.
Existing cloud deployments do not depend on the original local project folder.
'@ | Set-Content -LiteralPath (Join-Path $backupRoot 'RESTORE.txt') -Encoding utf8
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = Join-Path $backupRoot 'project-files.zip'
[IO.Compression.ZipFile]::CreateFromDirectory($snapshot, $archive, [IO.Compression.CompressionLevel]::Optimal, $false)
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    $entries = @($zip.Entries | Where-Object { $_.Name })
    if ($entries.Count -ne $records.Count) { throw 'Archive file count mismatch.' }
    foreach ($record in $records) {
        $entry = $zip.GetEntry($record.Path)
        if (!$entry) { throw "Archive missing file: $($record.Path)" }
        $stream = $entry.Open()
        $sha = [Security.Cryptography.SHA256]::Create()
        try { $actual = [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','') }
        finally { $stream.Dispose(); $sha.Dispose() }
        if ($actual -ne $record.SHA256) { throw "Archive hash mismatch: $($record.Path)" }
    }
} finally { $zip.Dispose() }
$summary = [pscustomobject]@{
    BackupFolder = $backupRoot
    Files = $records.Count
    EnvironmentFiles = @($records | Where-Object { [IO.Path]::GetFileName($_.Path) -like '.env*' } | ForEach-Object Path)
    ReportFiles = @($records | Where-Object { $_.Path -like 'endterm content/*' -or $_.Path -match '\.(docx|pptx|pdf)$' } | ForEach-Object Path)
    ArchiveBytes = (Get-Item -LiteralPath $archive).Length
    ArchiveSHA256 = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash
    Verified = $true
    GitCommit = (& git -C $sourceRoot rev-parse HEAD)
}
$summary | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $backupRoot 'VERIFIED.json') -Encoding utf8
$summary | ConvertTo-Json -Depth 4
