# Shine Catholic Media Ministry - renovation completion pass
#
# The 32 "renovated" pages reached their current state through three scripts that
# already live in this repo:
#     1. redesign.ps1        -> burgundy/cream/gold palette + Playfair font link
#     2. redesign_pass2.ps1  -> remaining colour substitutions
#     3. redesign_ios.ps1    -> SF Pro font stack, burgundy->#007AFF, cream->white,
#                               brown->black, grey->#8E8E93, marker + theme-color
# This script extracts those exact replacement tables from the scripts themselves
# (no hand transcription) and replays them on the pages that never received them,
# then injects the canonical marker block those pages are missing.
#
# Idempotent: pages that already carry the marker are only touched for the
# modern layer / viewport-fit meta.

$ErrorActionPreference = 'Stop'

$dir = $PSScriptRoot
if (-not $dir) { $dir = 'C:\Users\Shineil Mathias\Downloads\T\SCM Web New\beta-sm-web' }

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$utf8In = New-Object System.Text.UTF8Encoding($false, $true)

$MARKER = 'SHINE_MODERN_UI_V1'
$IOS_MARKER = 'IOS_BETA_BANNER_CSS_V1'
$UC_MARKER = 'SHINE_UC_MODAL_V1'
$THEME_STYLE = '<style jsname="ptDGoc"'

# the original site favicon - every page must use it (index.html referenced a
# logo.jpg that does not exist in the repo, so its icon was broken)
$FAVICON = 'd5870638c6efe12b2721dfed64f79392.jpg'
$FAVICON_TAG = '<link rel="icon" href="' + $FAVICON + '">'
$ICON_RX = [regex]'<link[^>]*rel="(?:shortcut icon|icon)"[^>]*>'

$legacyTokens = @(
    'rgba(6,65,124,1)', 'rgba(0,48,95,1)', 'rgba(31,56,80,1)', 'rgba(225,223,219,1)',
    'rgba(187,204,214,1)', 'rgba(19,56,92,1)', 'rgba(27,27,27,1)', 'rgba(33,33,33,1)',
    'rgba(0,64,125,1)', 'rgba(189,189,189,1)', 'rgba(192,189,184,1)', 'rgba(204,204,204,1)',
    'rgba(48,255,255,0.0599999987)', "'Open Sans'", "'Playfair Display', serif;"
)

# ---------------------------------------------------------------- helpers
function Get-ThemeRange([string]$t) {
    $i = $t.IndexOf($THEME_STYLE)
    if ($i -lt 0) { return $null }
    $s = $t.IndexOf('>', $i) + 1
    $e = $t.IndexOf('</style>', $s)
    if ($s -le 0 -or $e -lt 0) { return $null }
    return @{ Start = $s; End = $e }
}

function Count-Tokens([string]$t, [string[]]$tokens) {
    $n = 0
    foreach ($tok in $tokens) { $n += ([regex]::Matches($t, [regex]::Escape($tok))).Count }
    return $n
}

function Get-Hash([string]$s) {
    $md5 = [System.Security.Cryptography.MD5]::Create()
    try {
        $bytes = [Text.Encoding]::UTF8.GetBytes($s)
        return ([System.BitConverter]::ToString($md5.ComputeHash($bytes))) -replace '-', ''
    } finally { $md5.Dispose() }
}

# ------------------------------------------- 1. historical replacement tables
Write-Host 'Reading historical renovation scripts...' -ForegroundColor Cyan

$sfFont = "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif"
$googleFontsLink = '<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet">'
$themeMeta = '<meta name="theme-color" content="#007AFF">'

$replaceRx = [regex]'(?s)\$content\.Replace\(\s*(?<a>"[^"]*"|''(?:[^'']|'''')*'')\s*,\s*(?<b>"[^"]*"|''(?:[^'']|'''')*'')\s*\)'

