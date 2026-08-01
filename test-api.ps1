$ErrorActionPreference = 'Stop'

Write-Host "=== Test 1: Health endpoint (cold start?) ==="
$t0 = Get-Date
try {
    $r = Invoke-WebRequest -Uri 'https://fitclub-86rp.onrender.com/api/health' -UseBasicParsing -TimeoutSec 90
    $t1 = Get-Date
    Write-Host ("STATUS: " + $r.StatusCode + " | TIME: " + [Math]::Round(($t1 - $t0).TotalSeconds, 1) + "s")
    Write-Host ("BODY: " + $r.Content)
} catch {
    Write-Host ("ERROR: " + $_.Exception.Message)
}

Write-Host ""
Write-Host "=== Test 2: Login endpoint ==="
$body = @{ email = 'admin@fitclub.com'; password = 'wrongpass' } | ConvertTo-Json
$t0 = Get-Date
try {
    $r = Invoke-WebRequest -Uri 'https://fitclub-86rp.onrender.com/api/auth/login' -Method Post -ContentType 'application/json' -Body $body -UseBasicParsing -TimeoutSec 90
    $t1 = Get-Date
    Write-Host ("STATUS: " + $r.StatusCode + " | TIME: " + [Math]::Round(($t1 - $t0).TotalSeconds, 1) + "s")
    Write-Host ("BODY: " + $r.Content)
} catch {
    $t1 = Get-Date
    Write-Host ("ERROR: " + $_.Exception.Message)
    if ($_.Exception.Response) {
        $sr = New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())
        Write-Host ("BODY: " + $sr.ReadToEnd())
    }
}

Write-Host ""
Write-Host "=== Test 3: CORS headers from Vercel origin ==="
$t0 = Get-Date
try {
    $r = Invoke-WebRequest -Uri 'https://fitclub-86rp.onrender.com/api/health' -Headers @{ Origin = 'https://fitclub-azure.vercel.app' } -UseBasicParsing -TimeoutSec 90
    $t1 = Get-Date
    Write-Host ("STATUS: " + $r.StatusCode + " | TIME: " + [Math]::Round(($t1 - $t0).TotalSeconds, 1) + "s")
    Write-Host ("ALLOW-ORIGIN: " + $r.Headers['Access-Control-Allow-Origin'])
    Write-Host ("ALLOW-CREDENTIALS: " + $r.Headers['Access-Control-Allow-Credentials'])
} catch {
    Write-Host ("ERROR: " + $_.Exception.Message)
}

