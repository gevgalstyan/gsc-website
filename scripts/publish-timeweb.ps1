[CmdletBinding()]
param(
    [string]$ExpectedBranch = 'timeweb-static',
    [string]$ExpectedLocalBranch = 'codex/site-design-refresh-recovered',
    [string]$AppId = '246089',
    [int]$TimeoutMinutes = 30,
    [switch]$TestCurlArguments,
    [switch]$TestGitState,
    [string]$ExpectedCommit = '',
    [string]$ExpectedProductionCommit = '7aa63cef1d3075818023e251cfe37d97e0167e56',
    [string]$TokenPath = 'D:\gsc-project\tmp\tatnet\.env.timeweb.local'
)

# Run from regular Windows PowerShell 5.1. curl.exe keeps Windows certificate
# validation enabled; this script never disables TLS verification.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$script:ApiRoot = 'https://api.timeweb.cloud'
$script:RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $script:RepoRoot

function Stop-Safely([string]$Message) {
    throw $Message
}

function Read-EnvValue([string]$Path, [string]$Name) {
    if (-not (Test-Path -LiteralPath $Path)) { return $null }
    $line = Get-Content -LiteralPath $Path | Where-Object { $_ -match ('^\s*' + [regex]::Escape($Name) + '\s*=') } | Select-Object -First 1
    if (-not $line) { return $null }
    $value = $line.Substring($line.IndexOf('=') + 1).Trim()
    if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) {
        $value = $value.Substring(1, $value.Length - 2)
    }
    return $value
}

function Read-EffectiveEnvValue([string]$Path, [string]$Name) {
    $processValue = [Environment]::GetEnvironmentVariable($Name, 'Process')
    if (-not [string]::IsNullOrEmpty($processValue)) { return $processValue }
    return Read-EnvValue $Path $Name
}

function New-CurlArgumentList([string]$Method, [string]$Url, [string]$Token = $null, [string]$Body = $null, [string]$OutputPath = $null) {
    if ([string]::IsNullOrWhiteSpace($Url)) { Stop-Safely 'A non-empty HTTPS URL is required for curl.exe.' }
    $parsedUrl = $null
    if (-not [Uri]::TryCreate($Url, [UriKind]::Absolute, [ref]$parsedUrl) -or $parsedUrl.Scheme -ne 'https') {
        Stop-Safely 'curl.exe URL must be an absolute HTTPS address.'
    }
    if (-not $OutputPath) { $OutputPath = Join-Path $env:TEMP ('timeweb-response-' + [Guid]::NewGuid().ToString('N') + '.tmp') }
    $curlArgumentList = @('--silent', '--show-error', '--location', '--max-redirs', '5', '--connect-timeout', '20', '--max-time', '90', '--request', $Method,
        '--output', $OutputPath,
        '--write-out', '%{http_code}', '--proto', '=https')
    if ($Token) {
        $curlArgumentList += @('--header', ('Authorization: Bearer ' + $Token), '--header', 'Accept: application/json')
    }
    # Windows PowerShell 5.1 can drop an empty native argument. A blank
    # --data-binary value would consume the following URL and make curl report
    # that no URL was supplied. Add request-body switches only for a real body.
    if (-not [string]::IsNullOrEmpty($Body)) {
        $curlArgumentList += @('--header', 'Content-Type: application/json', '--data-binary', $Body)
    }
    $curlArgumentList += $Url
    return ,$curlArgumentList
}

function Invoke-CurlResponse([string]$Method, [string]$Url, [string]$Token = $null, [string]$Body = $null) {
    if ([string]::IsNullOrWhiteSpace($Url)) { Stop-Safely 'A non-empty HTTPS URL is required for curl.exe.' }
    $bodyPath = Join-Path $env:TEMP ('timeweb-response-' + [Guid]::NewGuid().ToString('N') + '.tmp')
    try {
        $curlArgumentList = New-CurlArgumentList -Method $Method -Url $Url -Token $Token -Body $Body -OutputPath $bodyPath
        $statusText = & curl.exe @curlArgumentList 2>$null
        $curlExit = $LASTEXITCODE
        if ($curlExit -ne 0) {
            Stop-Safely 'curl.exe could not complete the HTTPS request. Check network and certificate access in this PowerShell session.'
        }
        $statusCode = 0
        if (-not [int]::TryParse(([string]$statusText).Trim(), [ref]$statusCode)) {
            Stop-Safely 'The server returned an unreadable HTTP status.'
        }
        $responseBody = ''
        if (Test-Path -LiteralPath $bodyPath) { $responseBody = [IO.File]::ReadAllText($bodyPath) }
        return @{ Status = $statusCode; Body = $responseBody }
    } finally {
        if (Test-Path -LiteralPath $bodyPath) { Remove-Item -LiteralPath $bodyPath -Force -ErrorAction SilentlyContinue }
    }
}

function Invoke-TimewebJson([string]$Method, [string]$Url, [string]$Token, [string]$Body = $null) {
    $response = Invoke-CurlResponse $Method $Url $Token $Body
    if ($response.Status -lt 200 -or $response.Status -ge 300) {
        $description = switch ($response.Status) {
            401 { 'Authentication failed; check the token.' }
            403 { 'The token may lack permission for this action.' }
            404 { 'Application or API endpoint was not found.' }
            { $_ -ge 500 } { 'Timeweb reported a server error.' }
            default { 'Timeweb rejected the request.' }
        }
        Stop-Safely ('Timeweb API returned HTTP ' + $response.Status + ': ' + $description)
    }
    try { return ($response.Body | ConvertFrom-Json) }
    catch { Stop-Safely 'Timeweb API returned a successful status with invalid JSON.' }
}