function Convert-Quoted([string]$s) {
    if ($s.StartsWith('"')) {
        $v = $s.Substring(1, $s.Length - 2)
        return $v.Replace('$sfFont', $script:sfFont).
                  Replace('$googleFontsLink', $script:googleFontsLink).
                  Replace('$themeMeta', $script:themeMeta)
    }
    return ($s.Substring(1, $s.Length - 2) -replace "''", "'")
}

$pipeline = @()
$sourceOrder = @('redesign.ps1', 'redesign_pass2.ps1', 'redesign_ios.ps1')
foreach ($name in $sourceOrder) {
    $path = Join-Path $dir $name
    if (-not (Test-Path -LiteralPath $path)) { throw "missing source script: $name" }
    $src = [System.IO.File]::ReadAllText($path, $utf8In)
    $hits = $replaceRx.Matches($src)
    $rawCount = ([regex]::Matches($src, '\.Replace\(')).Count
    if ($hits.Count -ne $rawCount) { throw "$name : parsed $($hits.Count) of $rawCount replacements" }
    foreach ($m in $hits) {
        $find = Convert-Quoted $m.Groups['a'].Value
        $rep = Convert-Quoted $m.Groups['b'].Value
        # guarded inserts are handled explicitly below
        if ($find -eq '</head>') { continue }
        $pipeline += [pscustomobject]@{ Source = $name; Find = $find; Rep = $rep }
    }
    Write-Host ("  {0,-22} {1,3} replacements" -f $name, $hits.Count)
}
if ($pipeline.Count -lt 140) { throw "only $($pipeline.Count) replacements extracted" }
Write-Host "  total transformation pairs: $($pipeline.Count)" -ForegroundColor Green

# ------------------------------------------- 2. canonical marker block
$all = Get-ChildItem -Path $dir -Filter *.html | Sort-Object Name
$blockGroups = @{}
foreach ($f in $all) {
    $t = [System.IO.File]::ReadAllText($f.FullName, $utf8In)
    if (-not $t.Contains("/*$IOS_MARKER*/")) { continue }
    $i = $t.IndexOf("/*$IOS_MARKER*/")
    $e = $t.IndexOf('</style>', $i)
    if ($e -lt 0) { continue }
    $b = $t.Substring($i, $e - $i)
    $h = Get-Hash $b
    if (-not $blockGroups.ContainsKey($h)) { $blockGroups[$h] = @{ Count = 0; Block = $b } }
    $blockGroups[$h].Count++
}
if ($blockGroups.Count -eq 0) { throw 'no renovated page found to source the marker block from' }
$canonical = $blockGroups.GetEnumerator() | Sort-Object { $_.Value.Count } -Descending | Select-Object -First 1
$markerBlock = $canonical.Value.Block
Write-Host ("  marker block: {0} variants, canonical used by {1} pages ({2} bytes)" -f $blockGroups.Count, $canonical.Value.Count, $markerBlock.Length) -ForegroundColor Green

# ------------------------------------------- 3. og meta source values
$ogBase = 'https://beta.shine-ministry.com/'
$ogDesc = ''
foreach ($f in $all) {
    $t = [System.IO.File]::ReadAllText($f.FullName, $utf8In)
    if ($t.Contains('property="og:url"')) {
        $m = [regex]::Match($t, 'property="og:url"\s+content="([^"]*)"')
        if ($m.Success) { $ogBase = $m.Groups[1].Value.Substring(0, $m.Groups[1].Value.LastIndexOf('/') + 1) }
        $m = [regex]::Match($t, 'property="og:description"\s+content="([^"]*)"')
        if ($m.Success) { $ogDesc = $m.Groups[1].Value }
        break
    }
}

