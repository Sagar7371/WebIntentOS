$ErrorActionPreference = "Continue"
$intervalSeconds = 15

Write-Host "WebIntentOS Auto-Sync started. Checking GitHub every $intervalSeconds seconds." -ForegroundColor Cyan
Write-Host "Keep this PowerShell window open. Press Ctrl+C to stop." -ForegroundColor Yellow

while ($true) {
    git fetch origin main --quiet

    if ($LASTEXITCODE -ne 0) {
        Write-Host "Could not reach GitHub. Retrying in $intervalSeconds seconds..." -ForegroundColor Yellow
    }
    else {
        $status = git status --porcelain

        if ($status) {
            Write-Host "Local changes detected. Skipping pull to protect your work." -ForegroundColor Yellow
        }
        else {
            $behind = git rev-list --count HEAD..origin/main

            if ($LASTEXITCODE -eq 0 -and [int]$behind -gt 0) {
                git pull --ff-only origin main

                if ($LASTEXITCODE -eq 0) {
                    Write-Host "Project updated from GitHub. Vite should refresh changed files automatically." -ForegroundColor Green
                }
                else {
                    Write-Host "Auto-pull could not complete. Please check Git status." -ForegroundColor Red
                }
            }
        }
    }

    Start-Sleep -Seconds $intervalSeconds
}
