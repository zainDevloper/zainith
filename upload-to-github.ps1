# ================================================================
#  ZA - Digital Experience - Upload to GitHub (Windows PowerShell)
# ================================================================
#  HOW TO RUN (from inside the project folder):
#    powershell -ExecutionPolicy Bypass -File .\upload-to-github.ps1
#
#  First time: it sets up Git, connects your GitHub repository and uploads.
#  Later:      run it again to upload your latest changes.
#  It never uploads secret files (.env.local etc.).
# ================================================================

$ErrorActionPreference = "Continue"  # git writes normal progress to stderr; we check exit codes ourselves
Set-Location -Path $PSScriptRoot

function Step($text) { Write-Host "`n==> $text" -ForegroundColor Cyan }
function Ok($text)   { Write-Host "    $text" -ForegroundColor Green }
function Warn($text) { Write-Host "    $text" -ForegroundColor Yellow }
function Fail($text) { Write-Host "`nSTOPPED: $text" -ForegroundColor Red; exit 1 }

# 1. Is Git installed?
Step "Checking Git"
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Fail "Git is not installed. Download it from https://git-scm.com/download/win, install it, close and reopen PowerShell, then run this script again."
}
Ok (git --version)

# 2. Your name and email for commits (asked only once)
Step "Checking your Git identity"
$name  = git config --global user.name
$email = git config --global user.email
if (-not $name)  { $name  = Read-Host "    Your name (e.g. Zain Ul Abdeen)";      git config --global user.name  "$name" }
if (-not $email) { $email = Read-Host "    Your GitHub email address";          git config --global user.email "$email" }
Ok "$name <$email>"

# 3. Create the local repository (first time only)
Step "Preparing the repository"
if (-not (Test-Path ".git")) {
    git init | Out-Null
    if ($LASTEXITCODE -ne 0) { Fail "git init failed." }
    git branch -M main
    Ok "New Git repository created (branch: main)"
} else {
    Ok "Git repository already exists"
}

# 4. Safety check: make sure secrets are ignored
Step "Safety check for secret files"
if (-not (Test-Path ".gitignore")) { Fail ".gitignore is missing - do not upload without it." }
foreach ($f in @(".env", ".env.local", ".env.production", ".env.development")) {
    if (Test-Path $f) {
        git check-ignore -q $f
        if ($LASTEXITCODE -ne 0) { Fail "$f would be uploaded. Check .gitignore before continuing." }
        Ok "$f exists and is correctly ignored"
    }
}

# 5. Stage everything and double-check nothing secret slipped in
git add -A
$staged = git diff --cached --name-only
$secret = $staged | Where-Object { $_ -match '(^|/)\.env' -and $_ -notmatch '\.env\.example$' }
if ($secret) { git reset | Out-Null; Fail "Secret file(s) staged: $secret - upload cancelled." }
if ($staged | Where-Object { $_ -match '^node_modules/' }) { git reset | Out-Null; Fail "node_modules was staged - check .gitignore." }
Ok "No secrets or node_modules in the upload"

# 6. Commit
Step "Saving a snapshot (commit)"
if (-not $staged) {
    Warn "No new changes to save."
} else {
    $msg = Read-Host "    Short description of this upload (press Enter for default)"
    if (-not $msg) { $msg = "Update ZA - Digital Experience portfolio" }
    git commit -m "$msg" | Out-Null
    if ($LASTEXITCODE -ne 0) { Fail "Commit failed. Check the message above." }
    Ok "Saved: $msg"
}

# 7. Connect to GitHub (first time only)
Step "Connecting to GitHub"
$remote = $null
if ((git remote) -contains "origin") { $remote = git remote get-url origin }
if (-not $remote) {
    Write-Host "    Create an EMPTY repository on github.com first (no README, no .gitignore)." -ForegroundColor Gray
    $remote = Read-Host "    Paste the repository URL (e.g. https://github.com/your-name/za-portfolio.git)"
    if ($remote -notmatch '^https://github\.com/.+/.+') { Fail "That doesn't look like a GitHub repository URL." }
    if ($remote -notmatch '\.git$') { $remote = "$remote.git" }
    git remote add origin $remote
}
Ok "origin -> $remote"

# 8. Upload
Step "Uploading to GitHub"
Write-Host "    A GitHub sign-in window may open the first time - sign in there." -ForegroundColor Gray
git push -u origin main
if ($LASTEXITCODE -ne 0) { Fail "Upload failed. Check the message above (sign-in, internet, or repository URL)." }

$web = $remote -replace '\.git$', ''
Write-Host "`nDONE! Your project is on GitHub: $web" -ForegroundColor Green
Write-Host "Next: deploy it on Vercel - see GITHUB_SETUP.md, Part 3." -ForegroundColor Green