# ------------------------------------------- 4. modern layer
$modernCss = @'
/* SHINE_MODERN_UI_V1 */
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;scroll-behavior:smooth}
::selection{background:rgba(0,122,255,.22);color:inherit}
a:focus-visible,button:focus-visible,[tabindex]:focus-visible{outline:3px solid #007AFF;outline-offset:2px}
img,video{max-width:100%;height:auto}
.smui-bar{position:fixed;top:0;left:0;height:3px;width:0;z-index:2147483645;pointer-events:none;background:linear-gradient(90deg,#24629C 0%,#007AFF 55%,#5CB0FF 100%);box-shadow:0 0 10px rgba(0,122,255,.5);transition:width .15s linear;will-change:width;opacity:0;animation:smuiIn .6s ease .15s forwards}
@keyframes smuiIn{to{opacity:1}}
.smui-top{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:48px;height:48px;padding:0;border:0;border-radius:50%;cursor:pointer;z-index:2147483640;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(135deg,#24629C,#1a4a7a);box-shadow:0 10px 26px rgba(26,74,122,.38),inset 0 1px 0 rgba(255,255,255,.28);opacity:0;transform:translateY(16px) scale(.92);pointer-events:none;transition:opacity .3s ease,transform .3s cubic-bezier(.16,1,.3,1);-webkit-tap-highlight-color:transparent;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.smui-top.smui-show{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}
.smui-top:active{transform:scale(.9)}
.smui-top svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;display:block}
html.smui-reveal .smui-rv{opacity:0;transition:opacity .8s cubic-bezier(.16,1,.3,1)}
html.smui-reveal .smui-rv.smui-in{opacity:1}
.ios-nav{padding-left:calc(16px + env(safe-area-inset-left,0px))!important;padding-right:calc(16px + env(safe-area-inset-right,0px))!important}
.ios-nav-menu-btn{min-width:44px!important;min-height:44px!important}
.ios-sb-link{min-height:44px!important;box-sizing:border-box!important;display:flex!important;align-items:center!important}
.beta-banner{padding-left:env(safe-area-inset-left,0px)!important;padding-right:env(safe-area-inset-right,0px)!important}
.ios-footer{padding-left:max(20px,env(safe-area-inset-left,0px))!important;padding-right:max(20px,env(safe-area-inset-right,0px))!important;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))!important}
.footer-link{min-height:44px!important;box-sizing:border-box!important;padding-top:12px!important;padding-bottom:12px!important;display:flex!important;align-items:center!important}
.footer-social-link{width:44px!important;height:44px!important}
.footer-button{min-height:44px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}
@media (max-width:640px){
.footer-grid{grid-template-columns:1fr!important;gap:24px!important}
.footer-button{margin-right:6px!important}
.smui-top{width:46px;height:46px;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px))}
}
@media (prefers-reduced-motion:reduce){
html{scroll-behavior:auto}
.smui-bar{transition:none!important;animation:none!important;opacity:1}
.smui-top{transition:none!important}
html.smui-reveal .smui-rv{opacity:1!important;transition:none!important}
}
'@

$modernJs = @'
<script>
(function(){
var doc=document,root=doc.documentElement;
var bar=doc.getElementById('smuiBar'),top=doc.getElementById('smuiTop');
function sy(){return window.scrollY||(root&&root.scrollTop)||(doc.body&&doc.body.scrollTop)||0}
function upd(){
  var y=sy();
  var max=Math.max((root.scrollHeight||0)-(root.clientHeight||0),1);
  var p=Math.min(100,Math.max(0,(y/max)*100));
  if(bar){bar.style.width=p.toFixed(2)+'%'}
  if(top){if(y>420){top.className='smui-top smui-show'}else{top.className='smui-top'}}
}
if(top){top.addEventListener('click',function(){try{window.scrollTo({top:0,behavior:'smooth'})}catch(e){window.scrollTo(0,0)}})}
var tick=false;
function onScroll(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;upd()})}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll,{passive:true});
upd();
try{
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce&&'IntersectionObserver' in window&&!doc.querySelector('.animate-on-scroll')){
    var secs=[],list=doc.querySelectorAll('section[id]');
    for(var i=0;i<list.length;i++){secs.push(list[i])}
    if(secs.length>1&&secs.length<800){
      var vh=function(){return window.innerHeight||root.clientHeight||800};
      var show=function(el){if(el.className.indexOf('smui-in')<0){el.className+=' smui-in'}};
      var j,r;
      for(j=0;j<secs.length;j++){
        secs[j].className+=' smui-rv';
        r=secs[j].getBoundingClientRect();
        if(r.top<vh()*0.95&&r.bottom>-50){show(secs[j])}
      }
      root.className+=' smui-reveal';
      var io=new IntersectionObserver(function(en){
        for(var k=0;k<en.length;k++){if(en[k].isIntersecting){show(en[k].target);io.unobserve(en[k].target)}}
      },{rootMargin:'0px 0px -6% 0px',threshold:0.01});
      for(j=0;j<secs.length;j++){io.observe(secs[j])}
      var sweep=function(){
        var rest=doc.querySelectorAll('.smui-rv:not(.smui-in)');
        for(var k=0;k<rest.length;k++){var b=rest[k].getBoundingClientRect();if(b.top<vh()&&b.bottom>0){show(rest[k])}}
      };
      var pending=null;
      window.addEventListener('scroll',function(){if(pending)return;pending=setTimeout(function(){pending=null;sweep()},200)},{passive:true});
      setTimeout(sweep,2500);
      setTimeout(sweep,7000);
    }
  }
}catch(e){}
})();
</script>
'@