function Find-BranchValue($Object) {
    if ($null -eq $Object) { return $null }
    if ($Object -is [System.Collections.IDictionary]) {
        foreach ($key in @('branch', 'branch_name', 'git_branch')) {
            if ($Object.Contains($key) -and $Object[$key] -is [string] -and $Object[$key]) { return [string]$Object[$key] }
        }
        foreach ($key in $Object.Keys) {
            $found = Find-BranchValue $Object[$key]
            if ($found) { return $found }
        }
    } elseif ($Object -is [System.Array]) {
        foreach ($item in $Object) { $found = Find-BranchValue $item; if ($found) { return $found } }
    } elseif ($Object -is [PSCustomObject]) {
        foreach ($key in @('branch', 'branch_name', 'git_branch')) {
            $property = $Object.PSObject.Properties[$key]
            if ($property -and $property.Value -is [string] -and $property.Value) { return [string]$property.Value }
        }
        foreach ($property in $Object.PSObject.Properties) {
            $found = Find-BranchValue $property.Value
            if ($found) { return $found }
        }
    }
    return $null
}

function Resolve-GitPath([string]$GitPath, [string]$BasePath) {
    if ([string]::IsNullOrWhiteSpace($GitPath)) { Stop-Safely 'Git returned an empty deployment marker path.' }
    $candidate = $GitPath.Trim()
    # Git for Windows can return an absolute drive path using forward slashes,
    # especially when the repository is a linked worktree. Never Join-Path an
    # already rooted path to the repository; that creates an invalid D:\D:\... path.
    if ($candidate -match '^/([A-Za-z])/(.*)$') {
        $candidate = $Matches[1] + ':\' + ($Matches[2] -replace '/', '\')
    } elseif ($candidate -match '^[A-Za-z]:[\\/]') {
        $candidate = $candidate -replace '/', '\'
    } elseif ($candidate -match '^\\\\') {
        $candidate = $candidate -replace '/', '\'
    } elseif ([IO.Path]::IsPathRooted($candidate)) {
        Stop-Safely 'Git returned an unsupported rooted deployment marker path.'
    } else {
        $candidate = Join-Path $BasePath $candidate
    }
    try { return [IO.Path]::GetFullPath($candidate) }
    catch { Stop-Safely 'Git returned an invalid deployment marker path.' }
}

function Get-PendingMergeHead {
    $previousPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $mergeOutput = & git rev-parse -q --verify MERGE_HEAD 2>&1
        $mergeExit = $LASTEXITCODE
    } finally { $ErrorActionPreference = $previousPreference }
    if ($mergeExit -eq 1) { return $null }
    if ($mergeExit -ne 0) { Stop-Safely 'Could not inspect the repository merge state.' }
    if ($null -eq $mergeOutput) { Stop-Safely 'Git reported a merge in progress but returned no MERGE_HEAD value.' }
    $mergeHead = ([string]$mergeOutput).Trim()
    if (-not $mergeHead) { Stop-Safely 'Git returned an empty MERGE_HEAD value.' }
    return $mergeHead
}

function Get-AppObject($Response) {
    if ($Response.app) { return $Response.app }
    if ($Response.apps) {
        $match = @($Response.apps | Where-Object { [string]$_.id -eq $AppId }) | Select-Object -First 1
        if ($match) { return $match }
    }
    return $Response
}

function Save-RollbackRecord($App, $Deployments, [string]$Commit, [string]$AppBranch, [string]$PreviousProductionCommit) {
    # Whitelist rollback-relevant metadata. Do not copy application environment
    # variables or any arbitrary API response fields into the file.
    $safeApp = [ordered]@{
        id = [string]$App.id
        name = [string]$App.name
        status = [string]$App.status
        branch = $AppBranch
    }
    foreach ($field in @('domain', 'domains', 'framework', 'publish_directory', 'root_directory', 'region', 'resources', 'auto_deploy')) {
        $property = $App.PSObject.Properties[$field]
        if ($property) { $safeApp[$field] = $property.Value }
    }
    $recent = @()
    foreach ($item in @($Deployments | Select-Object -First 5)) {
        $recent += [ordered]@{
            id = [string]$item.id
            commit_sha = [string]$item.commit_sha
            status = [string]$item.status
            created_at = [string]$item.created_at
            finished_at = [string]$item.finished_at
        }
    }
    $previousSuccessful = @($Deployments | Where-Object {
        [string]$_.commit_sha -ne $Commit -and [string]$_.status -match '^(success|successful|deployed|ready|completed)$'
    } | Sort-Object { [string]$_.created_at } -Descending | Select-Object -First 1)
    $path = Join-Path 'D:\gsc-project\recovery' ('timeweb-rollback-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.json')
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $path) | Out-Null
    $record = [ordered]@{
        captured_at = (Get-Date).ToString('o')
        requested_commit = $Commit
        previous_production_branch_commit = $PreviousProductionCommit
        previous_deployed_commit = if ($previousSuccessful.Count -gt 0) { [string]$previousSuccessful[0].commit_sha } else { $null }
        previous_deployment_id = if ($previousSuccessful.Count -gt 0) { [string]$previousSuccessful[0].id } else { $null }
        app = $safeApp
        recent_deployments = $recent
        rollback_procedure = 'Redeploy the recorded previous_deployed_commit with POST /api/v1/apps/246089/deploy and JSON body {"commit_sha":"<previous_deployed_commit>"}; monitor its deployment ID until success, then verify the public site.'
        note = 'Rollback metadata only. Application secret values are intentionally excluded; use the recorded previous deployment in Timeweb.'
    }
    $record | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $path -Encoding UTF8
    Write-Output ('Rollback metadata saved: ' + $path)
}

