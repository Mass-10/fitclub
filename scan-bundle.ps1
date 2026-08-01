$content = Get-Content -Raw 'Final Projet\scan-bundle.js'
$patterns = @('onrender', 'fitclub-86rp', 'fitclub-azure', 'VITE_API', 'localhost:4100', '/api')
foreach ($p in $patterns) {
    $m = [regex]::Matches($content, [regex]::Escape($p))
    Write-Host ("$p : $($m.Count) occurrence(s)")
}
foreach ($p in @('onrender', 'fitclub-86rp', 'localhost:4100')) {
    $idx = $content.IndexOf($p)
    if ($idx -ge 0) {
        $start = [Math]::Max(0, $idx - 150)
        $len = [Math]::Min(350, $content.Length - $start)
        Write-Host "--- context for '$p' ---"
        Write-Host $content.Substring($start, $len)
    } else {
        Write-Host "--- '$p' NOT FOUND in bundle ---"
    }
}