# ------------------------------------------- 4b. under-construction notice
$ucBlock = @'
<style>
/* SHINE_UC_MODAL_V1 */
html.uc-lock,html.uc-lock body{overflow:hidden!important}
.uc-ov{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;padding:calc(20px + env(safe-area-inset-top,0px)) calc(20px + env(safe-area-inset-right,0px)) calc(20px + env(safe-area-inset-bottom,0px)) calc(20px + env(safe-area-inset-left,0px));background:rgba(7,18,32,.78);-webkit-backdrop-filter:blur(10px) saturate(140%);backdrop-filter:blur(10px) saturate(140%);animation:ucFade .28s ease both}
.uc-ov[hidden]{display:none!important}
@keyframes ucFade{from{opacity:0}to{opacity:1}}
.uc-card{box-sizing:border-box;width:100%;max-width:400px;margin:0;background:#fff;border-radius:26px;padding:30px 26px 26px;text-align:center;box-shadow:0 30px 70px rgba(4,20,40,.45);animation:ucPop .42s cubic-bezier(.16,1,.3,1) both;-webkit-tap-highlight-color:transparent}
@keyframes ucPop{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
.uc-img{display:block;width:92px;height:92px;margin:0 auto;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 10px 24px rgba(36,98,156,.35);background:#eef4fb}
.uc-pill{display:inline-block;margin:16px 0 8px;padding:6px 13px;border-radius:999px;background:rgba(0,122,255,.1);color:#007AFF;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:11px;line-height:1;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.uc-title{margin:0 0 10px;color:#0b1b2b;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:22px;line-height:1.25;font-weight:700;letter-spacing:-.02em}
.uc-desc{margin:0 0 22px;color:#5b6572;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.6}
.uc-btn{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:48px;padding:0 22px;border:0;border-radius:14px;background:linear-gradient(135deg,#24629C,#007AFF);color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15.5px;font-weight:600;letter-spacing:.01em;cursor:pointer;box-shadow:0 12px 26px rgba(0,122,255,.35);transition:transform .15s ease;-webkit-tap-highlight-color:transparent}
.uc-btn:active{transform:scale(.97)}
.uc-btn:focus-visible{outline:3px solid #007AFF;outline-offset:3px}
.uc-note{margin:14px 0 0;color:#9aa3ad;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:12px;line-height:1.5}
@media (max-width:380px){
.uc-card{padding:24px 18px 20px}
.uc-title{font-size:20px}
.uc-desc{font-size:14px}
}
@media (prefers-reduced-motion:reduce){
.uc-ov,.uc-card{animation:none!important}
.uc-btn{transition:none!important}
}
</style>
<div class="uc-ov" id="ucOverlay" role="dialog" aria-modal="true" aria-labelledby="ucTitle" aria-describedby="ucDesc" hidden>
<div class="uc-card">
<img class="uc-img" src="d5870638c6efe12b2721dfed64f79392.jpg" alt="Shine Catholic Media Ministry logo" width="92" height="92">
<p class="uc-pill">Work in progress</p>
<h1 class="uc-title" id="ucTitle">This site is under construction</h1>
<p class="uc-desc" id="ucDesc">Some tools on this site may not work yet while we finish building it. We apologize for the inconvenience.</p>
<button class="uc-btn" id="ucBtn" type="button">Accept &amp; Continue</button>
<p class="uc-note">Thank you for your patience and support.</p>
</div>
</div>
<script>
(function(){
var KEY='shine_uc_ack_v1',doc=document,ov=doc.getElementById('ucOverlay'),btn=doc.getElementById('ucBtn');
if(!ov||!btn){return}
var acked=false;
try{acked=sessionStorage.getItem(KEY)==='1'}catch(e){acked=false}
if(acked){return}
function show(){
  ov.hidden=false;
  doc.documentElement.className+=' uc-lock';
  try{btn.focus({preventScroll:true})}catch(e){btn.focus()}
}
function accept(){
  try{sessionStorage.setItem(KEY,'1')}catch(e){}
  ov.hidden=true;
  doc.documentElement.className=doc.documentElement.className.replace(/(^|\s)uc-lock(\s|$)/g,' ').replace(/\s+/g,' ').replace(/^\s|\s$/g,'');
}
btn.addEventListener('click',accept);
show();
})();
</script>
'@

# ------------------------------------------- 5. run
$stats = [ordered]@{ Palette = 0; Marker = 0; Og = 0; Modern = 0; Skipped = 0; Favicon = 0; Notice = 0 }
$report = @()

foreach ($f in $all) {
    $text = [System.IO.File]::ReadAllText($f.FullName, $utf8In)
    $orig = $text
    $line = [ordered]@{
        File = $f.Name
        Legacy = (Count-Tokens $text $legacyTokens)
        Palette = '-'
        Marker = '-'
        Og = '-'
        Favicon = '-'
        Viewport = '-'
        Modern = '-'
        Notice = '-'
    }

    # ---- A. replay historical palette/font pipeline -------------------------
    if ($line.Legacy -gt 0 -and -not $text.Contains($IOS_MARKER)) {
        foreach ($p in $pipeline) {
            if ($p.Find.Length -gt 0 -and $text.Contains($p.Find)) {
                $text = $text.Replace($p.Find, $p.Rep)
            }
        }
        if (-not $text.Contains('Playfair+Display')) {
            $text = $text.Replace('</head>', "$googleFontsLink</head>")
        }
        if (-not [regex]::IsMatch($text, '<meta[^>]*name="theme-color"')) {
            $text = $text.Replace('</head>', "$themeMeta</head>")
        }
        $stats['Palette']++
        $line.Palette = 'replayed'
    }

    # ---- B. canonical marker block ----------------------------------------
    if (-not $text.Contains("/*$IOS_MARKER*/")) {
        $r = Get-ThemeRange $text
        if ($r) {
            $text = $text.Substring(0, $r.End) + "`n" + $markerBlock + $text.Substring($r.End)
            $stats['Marker']++
            $line.Marker = 'added'
        } else { $line.Marker = 'NO-THEME-BLOCK' }
    } else { $line.Marker = 'ok' }

    # ---- C. og meta --------------------------------------------------------
    if (-not $text.Contains('property="og:title"')) {
        $tm = [regex]::Match($text, '<title>([^<]*)</title>')
        if ($tm.Success) {
            $title = $tm.Groups[1].Value -replace '"', ''
            $og = '<meta property="og:title" content="' + $title + '">' +
                  '<meta property="og:type" content="website">' +
                  '<meta property="og:url" content="' + $ogBase + ($f.Name -replace ' ', '%20') + '">' +
                  '<meta property="og:description" content="' + $ogDesc + '">'
            $text = $text.Replace('</head>', "$og</head>")
            $stats['Og']++
            $line.Og = 'added'
        } else { $line.Og = 'NO-TITLE' }
    } else { $line.Og = 'ok' }

    # ---- D. viewport-fit ---------------------------------------------------
    $vm = [regex]::Match($text, '<meta name="viewport" content="[^"]*"')
    if ($vm.Success) {
        $tag = $vm.Value
        if (-not [regex]::IsMatch($tag, 'viewport-fit')) {
            $newTag = [regex]::Replace($tag, 'content="([^"]*)"', 'content="$1, viewport-fit=cover"')
            $text = $text.Replace($tag, $newTag)
            $line.Viewport = 'added'
        } else { $line.Viewport = 'ok' }
    } else { $line.Viewport = 'MISSING' }

    # ---- E. modern layer ---------------------------------------------------
    if ($text.Contains($MARKER)) {
        $line.Modern = 'present'
        $stats['Skipped'] = $stats['Skipped'] + 1
    } else {
        $btn = ''
        if (-not $text.Contains('id="scrollTop"')) {
            $btn = @'
<button class="smui-top" id="smuiTop" type="button" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
'@
        }
        $block = "<style>`n$modernCss</style>`n<div class=`"smui-bar`" id=`"smuiBar`" aria-hidden=`"true`"></div>`n$btn$modernJs"
        $idx = $text.LastIndexOf('</body>')
        if ($idx -ge 0) {
            $text = $text.Insert($idx, $block)
            $line.Modern = 'added'
            $stats['Modern']++
        } else { $line.Modern = 'NO-BODY' }
    }

    # ---- F. favicon (the original site icon, on every page) ----------------
    $icons = $ICON_RX.Matches($text)
    if ($icons.Count -eq 1 -and $icons[0].Value -eq $FAVICON_TAG) {
        $line.Favicon = 'ok'
    } else {
        for ($k = $icons.Count - 1; $k -ge 0; $k--) {
            $text = $text.Remove($icons[$k].Index, $icons[$k].Length)
        }
        if ($text.Contains('</head>')) {
            $text = $text.Replace('</head>', "$FAVICON_TAG</head>")
            $stats['Favicon']++
            $line.Favicon = 'fixed'
        } else { $line.Favicon = 'NO-HEAD' }
    }

    # ---- G. under-construction notice (once per browser session) -----------
    if ($text.Contains($UC_MARKER)) {
        $line.Notice = 'present'
    } else {
        $idx = $text.LastIndexOf('</body>')
        if ($idx -ge 0) {
            $text = $text.Insert($idx, $ucBlock)
            $stats['Notice']++
            $line.Notice = 'added'
        } else { $line.Notice = 'NO-BODY' }
    }

    $line.Legacy = Count-Tokens $text $legacyTokens

    if ($text -ne $orig) {
        [System.IO.File]::WriteAllText($f.FullName, $text, $utf8NoBom)
    }
    $report += [pscustomobject]$line
}

Write-Host ''
Write-Host "Palette pipeline : $($stats.Palette) pages replayed" -ForegroundColor Green
Write-Host "Marker block     : $($stats.Marker) added" -ForegroundColor Green
Write-Host "OG meta          : $($stats.Og) added" -ForegroundColor Green
Write-Host "Favicon          : $($stats.Favicon) corrected" -ForegroundColor Green
Write-Host "Under-construction notice : $($stats.Notice) added" -ForegroundColor Green
Write-Host "Modern layer     : $($stats.Modern) injected, $($stats.Skipped) already present" -ForegroundColor Green
Write-Host ''
$report | Format-Table -AutoSize | Out-String -Width 220

$bad = @($report | Where-Object { $_.Legacy -gt 0 })
if ($bad.Count -gt 0) {
    Write-Host 'PAGES WITH LEFTOVER LEGACY TOKENS:' -ForegroundColor Red
    $bad | Format-Table -AutoSize | Out-String -Width 220
} else {
    Write-Host 'Legacy palette remaining: 0 on every page.' -ForegroundColor Green
}