if ($TestCurlArguments) {
    $testUrl = 'https://api.timeweb.cloud/api/v1/apps/246089'
    $testArguments = New-CurlArgumentList -Method 'GET' -Url $testUrl -Token 'synthetic-token-for-argument-test'
    $testPostBody = '{"commit_sha":"0000000000000000000000000000000000000000"}'
    $testPostArguments = New-CurlArgumentList -Method 'POST' -Url $testUrl -Token 'synthetic-token-for-argument-test' -Body $testPostBody
    $urlCount = @($testArguments | Where-Object { $_ -ceq $testUrl }).Count
    $authHeader = @($testArguments | Where-Object { $_ -like 'Authorization: Bearer *' })
    $emptyArguments = @($testArguments | Where-Object { [string]::IsNullOrEmpty([string]$_) })
    $bodyIndex = [Array]::IndexOf($testPostArguments, '--data-binary')
    $emptyUrlRejected = $false
    try { $null = New-CurlArgumentList -Method 'GET' -Url '' }
    catch { $emptyUrlRejected = $true }
    if ($urlCount -ne 1 -or $testArguments[$testArguments.Count - 1] -cne $testUrl -or $authHeader.Count -ne 1 -or
        $emptyArguments.Count -gt 0 -or -not $emptyUrlRejected -or $testArguments -contains '--data-binary' -or
        $bodyIndex -lt 0 -or $testPostArguments[$bodyIndex + 1] -cne $testPostBody -or $testPostArguments[$testPostArguments.Count - 1] -cne $testUrl) {
        throw 'curl.exe argument construction test failed.'
    }
    Write-Output 'curl.exe arguments passed the offline test; no network request was made and the synthetic token was not printed.'
    return
}

if ($TestGitState) {
    $stateBranchOutput = & git branch --show-current
    $stateBranchExit = $LASTEXITCODE
    $stateBranch = if ($null -eq $stateBranchOutput) { '' } else { ([string]$stateBranchOutput).Trim() }
    if ($stateBranchExit -ne 0 -or $stateBranch -ne $ExpectedLocalBranch) {
        throw 'Git-state check expected the prepared local branch.'
    }
    $pendingMerge = Get-PendingMergeHead
    if ($pendingMerge) { throw 'Git-state check expected no pending merge.' }
    $headOutput = & git rev-parse HEAD
    $headExit = $LASTEXITCODE
    $head = if ($null -eq $headOutput) { '' } else { ([string]$headOutput).Trim() }
    if ($headExit -ne 0 -or -not $head -or -not $ExpectedCommit -or $head -ne $ExpectedCommit) { throw 'Git-state check did not match the exact expected release commit.' }
    $parentOutput = & git rev-list --parents -n 1 HEAD
    $parentExit = $LASTEXITCODE
    $parents = if ($null -eq $parentOutput) { @() } else { ([string]$parentOutput).Trim() -split '\s+' }
    & git merge-base --is-ancestor $ExpectedProductionCommit HEAD
    if ($parentExit -ne 0 -or $LASTEXITCODE -ne 0) {
        throw 'Git-state check found that the verified production base is not an ancestor of this release.'
    }
    $testIntentName = 'timeweb-publish-intent-246089-' + $ExpectedCommit + '.json'
    $outsideRepoDirectory = [IO.Path]::GetPathRoot($script:RepoRoot)
    Push-Location -LiteralPath $outsideRepoDirectory
    try {
        $testGitPathOutput = & git -C $script:RepoRoot rev-parse --git-path $testIntentName
        $testGitPathExit = $LASTEXITCODE
    } finally { Pop-Location }
    if ($testGitPathExit -ne 0 -or $null -eq $testGitPathOutput) { throw 'Git-state check could not resolve the deployment marker path.' }
    $resolvedGitPath = Resolve-GitPath -GitPath ([string]$testGitPathOutput) -BasePath $script:RepoRoot
    $absoluteCandidate = ([string]$testGitPathOutput).Trim() -replace '/', '\'
    $expectedAbsoluteGitPath = [IO.Path]::GetFullPath($absoluteCandidate)
    $resolvedRelativePath = Resolve-GitPath -GitPath 'relative-marker-test\intent.json' -BasePath $script:RepoRoot
    $expectedRelativePath = [IO.Path]::GetFullPath((Join-Path $script:RepoRoot 'relative-marker-test\intent.json'))
    if (-not [IO.Path]::IsPathRooted($resolvedGitPath) -or $resolvedGitPath -ne $expectedAbsoluteGitPath -or
        -not (Test-Path -LiteralPath (Split-Path -Parent $resolvedGitPath)) -or
        $resolvedRelativePath -ne $expectedRelativePath) {
        throw 'Git-state check failed absolute or relative marker path resolution.'
    }
    Write-Output ('Exact release commit descends from verified production base on ' + $ExpectedLocalBranch + '; no pending merge; no credentials read.')
    Write-Output 'Deployment marker path resolution passed for absolute Git worktree output and relative output from a different working directory.'
    return
}

