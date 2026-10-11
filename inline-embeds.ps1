# inline-embeds.ps1 - move JS-injected iframe content into the real page DOM
# so search engines can index it. Idempotent. Marker: SHINE_INLINE_V1
# Run: powershell -NoProfile -ExecutionPolicy Bypass -File .\inline-embeds.ps1
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
if ([string]::IsNullOrEmpty($dir)) { $dir = (Get-Location).Path }

$enc = New-Object System.Text.UTF8Encoding($false)
$MARK = 'SHINE_INLINE_V1'
$KEEP_SRC = 'elfsight\.com|gstatic\.com|hcaptcha\.com|firebase|dialogflow'

function Find-CloseBrace([string]$s, [int]$openIdx) {
    $depth = 0
    for ($k = $openIdx; $k -lt $s.Length; $k++) {
        if ($s[$k] -eq '{') { $depth++ }
        elseif ($s[$k] -eq '}') { $depth--; if ($depth -eq 0) { return $k } }
    }
    return $s.Length - 1
}

# split a selector list on top-level commas only
function Split-Selectors([string]$selList) {
    $parts = New-Object System.Collections.Generic.List[string]
    $cur = ''; $depth = 0; $inq = [char]0
    foreach ($c in $selList.ToCharArray()) {
        if ($inq -ne [char]0) { $cur += $c; if ($c -eq $inq) { $inq = [char]0 }; continue }
        if ($c -eq '"' -or $c -eq "'") { $inq = $c; $cur += $c; continue }
        if ($c -eq '(' -or $c -eq '[') { $depth++ }
        elseif ($c -eq ')' -or $c -eq ']') { $depth-- }
        if ($c -eq ',' -and $depth -le 0) { $parts.Add($cur); $cur = ''; continue }
        $cur += $c
    }
    $parts.Add($cur)
    return $parts
}

# h1/h2/h3 -> h2/h3/h4 so inlined copy never outranks the page heading
function Demote-Sel([string]$s) {
    return $s -replace '(?<![\w-])h1(?![\w-])', 'h2' -replace '(?<![\w-])h2(?![\w-])', 'h3' -replace '(?<![\w-])h3(?![\w-])', 'h4'
}
function Demote-Tag([string]$html) {
    foreach ($lvl in @('1', '2', '3')) {
        $next = [int]$lvl + 1
        $html = [regex]::Replace($html, '(?i)<h' + $lvl + '(?=[\s>])', '<h' + $next)
        $html = [regex]::Replace($html, '(?i)</h' + $lvl + '>', '</h' + $next + '>')
    }
    return $html
}

# prefix every selector with .shine-embed so nothing leaks into the page
function Prefix-Selectors([string]$selList, [string]$prefix) {
    $out = @()
    foreach ($p in (Split-Selectors $selList)) {
        $s = ($p -replace '\s+', ' ').Trim()
        if ($s -eq '') { continue }
        $s = Demote-Sel $s
        if ($s -match '^(html|body|:root)(?![\w-])') {
            $rest = $s -replace '^(html|body|:root)\s*', ''
            if ($rest -eq '') { $out += $prefix } else { $out += "$prefix $rest" }
        } else {
            $out += "$prefix $s"
        }
    }
    return ($out -join ',')
}

function Scope-Css([string]$css, [string]$prefix) {
    $sb = New-Object System.Text.StringBuilder
    $i = 0
    while ($i -lt $css.Length) {
        while ($i -lt $css.Length -and [char]::IsWhiteSpace($css[$i])) { $i++ }
        if ($i -ge $css.Length) { break }
        if ($css.Substring($i).StartsWith('/*')) {
            $e = $css.IndexOf('*/', $i)
            if ($e -lt 0) { [void]$sb.Append($css.Substring($i)); break }
            [void]$sb.Append($css.Substring($i, $e + 2 - $i)); $i = $e + 2; continue
        }
        if ($css[$i] -eq '@') {
            $j = $i
            while ($j -lt $css.Length -and $css[$j] -ne '{' -and $css[$j] -ne ';') { $j++ }
            $prelude = $css.Substring($i, $j - $i).Trim()
            if ($j -ge $css.Length -or $css[$j] -eq ';') {
                $k = [Math]::Min($j + 1, $css.Length)
                [void]$sb.Append($css.Substring($i, $k - $i)); $i = $k; continue
            }
            $close = Find-CloseBrace $css $j
            $inner = $css.Substring($j + 1, $close - $j - 1)
            $name = ($prelude -split '\s+')[0].ToLower()
            if ($name -match '^@(keyframes|-webkit-keyframes|-moz-keyframes|font-face|page|counter-style)') {
                [void]$sb.Append($css.Substring($i, $close + 1 - $i))
            } elseif ($name -match '^@(media|supports|document)') {
                [void]$sb.Append($prelude).Append('{').Append((Scope-Css $inner $prefix)).Append('}')
            } else {
                [void]$sb.Append($css.Substring($i, $close + 1 - $i))
            }
            $i = $close + 1; continue
        }
        $j = $i
        while ($j -lt $css.Length -and $css[$j] -ne '{') { $j++ }
        if ($j -ge $css.Length) { [void]$sb.Append($css.Substring($i)); break }
        $sel = $css.Substring($i, $j - $i).Trim()
        $close = Find-CloseBrace $css $j
        $body = $css.Substring($j + 1, $close - $j - 1)
        [void]$sb.Append((Prefix-Selectors $sel $prefix)).Append('{').Append($body).Append('}')
        $i = $close + 1
    }
    return $sb.ToString()
}

