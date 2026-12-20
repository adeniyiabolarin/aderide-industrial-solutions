
$ErrorActionPreference = "Continue"
$Root = (Get-Location).Path
$Report = Join-Path $Root "sofycart-architecture-audit.txt"

function Section($Title) {
    Add-Content $Report "`r`n===== $Title ====="
}

function RelPath($Path) {
    $Path.Substring($Root.Length).TrimStart('\')
}

# Verify the working directory before inspecting anything.
if (!(Test-Path (Join-Path $Root "package.json"))) {
    Write-Host "ERROR: Run this script from the SofyCart project root." -ForegroundColor Red
    exit 1
}

# Exclude generated files, dependencies and environment files.
$Files = @(Get-ChildItem $Root -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
        $_.FullName -notmatch '\\(node_modules|\.next|\.git|coverage|dist|build)\\' -and
        $_.Name -notmatch '^\.env($|\.)' -and
        $_.FullName -ne $Report -and
        $_.FullName -ne $MyInvocation.MyCommand.Path
    })

"# SOFYCART READ-ONLY ARCHITECTURE AUDIT" | Set-Content $Report
"Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Add-Content $Report
"Project root: $Root" | Add-Content $Report
"Scope: Static inspection only; no source, database or deployment changes." | Add-Content $Report

# 1. Package and dependency information
Section "PACKAGE AND DEPENDENCIES"
$PackagePath = Join-Path $Root "package.json"
try {
    $Package = Get-Content $PackagePath -Raw | ConvertFrom-Json
    "Package name: $($Package.name)" | Add-Content $Report
    "Scripts:" | Add-Content $Report
    $Package.scripts | Format-List | Out-String |
        Add-Content $Report
    "Dependencies:" | Add-Content $Report
    $Package.dependencies | Format-List | Out-String |
        Add-Content $Report
    "Development dependencies:" | Add-Content $Report
    $Package.devDependencies | Format-List | Out-String |
        Add-Content $Report
} catch {
    "Could not parse package.json: $($_.Exception.Message)" |
        Add-Content $Report
}

# 2. Application structure and route inventory
Section "APPLICATION FILE INVENTORY"
$Files | ForEach-Object { RelPath $_.FullName } |
    Sort-Object | Add-Content $Report

Section "NEXT.JS PAGES AND LAYOUTS"
$Files | Where-Object {
    $_.FullName -match '\\(page|layout|loading|error|not-found|template|default)\.(tsx|ts|jsx|js)$'
} | ForEach-Object { RelPath $_.FullName } |
    Sort-Object | Add-Content $Report

Section "API ROUTES AND EXPORTED HTTP METHODS"
$RouteFiles = @($Files | Where-Object {
    $_.FullName -match '\\app\\api\\.*\\route\.(ts|js)$'
})
foreach ($File in $RouteFiles) {
    $Path = RelPath $File.FullName
    $Matches = Select-String -Path $File.FullName `
        -Pattern 'export\s+(async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\b|export\s+const\s+(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\b'
    $Methods = @($Matches | ForEach-Object {
        if ($_.Line -match '\b(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\b') {
            $Matches[1]
        }
    } | Sort-Object -Unique)
    "$Path | Methods: $($Methods -join ', ')" | Add-Content $Report
}

# 3. Prisma schema and migration inventory
Section "PRISMA SCHEMA"
$Schema = Join-Path $Root "prisma\schema.prisma"
if (Test-Path $Schema) {
    Get-Content $Schema | Add-Content $Report
} else {
    "prisma/schema.prisma not found at the expected path." |
        Add-Content $Report
}

Section "PRISMA MIGRATIONS"
$MigrationDir = Join-Path $Root "prisma\migrations"
if (Test-Path $MigrationDir) {
    Get-ChildItem $MigrationDir -Directory |
        Sort-Object Name |
        ForEach-Object { $_.Name } | Add-Content $Report
} else {
    "No prisma/migrations directory found at the expected path." |
        Add-Content $Report
}

# 4. Authentication and security evidence: filenames and line numbers only
Section "AUTHENTICATION AND AUTHORIZATION REFERENCES"
$AuthPattern = 'NextAuth|authOptions|getServerSession|requireAdmin|NEXTAUTH_SECRET|AUTH_SECRET|NEXTAUTH_URL|middleware|authorized\('
foreach ($File in $Files) {
    $Hits = Select-String -Path $File.FullName -Pattern $AuthPattern -CaseSensitive:$false
    foreach ($Hit in $Hits) {
        "$(RelPath $File.FullName):$($Hit.LineNumber) | authentication/security reference" |
            Add-Content $Report
    }
}

# 5. External URLs: record hostnames only, never entire source lines
Section "EXTERNAL URL HOSTNAMES FOUND IN SOURCE"
$Hosts = @()
foreach ($File in $Files) {
    $Lines = Select-String -Path $File.FullName `
        -Pattern 'https?://[A-Za-z0-9.-]+' -CaseSensitive:$false
    foreach ($Hit in $Lines) {
        $HostMatch = [regex]::Match($Hit.Line, 'https?://[A-Za-z0-9.-]+')
        if ($HostMatch.Success) {
            $Hosts += "$($HostMatch.Value) | $(RelPath $File.FullName):$($Hit.LineNumber)"
        }
    }
}
$Hosts | Sort-Object -Unique | Add-Content $Report