try {
    $tokenDirectory = Split-Path -Parent $TokenPath
    $tokenRepoRootOutput = & git -C $tokenDirectory rev-parse --show-toplevel
    $tokenRepoRootExit = $LASTEXITCODE
    if ($tokenRepoRootExit -ne 0 -or -not $tokenRepoRootOutput) { Stop-Safely 'Could not verify the Git repository containing the configured token file.' }
    $tokenRepoRoot = ([string]$tokenRepoRootOutput).Trim()
    $tokenFileName = Split-Path -Leaf $TokenPath
    & git -C $tokenRepoRoot check-ignore -q -- $tokenFileName
    if ($LASTEXITCODE -ne 0) { Stop-Safely 'The configured token file is not excluded by Git ignore rules.' }
    $tokenTracked = @(& git -C $tokenRepoRoot ls-files -- $tokenFileName)
    if ($LASTEXITCODE -ne 0 -or $tokenTracked.Count -gt 0) { Stop-Safely 'The configured token file is tracked by Git.' }
    $token = Read-EnvValue $TokenPath 'TIMEWEB_CLOUD_TOKEN'
    if (-not $token) { Stop-Safely 'TIMEWEB_CLOUD_TOKEN is missing or empty in the configured token file.' }
    & git check-ignore -q '.env.local'
    if ($LASTEXITCODE -ne 0) { Stop-Safely '.env.local is not ignored by Git.' }
    $trackedPrivateFiles = @(& git ls-files -- '.env.local' '.env.timeweb.local')
    if ($LASTEXITCODE -ne 0 -or $trackedPrivateFiles.Count -gt 0) { Stop-Safely 'A local environment file is tracked by Git.' }

    Write-Output 'Fetching the latest production and translation refs from GitHub...'
    $previousPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        & git fetch -q origin ('+refs/heads/' + $ExpectedBranch + ':refs/remotes/origin/' + $ExpectedBranch) 2>&1 | Out-Null
        $fetchExit = $LASTEXITCODE
    } finally { $ErrorActionPreference = $previousPreference }
    if ($fetchExit -ne 0) { Stop-Safely 'Could not fetch the latest GitHub refs. Check GitHub credentials and TLS in this PowerShell session.' }
    $branchOutput = & git branch --show-current
    $branchExit = $LASTEXITCODE
    $branch = if ($null -eq $branchOutput) { '' } else { ([string]$branchOutput).Trim() }
    if ($branchExit -ne 0 -or $branch -ne $ExpectedLocalBranch) {
        Stop-Safely ('Expected the prepared local branch ' + $ExpectedLocalBranch + '; current branch is ' + $branch + '.')
    }
    $commit = ([string](& git rev-parse HEAD)).Trim()
    if (-not $ExpectedCommit -or $commit -ne $ExpectedCommit) {
        Stop-Safely 'The local HEAD does not match the exact release commit supplied for publication.'
    }
    $productionRef = ([string](& git rev-parse ('refs/remotes/origin/' + $ExpectedBranch))).Trim()
    if ($LASTEXITCODE -ne 0 -or $productionRef -notin @($ExpectedProductionCommit, $commit)) {
        Stop-Safely 'GitHub timeweb-static changed from the verified latest production commit. Review the new commit before retrying.'
    }
    $previousPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $remoteLine = & git ls-remote origin ('refs/heads/' + $ExpectedBranch) 2>&1
        $remoteExit = $LASTEXITCODE
    } finally { $ErrorActionPreference = $previousPreference }
    if ($remoteExit -ne 0 -or -not $remoteLine) { Stop-Safely 'Could not verify the GitHub production branch from this terminal.' }
    $productionRemoteSha = ([string]$remoteLine).Split()[0]
    if ($productionRemoteSha -ne $productionRef) {
        Stop-Safely 'GitHub production branch changed during verification. No update was pushed.'
    }
    $pendingMerge = Get-PendingMergeHead
    if ($pendingMerge) { Stop-Safely 'A pending Git merge exists. Resolve it and create the reviewed release commit before publishing.' }
    $gitStatusLines = & git status --porcelain --untracked-files=all
    $gitStatusExit = $LASTEXITCODE
    $dirtyPaths = @($gitStatusLines | Where-Object {
        $_ -notmatch '^\?\? scripts/verify-live-travel\.mjs$'
    })
    if ($gitStatusExit -ne 0 -or $dirtyPaths.Count -gt 0) { Stop-Safely 'The working tree has unrelated uncommitted changes. Commit or stash them before publishing.' }
    if ($productionRemoteSha -ne $ExpectedProductionCommit -and $productionRemoteSha -ne $commit) {
        Stop-Safely 'The production branch is neither the verified production head nor the prepared release commit.'
    }
    & git merge-base --is-ancestor $ExpectedProductionCommit $commit
    if ($LASTEXITCODE -ne 0) { Stop-Safely 'The exact release commit does not descend from the verified latest production commit.' }
    & git diff --quiet ($ExpectedProductionCommit + '..' + $commit) -- 'src/data/questions.json'
    if ($LASTEXITCODE -ne 0) { Stop-Safely 'The bundled question library differs from the verified production base.' }
    $adminSource = Get-Content -LiteralPath (Join-Path $script:RepoRoot 'src\components\admin-dashboard.tsx') -Raw
    if ($adminSource -notmatch 'questionOverrideEditorEnabledForRelease\s*=\s*false' -or
        $adminSource -notmatch 'questionOverrideEditorEnabledForRelease\s*&&\s*<section className="admin-panel question-library-admin"') {
        Stop-Safely 'The bilingual bundled-question editor release gate is missing or enabled.'
    }
    Write-Output ('Exact release commit descends from verified production base: ' + $ExpectedProductionCommit + ' -> ' + $commit)
    Write-Output 'Bundled question source is unchanged; bilingual editor remains disabled.'

    $envPath = Join-Path $script:RepoRoot '.env.local'
    $backend = Read-EffectiveEnvValue $envPath 'NEXT_PUBLIC_SUPABASE_URL'
    $publishableKey = Read-EffectiveEnvValue $envPath 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'
    $privacy = Read-EffectiveEnvValue $envPath 'NEXT_PUBLIC_PRIVACY_PROTECTION_MODE'
    $turnstile = Read-EffectiveEnvValue $envPath 'NEXT_PUBLIC_TURNSTILE_SITE_KEY'
    if (-not $backend -or -not $publishableKey -or -not $turnstile) { Stop-Safely 'Tatnet URL, publishable key, or Turnstile site key is missing from .env.local.' }
    $backendUri = $null
    if (-not [Uri]::TryCreate($backend, [UriKind]::Absolute, [ref]$backendUri) -or $backendUri.Host -notmatch '^[a-z0-9-]+\.supa\.tatnet\.cloud$') {
        Stop-Safely 'NEXT_PUBLIC_SUPABASE_URL is not a Tatnet project URL.'
    }
    if (-not $publishableKey.StartsWith('sb_publishable_')) { Stop-Safely 'The configured backend key is not a publishable key.' }
    if ($privacy -eq 'disabled') { Stop-Safely 'Privacy protection is disabled in .env.local.' }
    if ((Read-EffectiveEnvValue $envPath 'NEXT_PUBLIC_GOOGLE_AUTH_ENABLED') -eq 'true' -or (Read-EffectiveEnvValue $envPath 'NEXT_PUBLIC_TELEGRAM_AUTH_ENABLED') -eq 'true') {
        Stop-Safely 'A disabled social sign-in provider is enabled in the release configuration.'
    }
    if ((Read-EffectiveEnvValue $envPath 'NEXT_PUBLIC_PHOTO_CONSENT_LEDGER') -eq 'enabled') {
        Stop-Safely 'The review-only photo consent ledger is enabled without an approved production migration.'
    }
    Write-Output ('Tatnet project URL verified: ' + $backendUri.Host + '; secrets and keys remain hidden.')

    $siteRoot = 'https://galstyansspeakingclub.ru'
    $currentPrivacy = Invoke-CurlResponse 'GET' ($siteRoot + '/privacy/')
    if ($currentPrivacy.Status -ne 200 -or $currentPrivacy.Body -notmatch '<time[^>]+datetime="(\d{4}-\d{2}-\d{2})"') {
        Stop-Safely 'Could not read the currently published legal effective date; refusing to alter it in this build.'
    }
    $date = $Matches[1]
    if ($date -ne '2026-12-16') { Stop-Safely ('The published legal date is ' + $date + '; this release must preserve 2026-12-16.') }
    $env:NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE = $date
    Write-Output ('Preserving the currently published legal effective date: ' + $date)
    $checks = @(
        @{ Name = 'Question data validation'; Command = 'npm.cmd'; NpmArguments = @('run', 'validate:questions') },
        @{ Name = 'Translation coverage validation'; Command = 'npm.cmd'; NpmArguments = @('run', 'validate:translations') },
        @{ Name = 'Type check'; Command = 'npm.cmd'; NpmArguments = @('run', 'type-check') },
        @{ Name = 'Lint'; Command = 'npm.cmd'; NpmArguments = @('run', 'lint') },
        @{ Name = 'Auth and SQL tests'; Command = 'npm.cmd'; NpmArguments = @('run', 'test:auth') },
        @{ Name = 'Tatnet schema tests'; Command = 'npm.cmd'; NpmArguments = @('run', 'test:tatnet') },
        @{ Name = 'Production build'; Command = 'npm.cmd'; NpmArguments = @('run', 'build') },
        @{ Name = 'Static export validation'; Command = 'npm.cmd'; NpmArguments = @('run', 'validate:static') }
    )
    foreach ($check in $checks) {
        Write-Output ('Running ' + $check.Name + '...')
        $checkArguments = $check.NpmArguments
        & $check.Command @checkArguments
        if ($LASTEXITCODE -ne 0) { Stop-Safely ($check.Name + ' failed; no deployment was started.') }
    }
    & node 'scripts/verify-tatnet-preview.mjs' '--release'
    if ($LASTEXITCODE -ne 0) { Stop-Safely 'Tatnet release bundle verification failed; no deployment was started.' }
    $marker = Get-Content -LiteralPath (Join-Path $script:RepoRoot 'out\auth-build-status.json') -Raw | ConvertFrom-Json
    if ($marker.mode -ne 'production' -or -not $marker.privacy_protection_enabled -or -not $marker.supabase_configured -or -not $marker.turnstile_configured) {
        Stop-Safely 'The production export does not have the required Tatnet, privacy, and CAPTCHA settings.'
    }

    $appResponse = Invoke-TimewebJson -Method 'GET' -Url ($script:ApiRoot + '/api/v1/apps/' + [Uri]::EscapeDataString($AppId)) -Token $token
    $app = Get-AppObject $appResponse
    if ([string]$app.id -ne $AppId -or [string]$app.name -ne 'Wise Sagittarius') {
        Stop-Safely 'Timeweb returned an app other than Wise Sagittarius (246089).'
    }
    $appEnvProperty = $app.PSObject.Properties['envs']
    if (-not $appEnvProperty -or -not $appEnvProperty.Value) { Stop-Safely 'Timeweb did not return the application environment map; refusing to publish without checking Tatnet settings.' }
    $remoteEnv = $appEnvProperty.Value
    $requiredEnvNames = @(
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
        'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
        'NEXT_PUBLIC_PRIVACY_PROTECTION_MODE',
        'NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE'
    )
    foreach ($name in $requiredEnvNames) {
        $property = $remoteEnv.PSObject.Properties[$name]
        if (-not $property -or [string]::IsNullOrWhiteSpace([string]$property.Value)) {
            Stop-Safely ('Timeweb application setting name ' + $name + ' is missing or empty. No environment values were changed.')
        }
    }
    $remotePrivacy = $remoteEnv.PSObject.Properties['NEXT_PUBLIC_PRIVACY_PROTECTION_MODE']
    if (-not $remotePrivacy -or [string]$remotePrivacy.Value -match '^(?i:disabled|false|0)$') {
        Stop-Safely 'Timeweb privacy protection setting is missing or disabled.'
    }
    Write-Output 'Required production setting names exist. Timeweb masks stored values in its API, so values are left unchanged and the built/public auth markers verify the Tatnet configuration.'
    $appBranch = Find-BranchValue $app
    if (-not $appBranch) { Stop-Safely 'Could not identify the configured deployment branch from the Timeweb app response.' }
    if ($appBranch -ne $ExpectedBranch) { Stop-Safely ('Timeweb app tracks ' + $appBranch + ', while the verified production branch is ' + $ExpectedBranch + '. No deploy was started.') }

    $deployResponse = Invoke-TimewebJson -Method 'GET' -Url ($script:ApiRoot + '/api/v1/apps/' + [Uri]::EscapeDataString($AppId) + '/deploys') -Token $token
    $deployments = if ($deployResponse.deploys) { @($deployResponse.deploys) } elseif ($deployResponse.deployments) { @($deployResponse.deployments) } else { @() }
    $intentName = 'timeweb-publish-intent-' + $AppId + '-' + $commit + '.json'
    $intentPathOutput = & git rev-parse --git-path $intentName
    $intentPathExit = $LASTEXITCODE
    if ($intentPathExit -ne 0 -or $null -eq $intentPathOutput) { Stop-Safely 'Could not prepare the private deployment-resume marker path.' }
    $deployIntentPath = Resolve-GitPath -GitPath ([string]$intentPathOutput) -BasePath $script:RepoRoot
    $deployIntentExists = Test-Path -LiteralPath $deployIntentPath
    if ($deployIntentExists) {
        try { $deployIntent = Get-Content -LiteralPath $deployIntentPath -Raw | ConvertFrom-Json }
        catch { Stop-Safely 'The private deployment-resume marker is unreadable; inspect Timeweb before retrying.' }
        if ([string]$deployIntent.app_id -ne $AppId -or [string]$deployIntent.commit_sha -ne $commit) {
            Stop-Safely 'The private deployment-resume marker belongs to a different release; no deployment was started.'
        }
    }
    $previousSuccessful = @($deployments | Where-Object {
        [string]$_.commit_sha -ne $commit -and [string]$_.status -match '^(success|successful|deployed|ready|completed)$'
    } | Sort-Object { [string]$_.created_at } -Descending | Select-Object -First 1)
    if ($previousSuccessful.Count -eq 0) { Stop-Safely 'Timeweb has no successful deployment to record as a rollback target.' }
    $rollbackCommit = [string]$previousSuccessful[0].commit_sha
    Save-RollbackRecord $app $deployments $commit $appBranch $productionRemoteSha
    Write-Output ('Last successful deployment recorded as rollback target: ' + $rollbackCommit)

    $branchPushOccurred = $false
    if ($productionRemoteSha -eq $ExpectedProductionCommit) {
        Write-Output ('Advancing Timeweb production branch ' + $ExpectedBranch + ' from verified current head ' + $ExpectedProductionCommit + '.')
        $previousPreference = $ErrorActionPreference
        try {
            $ErrorActionPreference = 'Continue'
            & git push --quiet origin ('HEAD:refs/heads/' + $ExpectedBranch) 2>&1 | Out-Null
            $pushExit = $LASTEXITCODE
        } finally { $ErrorActionPreference = $previousPreference }
        if ($pushExit -ne 0) { Stop-Safely 'Could not push the verified production merge to GitHub. No Timeweb deploy was requested.' }
        $previousPreference = $ErrorActionPreference
        try {
            $ErrorActionPreference = 'Continue'
            $pushedRemote = & git ls-remote origin ('refs/heads/' + $ExpectedBranch) 2>&1
            $pushedRemoteExit = $LASTEXITCODE
        } finally { $ErrorActionPreference = $previousPreference }
        if ($pushedRemoteExit -ne 0 -or -not $pushedRemote -or ([string]$pushedRemote).Split()[0] -ne $commit) {
            Stop-Safely 'Git push returned, but GitHub did not report the expected production commit. No Timeweb deploy was requested.'
        }
        $branchPushOccurred = $true
        Write-Output ('GitHub production branch now points to verified commit ' + $commit)
    } else {
        Write-Output ('GitHub production branch already points to verified commit ' + $commit)
    }

    $done = $false
    $deployId = $null
    $sameCommitDeployment = @($deployments | Where-Object { [string]$_.commit_sha -eq $commit -or [string]$_.commit -eq $commit } | Sort-Object { [string]$_.created_at } -Descending | Select-Object -First 1)
    $autoDeployProperty = $app.PSObject.Properties['auto_deploy']
    $autoDeployExplicitlyDisabled = $false
    if ($autoDeployProperty -and ($autoDeployProperty.Value -eq $false -or [string]$autoDeployProperty.Value -eq 'false')) { $autoDeployExplicitlyDisabled = $true }
    if ($sameCommitDeployment.Count -eq 0 -and -not $autoDeployExplicitlyDisabled) {
        Write-Output 'Checking for a Timeweb branch push auto-deploy before requesting a manual deploy.'
        $autoDeadline = (Get-Date).AddMinutes(2)
        while ((Get-Date) -lt $autoDeadline -and $sameCommitDeployment.Count -eq 0) {
            Start-Sleep -Seconds 10
            $autoPoll = Invoke-TimewebJson -Method 'GET' -Url ($script:ApiRoot + '/api/v1/apps/' + [Uri]::EscapeDataString($AppId) + '/deploys') -Token $token
            $autoItems = if ($autoPoll.deploys) { @($autoPoll.deploys) } elseif ($autoPoll.deployments) { @($autoPoll.deployments) } else { @() }
            $sameCommitDeployment = @($autoItems | Where-Object { [string]$_.commit_sha -eq $commit -or [string]$_.commit -eq $commit } | Sort-Object { [string]$_.created_at } -Descending | Select-Object -First 1)
        }
        if ($sameCommitDeployment.Count -gt 0) { $deployments = $autoItems }
    }
    if ($sameCommitDeployment.Count -gt 0) {
        $existingState = [string]$sameCommitDeployment[0].status
        $deployId = [string]$sameCommitDeployment[0].id
        if ($existingState -match '^(success|successful|deployed|ready|completed)$') {
            $done = $true
            Write-Output ('This production commit already has a successful Timeweb deployment: ' + $deployId + '. Skipping duplicate deploy request.')
        } elseif ($existingState -match '^(queued|pending|created|started|active|running|building|deploying|in_progress)$') {
            if (-not $deployId) { Stop-Safely 'An existing deployment for this commit is active but has no ID; inspect Timeweb before retrying.' }
            Write-Output ('Resuming wait for the existing production deployment: ' + $deployId)
        } elseif ($existingState -match '^(failed|error|cancelled|canceled|stopped)$') {
            Stop-Safely ('Timeweb already reports this production commit as ' + $existingState + '. Review its build log before retrying.')
        } else {
            Stop-Safely ('Timeweb reports an unrecognized status for this production commit (' + $existingState + '); inspect it before retrying.')
        }
    }
    if ($deployIntentExists -and $sameCommitDeployment.Count -eq 0) {
        Stop-Safely 'A prior deployment request may still be processing, but Timeweb has not listed it yet. No duplicate request was sent; inspect deployment history and rerun this command later.'
    }
    if (-not $done -and -not $deployId -and -not $autoDeployExplicitlyDisabled -and ($branchPushOccurred -or $productionRemoteSha -eq $commit)) {
        Stop-Safely 'The branch push may have triggered automatic deployment, but Timeweb has not listed this commit yet. No manual duplicate request was sent; rerun after its status appears.'
    }
    if (-not $done -and -not $deployId) {
        $activeOther = @($deployments | Where-Object {
            ([string]$_.status) -match '^(queued|pending|created|started|active|running|building|deploying|in_progress)$' -and
            [string]$_.commit_sha -ne $commit -and [string]$_.commit -ne $commit
        })
        if ($activeOther.Count -gt 0) { Stop-Safely 'A different Timeweb deployment is already in progress. Inspect it before starting another deploy.' }
        $requestBody = @{ commit_sha = $commit } | ConvertTo-Json -Compress
        $deployIntent = [ordered]@{ app_id = $AppId; commit_sha = $commit; request_started_at = (Get-Date).ToString('o'); state = 'request_may_be_in_flight' }
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $deployIntentPath) | Out-Null
        $deployIntent | ConvertTo-Json -Compress | Set-Content -LiteralPath $deployIntentPath -Encoding UTF8
        $deployIntentExists = $true
        try {
            $startResponse = Invoke-TimewebJson -Method 'POST' -Url ($script:ApiRoot + '/api/v1/apps/' + [Uri]::EscapeDataString($AppId) + '/deploy') -Token $token -Body $requestBody
        } catch {
            if ([string]$_.Exception.Message -match 'Timeweb API returned HTTP (400|401|403|404):') {
                Remove-Item -LiteralPath $deployIntentPath -Force -ErrorAction SilentlyContinue
                $deployIntentExists = $false
            }
            throw
        }
        $started = if ($startResponse.deploy) { $startResponse.deploy } else { $startResponse }
        $deployId = [string]$started.id
        if (-not $deployId) { Stop-Safely 'Timeweb accepted the deployment request but returned no deployment ID. Check deployment history before retrying.' }
        $deployIntent.state = 'deployment_id_received'
        $deployIntent.deployment_id = $deployId
        $deployIntent | ConvertTo-Json -Compress | Set-Content -LiteralPath $deployIntentPath -Encoding UTF8
        Write-Output ('Deployment started: ' + $deployId + ' for commit ' + $commit)
    }

    if (-not $done) {
        $deadline = (Get-Date).AddMinutes($TimeoutMinutes)
        while ((Get-Date) -lt $deadline) {
            Start-Sleep -Seconds 10
            $poll = Invoke-TimewebJson -Method 'GET' -Url ($script:ApiRoot + '/api/v1/apps/' + [Uri]::EscapeDataString($AppId) + '/deploys') -Token $token
            $items = if ($poll.deploys) { @($poll.deploys) } elseif ($poll.deployments) { @($poll.deployments) } else { @($poll) }
            $current = @($items | Where-Object { [string]$_.id -eq $deployId }) | Select-Object -First 1
            if (-not $current) { continue }
            $state = [string]$current.status
            foreach ($shaField in @('commit_sha', 'commit')) {
                $shaProperty = $current.PSObject.Properties[$shaField]
                if ($shaProperty -and $shaProperty.Value -and [string]$shaProperty.Value -ne $commit) {
                    Stop-Safely 'Timeweb reports a deployment commit different from the requested release commit.'
                }
            }
            Write-Output ('Timeweb deployment status: ' + $state)
            if ($state -match '^(success|successful|deployed|ready|completed)$') { $done = $true; break }
            if ($state -match '^(failed|error|cancelled|canceled|stopped)$') { Stop-Safely ('Timeweb deployment ended with status ' + $state + '.') }
        }
    }
    if (-not $done) { Stop-Safely 'Deployment did not finish before timeout. Check the deployment in Timeweb before retrying.' }

    $routes = @('/', '/questions/', '/login/', '/privacy/', '/cookies/', '/terms/', '/contact/', '/gsc-logo.jpg')
    $pages = @{}
    foreach ($route in $routes) {
        $response = Invoke-CurlResponse 'GET' ($siteRoot + $route)
        if ($response.Status -ne 200) { Stop-Safely ('Public check failed: ' + $route + ' returned HTTP ' + $response.Status + '.') }
        $pages[$route] = $response.Body
        Write-Output ('Public route OK: ' + $route + ' (HTTP 200)')
    }
    foreach ($route in @('/privacy/', '/cookies/', '/terms/', '/contact/')) {
        if ($pages[$route] -notmatch 'support@galstyansspeakingclub\.ru') { Stop-Safely ('Public page is missing the support address: ' + $route) }
    }
    foreach ($route in @('/privacy/', '/cookies/', '/terms/')) {
        if ($pages[$route] -match '(?i)review draft|not yet effective|черновик.*не вступил') { Stop-Safely ('Outdated draft notice remains on ' + $route) }
    }
    $publicMarkerResponse = Invoke-CurlResponse 'GET' ($siteRoot + '/auth-build-status.json')
    if ($publicMarkerResponse.Status -ne 200) { Stop-Safely 'Public auth build status marker did not return HTTP 200.' }
    $publicMarker = $publicMarkerResponse.Body | ConvertFrom-Json
    if ($publicMarker.mode -ne 'production' -or -not $publicMarker.privacy_protection_enabled -or -not $publicMarker.supabase_configured -or -not $publicMarker.turnstile_configured) {
        Stop-Safely 'Public auth build marker does not confirm production Tatnet, privacy protection and CAPTCHA settings.'
    }
    if ($pages['/privacy/'] -notmatch ([regex]::Escape($date))) { Stop-Safely 'The published privacy page effective date changed unexpectedly.' }
    $questionsPage = $pages['/questions/']
    if ($questionsPage -notmatch 'Travel' -or $questionsPage -notmatch 'favorites-filter') { Stop-Safely 'The public questions page is missing Travel or the favorites control.' }
    $loginPage = $pages['/login/']
    $scriptPaths = [regex]::Matches($loginPage, '<script[^>]+src="([^"]+\.js(?:\?[^"]*)?)"') | ForEach-Object { $_.Groups[1].Value }
    $tatnetFound = $false
    foreach ($scriptPath in $scriptPaths) {
        if ($scriptPath.StartsWith('//')) { $scriptUrl = 'https:' + $scriptPath }
        elseif ($scriptPath -match '^https://') { $scriptUrl = $scriptPath }
        else { $scriptUrl = $siteRoot + '/' + $scriptPath.TrimStart('/') }
        $bundle = Invoke-CurlResponse 'GET' $scriptUrl
        if ($bundle.Status -eq 200 -and $bundle.Body.Contains($backendUri.Host)) { $tatnetFound = $true; break }
    }
    if (-not $tatnetFound) { Stop-Safely 'Public login page loaded, but its JavaScript bundles did not confirm the intended Tatnet project.' }
    Write-Output ('Public login bundle confirms Tatnet project ' + $backendUri.Host)
    & node 'scripts/verify-question-translations.mjs'
    if ($LASTEXITCODE -ne 0) { Stop-Safely 'Live translated-question interaction check failed.' }
    & node 'scripts/verify-live-presentation.mjs'
    if ($LASTEXITCODE -ne 0) { Stop-Safely 'Live language/theme persistence check failed.' }
    if (Test-Path -LiteralPath $deployIntentPath) { Remove-Item -LiteralPath $deployIntentPath -Force }
    Write-Output 'Publication and public checks completed successfully.'
} catch {
    $message = [string]$_.Exception.Message
    $message = [regex]::Replace($message, '(?i)Bearer\s+[^\s,;]+', 'Bearer [redacted]')
    $message = [regex]::Replace($message, '(?i)(token|secret|password|authorization)\s*[:=]\s*[^\s,;]+', '$1=[redacted]')
    Write-Error ('Publication stopped safely: ' + $message)
    exit 1
}