function Strip-Scripts([string]$html) {
    $html = [regex]::Replace($html, '(?is)<script\b[^>]*>.*?</script>\s*', '')
    $html = [regex]::Replace($html, '(?is)<script\b[^>]*/>\s*', '')
    return $html
}

$stats = [ordered]@{ Inlined = 0; Hoisted = 0; Kept = 0; Changed = 0 }
$wrapRx = [regex]'(?s)<div[^>]*data-code="[^"]*"[^>]*><iframe class="pxjVId"[^>]*></iframe></div>'

foreach ($f in (Get-ChildItem $dir -Filter *.html | Sort-Object Name)) {
    if ($f.Name -eq '404.html') { continue }
    $t = [System.IO.File]::ReadAllText($f.FullName, $enc)
    if (-not $t.Contains('data-code=')) { continue }
    $before = $t

    $wrapHits = @($wrapRx.Matches($t))
    if ($wrapHits.Count -eq 0) { continue }
    $pageInlined = $false

    for ($n = $wrapHits.Count - 1; $n -ge 0; $n--) {
        $m = $wrapHits[$n]
        $text = $m.Value
        $dm = [regex]::Match($text, '(?s)\sdata-code="([^"]*)"')
        if (-not $dm.Success) { continue }
        $code = [System.Net.WebUtility]::HtmlDecode($dm.Groups[1].Value)

        $openEnd = $text.IndexOf('>')
        $openTag = [regex]::Replace($text.Substring(0, $openEnd + 1), '\sdata-code="[^"]*"', '')

        $hasIframe = $code -match '(?i)<iframe\b'
        $hasStyle  = $code -match '(?is)<style\b'
        $hasScript = $code -match '(?is)<script\b'
        $textOnly  = ([regex]::Replace(([regex]::Replace($code, '(?is)<(script|style)\b[^>]*>.*?</\1>', ' ')), '<[^>]+>', ' ')).Trim()
        $badSrc    = $code -match $KEEP_SRC

        if ($hasIframe -and -not $hasStyle -and -not $hasScript -and $textOnly.Length -lt 80) {
            # wrapper around one real embed (Looker/YouTube/Forms): lift it out
            $inner = [regex]::Match($code, '(?is)<iframe\b[^>]*(?:/>|>.*?</iframe>)')
            if (-not $inner.Success) { $stats.Kept++; continue }
            $ifr = $inner.Value
            if ($ifr -notmatch '(?<![\w-])title=') { $ifr = '<iframe title="Embedded content"' + $ifr.Substring(7) }
            if ($ifr -notmatch '(?<![\w-])loading=') { $ifr = '<iframe loading="lazy"' + $ifr.Substring(7) }
            $new = $openTag + $ifr + '</div>'
            $t = $t.Remove($m.Index, $m.Length).Insert($m.Index, $new)
            $stats.Hoisted++
        }
        elseif (-not $badSrc) {
            # plain content document: bring it into the page, styles scoped
            $styles = @()
            foreach ($sm in [regex]::Matches($code, '(?is)<style[^>]*>(.*?)</style>')) {
                $scoped = Scope-Css $sm.Groups[1].Value '.shine-embed'
                if ($scoped.Trim() -ne '') { $styles += $scoped }
            }
            $bodyM = [regex]::Match($code, '(?is)<body[^>]*>(.*)</body>')
            $content = if ($bodyM.Success) { $bodyM.Groups[1].Value } else { $code }
            $content = Strip-Scripts $content
            $content = [regex]::Replace($content, '(?is)<style\b[^>]*>.*?</style>\s*', '')
            $content = [regex]::Replace($content, '(?is)<(link|meta|title|base)\b[^>]*>\s*', '')
            $content = [regex]::Replace($content, '(?is)<!DOCTYPE[^>]*>', '')
            $content = [regex]::Replace($content, '(?is)</?(html|head|body)[^>]*>', '')
            $content = Demote-Tag $content
            $content = $content.Trim()
            if ($content -eq '') { $stats.Kept++; continue }
            $cssOut = ''
            if ($styles.Count -gt 0) { $cssOut = '<style>' + ($styles -join "`n") + '</style>' }
            $new = $openTag + '<div class="shine-embed"><!--' + $MARK + '-->' + $cssOut + $content + '</div></div>'
            $t = $t.Remove($m.Index, $m.Length).Insert($m.Index, $new)
            $stats.Inlined++
        }
        else {
            # third-party widget (Elfsight / Dialogflow / hCaptcha): stays framed
            $stats.Kept++
        }
    }

    # base styles for anything the embedded document did not style
    if ($stats.Inlined -gt 0 -and $t -ne $before -and -not $t.Contains('.shine-embed{')) {
        $base = '<style>.shine-embed{box-sizing:border-box;width:100%;overflow-wrap:break-word}.shine-embed img{max-width:100%;height:auto}</style>'
        $m2 = [regex]::Match($t, '<!--' + $MARK + '-->')
        if ($m2.Success) { $t = $t.Insert($m2.Index, $base) }
    }

    if ($t -ne $before) {
        $stats.Changed++
        [System.IO.File]::WriteAllText($f.FullName, $t, $enc)
    }
}

Write-Host ''
Write-Host 'Embed inlining'
Write-Host ("  content inlined into page : {0}" -f $stats.Inlined)
Write-Host ("  single-iframe wrappers lifted: {0}" -f $stats.Hoisted)
Write-Host ("  third-party widgets kept framed: {0}" -f $stats.Kept)
Write-Host ("  files written              : {0}" -f $stats.Changed)