# 6. Integration/configuration references: filenames and line numbers only
Section "EXTERNAL INTEGRATION REFERENCES"
$IntegrationPattern = 'paystack|cloudinary|brevo|sendinblue|resend|whatsapp|nodemailer|process\.env|fetch\(|createTransport|sendMail|PrismaClient|DATABASE_URL|NEXT_PUBLIC_SITE_URL'
foreach ($File in $Files) {
    $Hits = Select-String -Path $File.FullName `
        -Pattern $IntegrationPattern -CaseSensitive:$false
    foreach ($Hit in $Hits) {
        "$(RelPath $File.FullName):$($Hit.LineNumber) | integration/configuration reference" |
            Add-Content $Report
    }
}

# 7. Environment variable names only; values are never written to the report
Section "ENVIRONMENT VARIABLE NAMES ONLY"
$EnvFiles = @(Get-ChildItem $Root -Force -File |
    Where-Object { $_.Name -match '^\.env($|\.)' })
foreach ($File in $EnvFiles) {
    "File: $($File.Name)" | Add-Content $Report
    foreach ($Line in (Get-Content $File.FullName -ErrorAction SilentlyContinue)) {
        if ($Line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=') {
            "  $($Matches[1])" | Add-Content $Report
        }
    }
}
"Environment values intentionally excluded." | Add-Content $Report

# 8. Deployment, version control and configuration files
Section "PROJECT CONFIGURATION FILES"
$Files | Where-Object {
    $_.Name -match '^(next\.config|tsconfig|eslint\.config|postcss\.config|vercel\.json|Dockerfile|\.gitignore|\.npmrc|\.nvmrc|pnpm-workspace\.yaml|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)'
} | ForEach-Object { RelPath $_.FullName } |
    Sort-Object -Unique | Add-Content $Report

Section "GIT STATUS (READ-ONLY)"
if (Get-Command git -ErrorAction SilentlyContinue) {
    git -C $Root status --short --branch 2>&1 |
        Add-Content $Report
    git -C $Root remote -v 2>&1 |
        ForEach-Object {
            # Keep remote names and host/path; do not expose URL credentials.
            $_ -replace '(https?://)[^/@\s]+@', '$1[REDACTED]@'
        } | Add-Content $Report
} else {
    "Git command unavailable." | Add-Content $Report
}

Section "AUDIT LIMITATIONS"
@(
    "This is static evidence, not proof that every integration is active in production."
    "No environment variable values were written to this report."
    "No database connection, migration, deployment or application write operation was performed."
    "Cloud provider dashboards and production runtime behavior were not inspected."
) | Add-Content $Report

Write-Host "`nAudit completed." -ForegroundColor Green
Write-Host "Report: $Report" -ForegroundColor Cyan
Write-Host "Review the report before sharing it. It may contain internal file paths and schema details."
