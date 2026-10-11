# seo-all.ps1 — SEO pass for Shine Catholic Media Ministry (Google, Bing, etc.)
# Idempotent. Marker: SHINE_SEO_V1
# Run: powershell -NoProfile -ExecutionPolicy Bypass -File .\seo-all.ps1
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
if ([string]::IsNullOrEmpty($dir)) { $dir = (Get-Location).Path }
if (-not (Test-Path "$dir\index.html")) { throw "index.html not found in $dir" }

$enc   = New-Object System.Text.UTF8Encoding($false)
$B     = 'https://beta.www.shine-ministry.com'   # from CNAME (live); beta.shine-ministry.com does not resolve
$ORG   = 'Shine Catholic Media Ministry'
$OGIMG = "$B/og-image.jpg"
$ICON  = 'd5870638c6efe12b2721dfed64f79392.jpg'
$MARK  = 'SHINE_SEO_V1'
$DUP   = @{ 'A Long Version_1.html' = 'A Long Version.html'; 'B Short Version_1.html' = 'B Short Version.html' }
$SKIP  = @('404.html')

$DESC = @{
'index.html' = "'Shine Ministry - India' spreads the light of faith through Catholic spirituality, guiding individuals in prayer, intercession, and devotion to Jesus."
'1 Bronze Serpent Prayer.html' = 'Catholic prayer 1. Bronze Serpent Prayer - a prayer of binding and healing against evil and infirmity, from Shine Catholic Media Ministry.'
'10 Holy Intercessory Rosary.html' = 'Catholic prayer 10. Holy Intercessory Rosary - prayers of intercession for the living and the departed, from Shine Catholic Media Ministry.'
'4 Prayer Before  After Meal.html' = 'Catholic prayers before and after meals - say Grace before and after eating with your family, from Shine Catholic Media Ministry, India.'
'5 Prayer Before  After ClassStudy.html' = 'Catholic prayers before and after class or study - ask God to bless your learning, from Shine Catholic Media Ministry, India.'
'6 Prayer In Time Of Sickness.html' = 'Catholic prayer in time of sickness - words of faith and healing to pray for the sick, from Shine Catholic Media Ministry, India.'
'7 Prayer To The Guardian Angel.html' = 'Prayer to your Guardian Angel for protection and heavenly help in daily life, from Shine Catholic Media Ministry, Shine Ministry India.'
'8 Binding  Casting Out Prayer.html' = 'Catholic prayers of binding and casting out - spiritual warfare prayers against evil, from Shine Catholic Media Ministry, India.'
'9 Divine Mercy Chaplet 2nd.html' = "Second version of the Divine Mercy Chaplet - pray for God's mercy on the whole world, from Shine Catholic Media Ministry, India."
'A Long Version.html' = 'Morning Prayer A (Long Version) - a complete Catholic morning prayer to begin your day with God, from Shine Catholic Media Ministry, India.'
'A Long Version_1.html' = 'Morning Prayer A (Long Version) - a complete Catholic morning prayer to begin your day with God, from Shine Catholic Media Ministry, India.'
'Analytics.html' = 'Ministry analytics - website statistics and visitor insights for Shine Catholic Media Ministry, Shine Ministry India.'
'Appointment.html' = 'Book an appointment with Shine Ministry - request a prayer appointment or spiritual guidance session with our ministry team.'
'B Short Version.html' = 'Morning Prayer B (Short Version) - a short Catholic prayer for daily use, from Shine Catholic Media Ministry, Shine Ministry India.'
'B Short Version_1.html' = 'Morning Prayer B (Short Version) - a short Catholic prayer for daily use, from Shine Catholic Media Ministry, Shine Ministry India.'
'Bible Verses.html' = 'Bible verses for healing, family, finances, enemies and the Holy Spirit - explore Scripture with Shine Catholic Media Ministry.'
'Calendar.html' = 'Shine Ministry calendar - feast days, prayer meetings, retreats and liturgical dates for the Catholic community in India.'
'Confessions.html' = 'Catholic prayers of repentance and reconciliation - act of contrition and confession prayers from Shine Catholic Media Ministry.'
'Contact Us.html' = 'Contact Shine Catholic Media Ministry - phone, email, address and social links for prayer requests and enquiries, India.'
'Directors Desk.html' = 'Message from the Director of Shine Ministry - a spiritual note to visitors of Shine Catholic Media Ministry, India.'
'E-Books.html' = 'Catholic e-books and spiritual reading - free devotional books and resources from Shine Catholic Media Ministry, India.'
'Eucharistic Prayer I.html' = 'Catholic Eucharistic Prayer I - the Roman Canon used at Mass, full text from Shine Catholic Media Ministry, India.'
'Eucharistic Prayer II.html' = 'Catholic Eucharistic Prayer II - the Roman Canon used at Mass, full text from Shine Catholic Media Ministry, India.'
'Eucharistic Prayer III.html' = 'Catholic Eucharistic Prayer III - a Eucharistic prayer for Mass, full text from Shine Catholic Media Ministry, India.'
'Eucharistic Prayer IV.html' = 'Catholic Eucharistic Prayer IV - a Eucharistic prayer for Mass, full text from Shine Catholic Media Ministry, India.'
'Feedback.html' = 'Share your feedback about Shine Catholic Media Ministry - tell us about your experience with our ministry website.'
'History.html' = 'The history of Shine Ministry - milestones and the story of Shine Catholic Media Ministry from Lonavla-Khandala, India.'
'Holy Rosary.html' = 'Pray the Holy Rosary - Joyful, Luminous, Sorrowful and Glorious Mysteries with prayers, from Shine Catholic Media Ministry.'
'Kids Section.html' = 'Kids Section - prayers, Bible stories and Catholic resources for children, from Shine Catholic Media Ministry, India.'
'Lent.html' = 'Lenten prayers, reflections and devotions for the season of penance leading to Easter, from Shine Catholic Media Ministry.'
'Light A Candle.html' = 'Light a candle online and offer your prayer intention with a virtual candle at Shine Catholic Media Ministry, India.'
'Linktree.html' = 'Shine Ministry link tree - every spiritual website, channel and prayer resource in one place, from Shine Catholic Media Ministry.'
'Novenas.html' = 'Catholic novenas - nine-day prayers for Divine Mercy, Infant Jesus, St. Michael and more, from Shine Catholic Media Ministry.'
'Our Lady Of Fatima Shrine Karjat.html' = 'Our Lady of Fatima Shrine, Karjat - pilgrimages, feast day celebrations and Mass timings at the Marian shrine near Mumbai, India.'
'Overview.html' = 'Overview of Shine Catholic Media Ministry - our mission and the spiritual resources available across this website.'
'Pope Leo XIV.html' = 'Prayers, messages and teachings related to Pope Leo XIV, the Holy Father, from Shine Catholic Media Ministry, India.'
'Prayer Requests.html' = 'Submit a prayer request - share your intentions with the Shine Ministry prayer team and receive prayers from our community.'
'Prayer Wall.html' = 'Prayer Wall - read and post prayer intentions and pray together with the Shine Catholic Media Ministry community.'
'Privacy Policy.html' = 'Privacy Policy for Shine Catholic Media Ministry - how we collect, use and protect your personal information on this website.'
'QAS.html' = 'Frequently asked questions about Shine Catholic Media Ministry, its prayers and how to use the spiritual resources on this site.'
'Recent Posts.html' = 'Recent posts and updates from Shine Catholic Media Ministry - the latest articles, prayers and news from Shine Ministry India.'
'Shine Ministry.html' = 'About Shine Ministry (India) - our mission, vision and spiritual work for the glory of God, from Shine Catholic Media Ministry.'
'ShineMusic.html' = 'ShineMusic - Catholic worship songs, hymns and spiritual music from Shine Catholic Media Ministry, Shine Ministry India.'
'ShineVoiceTV.html' = 'ShineVoiceTV - watch Catholic teachings, prayer videos and devotional content on YouTube from Shine Catholic Media Ministry.'
'Simple Prayers.html' = 'Simple Prayers - everyday Catholic prayers for morning, evening, meals and special needs, from Shine Catholic Media Ministry.'
'Sitemap.html' = 'Sitemap of Shine Catholic Media Ministry - a complete list of every prayer, devotional and resource page on this website.'
'St Joseph Church Khandala.html' = 'St. Joseph Church, Khandala - Mass timings, feast days and parish information for the Catholic church in Khandala, Maharashtra.'
'Subscribe.html' = 'Subscribe to Shine Catholic Media Ministry - receive prayer updates, devotions and ministry news by email and social media.'
'Terms  Conditions.html' = 'Terms and Conditions for using the Shine Catholic Media Ministry website - the rules governing your use of our resources.'
'Testimonials.html' = 'Testimonials - stories of faith, healing and answered prayer from people touched by Shine Catholic Media Ministry, India.'
'Videos.html' = 'Catholic videos - spiritual teachings, prayer guides and devotional videos from Shine Catholic Media Ministry, India.'
'Wallpapers.html' = 'Free Catholic and spiritual wallpapers - download devotional images for your phone and desktop from Shine Catholic Media Ministry.'
'Way Of The Cross.html' = 'The Way of the Cross - the 14 Stations of the Cross with prayers and reflections for Fridays of Lent, from Shine Catholic Media Ministry.'
'Website Status.html' = 'Website status - live availability and service updates for Shine Catholic Media Ministry and its online resources.'
}

function HtmlA([string]$s) {
    if ($null -eq $s) { return '' }
    $s = $s -replace '&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9A-Fa-f]+;|nbsp;)', '&amp;'
    return ($s -replace '"', '&quot;')
}
function JsonS([string]$s) {
    if ($null -eq $s) { return '' }
    $s = $s -replace '\\', '\\'
    $s = $s -replace '"', '\"'
    return ($s -replace "`r|`n", ' ')
}
function Plain([string]$s) {
    $s = [regex]::Replace($s, '<[^>]+>', ' ')
    $s = [System.Net.WebUtility]::HtmlDecode($s)
    return (($s -replace '\s+', ' ').Trim())
}
function UrlOf([string]$file) {
    if ($file -ieq 'index.html') { return "$B/" }
    return "$B/" + [uri]::EscapeDataString($file)
}
function PageNameOf([string]$curTitle, [string]$file) {
    $p = "$curTitle"
    $p = $p -replace '\s*\|\s*Shine Ministry\s*$', ''
    $p = $p -replace '^\s*Shine Catholic Media Ministry\s*-\s*', ''
    $p = $p.Trim()
    if ($p -eq '') { $p = [System.IO.Path]::GetFileNameWithoutExtension($file) }
    return $p
}

# ---------------------------------------------------------------- og:image
if (-not (Test-Path "$dir\og-image.jpg")) {
    try {
        Add-Type -AssemblyName System.Drawing
        $srcP = "$dir\d0a59d636887d32b572680d00e2ae12f.jpg"
        if (Test-Path $srcP) {
            $src = [System.Drawing.Image]::FromFile($srcP)
            $bmp = New-Object System.Drawing.Bitmap 1200, 630
            $g = [System.Drawing.Graphics]::FromImage($bmp)
            $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $g.Clear([System.Drawing.Color]::FromArgb(255, 0, 0, 0))
            $nh = 630
            $nw = [int][Math]::Round($nh * ($src.Width / $src.Height))
            $g.DrawImage($src, [int]((1200 - $nw) / 2), 0, $nw, $nh)
            $g.Dispose()
            $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
            $ep = New-Object System.Drawing.Imaging.EncoderParameters 1
            $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]90)
            $bmp.Save("$dir\og-image.jpg", $codec, $ep)
            $bmp.Dispose(); $src.Dispose()
        }
    } catch { Write-Warning "og-image.jpg not created: $($_.Exception.Message)" }
}

# ---------------------------------------------------------------- 404 page
if (-not (Test-Path "$dir\404.html")) {
    $ucBlock = ''
    try {
        $srcT = [System.IO.File]::ReadAllText("$dir\History.html", $enc)
        $mi = $srcT.IndexOf('/* SHINE_UC_MODAL_V1 */')
        $s = if ($mi -ge 0) { $srcT.LastIndexOf('<style>', $mi) } else { -1 }
        $e = $srcT.LastIndexOf('</script>')
        if ($mi -ge 0 -and $s -ge 0 -and $e -gt $mi) { $ucBlock = $srcT.Substring($s, $e + 9 - $s) }
    } catch { }
    $h404 = @"
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#24629C">
<title>Page Not Found | Shine Ministry</title>
<meta name="description" content="The page you are looking for could not be found. Return to Shine Catholic Media Ministry for Catholic prayers, novenas and spiritual resources.">
<link rel="icon" href="$ICON">
<style>
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;padding:calc(24px + env(safe-area-inset-top,0px)) calc(24px + env(safe-area-inset-right,0px)) calc(24px + env(safe-area-inset-bottom,0px)) calc(24px + env(safe-area-inset-left,0px));background:#f4f7fb;background:radial-gradient(1200px 600px at 50% -10%,#e7f0fa 0%,#f4f7fb 60%);font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif;color:#0b1b2b;text-align:center;-webkit-font-smoothing:antialiased}
.card{width:100%;max-width:460px;background:#fff;border:1px solid rgba(34,53,71,.08);border-radius:22px;box-shadow:0 12px 40px rgba(11,27,43,.10);padding:36px 28px 32px}
.logo{width:96px;height:96px;object-fit:contain;border-radius:24px;margin:0 auto 18px;display:block}
.code{font-size:64px;line-height:1;font-weight:800;letter-spacing:-.04em;margin:0 0 6px;color:#24629C}
h1{font-size:20px;line-height:1.3;margin:0 0 10px;font-weight:700;letter-spacing:-.01em}
p{font-size:15px;line-height:1.55;margin:0 0 22px;color:#4a5b6d}
.btn{display:inline-block;text-decoration:none;background:#24629C;color:#fff;font-size:15px;font-weight:600;padding:13px 26px;border-radius:14px;box-shadow:0 6px 18px rgba(36,98,156,.28);transition:transform .15s ease,box-shadow .15s ease}
.btn:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(36,98,156,.34)}
.foot{margin-top:22px;font-size:12.5px;color:#8494a5}
@media (max-width:380px){.card{padding:28px 20px 26px}.code{font-size:52px}}
@media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important}}
</style>
</head>
<body>
<main class="card">
<img class="logo" src="$ICON" alt="Shine Ministry logo" width="96" height="96">
<p class="code">404</p>
<h1>Page not found</h1>
<p>The page you are looking for may have moved or no longer exists. Please use the menu, or head back to the homepage.</p>
<a class="btn" href="/index.html">Back to homepage</a>
<p class="foot">Shine Catholic Media Ministry &middot; Shine Ministry (India)</p>
</main>
$ucBlock
</body>
</html>
"@
    [System.IO.File]::WriteAllText("$dir\404.html", $h404, $enc)
    Write-Host "  created 404.html"
}

# ---------------------------------------------------------------- robots.txt
$robots = "# Shine Catholic Media Ministry - $B`nUser-agent: *`nAllow: /`n`nSitemap: $B/sitemap.xml`n"
[System.IO.File]::WriteAllText("$dir\robots.txt", $robots, $enc)

# ---------------------------------------------------------------- sitemap.xml
$exclude = @('404.html') + @($DUP.Keys)
$pages = Get-ChildItem $dir -Filter *.html |
    Where-Object { $exclude -notcontains $_.Name } |
    Sort-Object @{e = { if ($_.Name -ieq 'index.html') { '0' } else { '1' + $_.Name.ToLower() } } }
$items = foreach ($p in $pages) {
    "  <url>`n    <loc>$(UrlOf $p.Name)</loc>`n    <lastmod>$($p.LastWriteTime.ToString('yyyy-MM-dd'))</lastmod>`n  </url>"
}
$sitemap = "<?xml version=`"1.0`" encoding=`"UTF-8`"?>`n<urlset xmlns=`"http://www.sitemaps.org/schemas/sitemap/0.9`">`n" + ($items -join "`n") + "`n</urlset>`n"
[System.IO.File]::WriteAllText("$dir\sitemap.xml", $sitemap, $enc)

# ---------------------------------------------------------------- per page
$stats = [ordered]@{ Title = 0; Robots = 0; Description = 0; Canonical = 0; Social = 0; Jsonld = 0; H1fix = 0; ModalH2 = 0; ImgAlt = 0; IframeTitle = 0; Changed = 0 }
$files = Get-ChildItem $dir -Filter *.html | Where-Object { $SKIP -notcontains $_.Name } | Sort-Object Name

foreach ($f in $files) {
    $name = $f.Name
    $t = [System.IO.File]::ReadAllText($f.FullName, $enc)
    $before = $t

    # --- title + page name -------------------------------------------------
    $mt = [regex]::Match($t, '(?s)<title>(.*?)</title>')
    if (-not $mt.Success) { throw "no <title> in $name" }
    $curTitle = $mt.Groups[1].Value
    if ($name -ieq 'index.html') {
        $pageName = $ORG
        $newTitle = "$ORG | Catholic Prayers &amp; Devotionals"
    } else {
        $pageName = PageNameOf $curTitle $name
        $newTitle = "$pageName | Shine Ministry"
    }
    if ($mt.Value -ne "<title>$newTitle</title>") {
        $t = $t.Replace($mt.Value, "<title>$newTitle</title>")
        $stats.Title++
    }

    # --- description / canonical ------------------------------------------
    $desc = $DESC[$name]
    if ([string]::IsNullOrWhiteSpace($desc)) {
        $desc = "$(Plain $pageName) - Catholic prayers, devotionals and spiritual resources from $ORG, Shine Ministry India."
    }
    $descAttr = HtmlA $desc
    $canonFile = if ($DUP.ContainsKey($name)) { $DUP[$name] } else { $name }
    $canonUrl = UrlOf $canonFile

    # --- strip previous SEO tags (idempotency) -----------------------------
    $t = [regex]::Replace($t, '(?i)<meta\s+name="robots"[^>]*>\s*', '')
    $t = [regex]::Replace($t, '(?i)<meta\s+name="description"[^>]*>\s*', '')
    $t = [regex]::Replace($t, '(?i)<link\s+rel="canonical"[^>]*>\s*', '')
    $t = [regex]::Replace($t, '(?i)<link\s+rel="apple-touch-icon"[^>]*>\s*', '')
    $t = [regex]::Replace($t, '(?i)<meta\s+property="og:[^"]*"[^>]*>\s*', '')
    $t = [regex]::Replace($t, '(?i)<meta\s+name="twitter:[^"]*"[^>]*>\s*', '')
    $t = [regex]::Replace($t, '(?s)<!--' + $MARK + '-->\s*<script type="application/ld\+json">.*?</script>\s*', '')
    $t = [regex]::Replace($t, '(?s)<script type="application/ld\+json"><!--' + $MARK + '-->.*?</script>\s*', '')

    # dead domain (meta tags only) -> live CNAME domain
    $t = $t.Replace('https://beta.shine-ministry.com/', "$B/")

    # --- head block right after </title> -----------------------------------
    $url = UrlOf $name
    $block = (@(
        '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">',
        "<meta name=`"description`" content=`"$descAttr`">",
        "<link rel=`"canonical`" href=`"$canonUrl`">",
        "<link rel=`"apple-touch-icon`" href=`"$ICON`">",
        "<meta property=`"og:title`" content=`"$(HtmlA $newTitle)`">",
        '<meta property="og:type" content="website">',
        "<meta property=`"og:url`" content=`"$url`">",
        "<meta property=`"og:description`" content=`"$descAttr`">",
        "<meta property=`"og:image`" content=`"$OGIMG`">",
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        "<meta property=`"og:image:alt`" content=`"$(HtmlA $ORG) logo`">",
        "<meta property=`"og:site_name`" content=`"$ORG`">",
        '<meta property="og:locale" content="en_US">',
        '<meta name="twitter:card" content="summary_large_image">',
        "<meta name=`"twitter:title`" content=`"$(HtmlA $newTitle)`">",
        "<meta name=`"twitter:description`" content=`"$descAttr`">",
        "<meta name=`"twitter:image`" content=`"$OGIMG`">",
        "<meta name=`"twitter:image:alt`" content=`"$(HtmlA $ORG) logo`">"
    )) -join "`n"
    $t = $t.Replace('</title>', "</title>`n$block")
    $stats.Robots++; $stats.Description++; $stats.Canonical++; $stats.Social++

    # --- JSON-LD -----------------------------------------------------------
    $pageNamePlain = Plain $pageName
    if ($name -ieq 'index.html') {
        $orgJson = ('{"@context":"https://schema.org","@type":"Organization","@id":"' + $B + '/#organization",' +
            '"name":"' + (JsonS $ORG) + '","alternateName":"Shine Ministry","url":"' + $B + '/",' +
            '"logo":"' + $B + '/' + $ICON + '","image":"' + $OGIMG + '",' +
            '"description":"' + (JsonS $desc) + '",' +
            '"address":{"@type":"PostalAddress","streetAddress":"House No. 51, Shivaji Peth, Lonavla-Khandala",' +
            '"addressLocality":"Pune","addressRegion":"Maharashtra","postalCode":"410 301","addressCountry":"IN"},' +
            '"contactPoint":{"@type":"ContactPoint","contactType":"Prayer requests and enquiries",' +
            '"email":"shineministryrp@gmail.com","telephone":"+91-9370750143","availableLanguage":["en","hi"]},' +
            '"sameAs":["https://www.youtube.com/@shinevoicetv23","https://www.instagram.com/shinevoicetv23",' +
            '"https://www.facebook.com/profile.php?id=61561107041919"],' +
            '"founder":{"@type":"Person","name":"Shineil Keith Mathias"}}')
        $siteJson = ('{"@context":"https://schema.org","@type":"WebSite","@id":"' + $B + '/#website",' +
            '"url":"' + $B + '/","name":"' + (JsonS $ORG) + '","alternateName":"Shine Ministry India",' +
            '"inLanguage":"en","description":"' + (JsonS $desc) + '",' +
            '"publisher":{"@id":"' + $B + '/#organization"}}')
        $json = '[' + $siteJson + ',' + $orgJson + ']'
    } else {
        $pageJson = ('{"@context":"https://schema.org","@type":"WebPage","@id":"' + (JsonS $url) + '#webpage",' +
            '"url":"' + (JsonS $url) + '","name":"' + (JsonS $pageNamePlain) + '",' +
            '"description":"' + (JsonS $desc) + '","inLanguage":"en",' +
            '"isPartOf":{"@id":"' + $B + '/#website"}}')
        $bcJson = ('{"@context":"https://schema.org","@type":"BreadcrumbList","@id":"' + (JsonS $url) + '#breadcrumb",' +
            '"itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"' + $B + '/"},' +
            '{"@type":"ListItem","position":2,"name":"' + (JsonS $pageNamePlain) + '","item":"' + (JsonS $url) + '"}]}')
        $json = '[' + $pageJson + ',' + $bcJson + ']'
    }
    $ld = "<!--$MARK--><script type=`"application/ld+json`">`n$json`n</script>"
    $t = $t.Replace('</head>', "$ld`n</head>")
    $stats.Jsonld++

    # --- modal heading h1 -> h2 (stop competing with the page heading) -----
    if ($t.Contains('<h1 class="uc-title"')) {
        $t = [regex]::Replace($t, '(?s)<h1(\s+class="uc-title"[^>]*)>(.*?)</h1>', '<h2$1>$2</h2>')
        $stats.ModalH2++
    }

    # --- screen-reader h1 where the page has none ---------------------------
    if (([regex]::Matches($t, '<h1[\s>]')).Count -eq 0) {
        $sr = '<h1 class="seo-h1" style="position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;left:-9999px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important">' + $pageName + '</h1>'
        $mb = [regex]::Match($t, '<body[^>]*>')
        if ($mb.Success) { $t = $t.Insert($mb.Index + $mb.Length, $sr); $stats.H1fix++ }
    }

    # --- images: alt from aria-label, else nearest heading ------------------
    $heads = @()
    foreach ($hm in [regex]::Matches($t, '(?s)<h([1-3])[^>]*>(.*?)</h\1>')) {
        $txt = Plain $hm.Groups[2].Value
        if ($txt.Length -gt 120) { $txt = $txt.Substring(0, 120).Trim() }
        $heads += ,@($hm.Index, $txt)
    }
    $nImg = ([regex]::Matches($t, '<img\b(?![^>]*\salt=)[^>]*>')).Count
    if ($nImg -gt 0) {
        $t = [regex]::Replace($t, '<img\b(?![^>]*\salt=)[^>]*>',
            {
                param($m)
                $tag = $m.Value
                $am = [regex]::Match($tag, '(?<![\w-])aria-label="([^"]*)"')
                $alt = ''
                if ($am.Success) {
                    $alt = $am.Groups[1].Value
                } else {
                    for ($i = $heads.Count - 1; $i -ge 0; $i--) { if ($heads[$i][0] -lt $m.Index) { $alt = $heads[$i][1]; break } }
                }
                $sp = $tag.IndexOf(' ')
                if ($sp -lt 1) { return ($tag.Substring(0, $tag.Length - 1) + ' alt="' + (HtmlA $alt) + '">') }
                return ($tag.Substring(0, $sp) + ' alt="' + (HtmlA $alt) + '"' + $tag.Substring($sp))
            })
        $stats.ImgAlt += $nImg
    }

    # --- iframes: accessible title (+ lazy loading) -------------------------
    $nIf = ([regex]::Matches($t, '<iframe\b(?![^>]*\btitle=)[^>]*>')).Count
    if ($nIf -gt 0) {
        $t = [regex]::Replace($t, '<iframe\b(?![^>]*\btitle=)([^>]*)>',
            {
                param($m)
                $attrs = $m.Groups[1].Value
                $ttl = ''
                $am = [regex]::Match($attrs, '(?<![\w-])aria-label="([^"]*)"')
                if ($am.Success) { $ttl = [regex]::Replace($am.Groups[1].Value, '(?i)^iframe,\s*', '') }
                if ($ttl -eq '') {
                    $sm = [regex]::Match($attrs, '(?<![\w-])src="([^"]*)"')
                    $src = if ($sm.Success) { $sm.Groups[1].Value } else { '' }
                    if ($src -match 'youtube\.com|youtu\.be') { $ttl = 'YouTube video' }
                    elseif ($src -match 'forms\.gle|docs\.google\.com/forms') { $ttl = 'Google Form' }
                    elseif ($src -match 'drive\.google\.com') { $ttl = 'Google Drive document' }
                    elseif ($src -match 'google\.com/calendar') { $ttl = 'Google Calendar' }
                    elseif ($src -match 'lookerstudio\.google\.com') { $ttl = 'Interactive report' }
                    elseif ($src -ne '') { $ttl = 'Embedded content' }
                }
                if ($ttl -eq '') { return $m.Value }
                $add = ''
                if ($attrs -match '(?<![\w-])src=' -and $attrs -notmatch '(?<![\w-])loading=') { $add = ' loading="lazy"' }
                return '<iframe title="' + (HtmlA $ttl) + '"' + $attrs + $add + '>'
            })
        $stats.IframeTitle += $nIf
    }

    # --- empty iframes whose content is injected from data-code -------------
    # (title taken from the embedded document so screen readers and crawlers
    #  can tell what the embed is)
    $dcAll = @()
    foreach ($dm in [regex]::Matches($t, '(?s)data-code="([^"]*)"')) { $dcAll += ,@($dm.Index, $dm.Groups[1].Value) }
    $nEmpty = ([regex]::Matches($t, '(?s)<iframe class="pxjVId"[^>]*></iframe>')).Count
    if ($nEmpty -gt 0 -and $dcAll.Count -gt 0) {
        $t = [regex]::Replace($t, '(?s)<iframe class="pxjVId"[^>]*></iframe>',
            {
                param($m)
                $ttl = ''
                for ($i = $dcAll.Count - 1; $i -ge 0; $i--) {
                    if ($dcAll[$i][0] -lt $m.Index) {
                        $code = [System.Net.WebUtility]::HtmlDecode($dcAll[$i][1])
                        $tm = [regex]::Match($code, '(?is)<title[^>]*>(.*?)</title>')
                        if ($tm.Success) { $ttl = Plain $tm.Groups[1].Value }
                        break
                    }
                }
                if ($ttl -eq '') { $ttl = 'Embedded content' }
                if ($ttl.Length -gt 120) { $ttl = $ttl.Substring(0, 120).Trim() }
                return '<iframe class="pxjVId" title="' + (HtmlA $ttl) + '"></iframe>'
            })
        $stats.IframeTitle += $nEmpty
    }

    if ($t -ne $before) {
        $stats.Changed++
        [System.IO.File]::WriteAllText($f.FullName, $t, $enc)
    }
}

Write-Host ''
Write-Host "SEO pass - $($files.Count) pages"
Write-Host ("  titles rewritten          : {0}" -f $stats.Title)
Write-Host ("  robots meta (index,follow): {0}" -f $stats.Robots)
Write-Host ("  meta descriptions         : {0}" -f $stats.Description)
Write-Host ("  canonical links           : {0}" -f $stats.Canonical)
Write-Host ("  og/twitter tags rebuilt   : {0}" -f $stats.Social)
Write-Host ("  JSON-LD blocks            : {0}" -f $stats.Jsonld)
Write-Host ("  modal h1 -> h2            : {0}" -f $stats.ModalH2)
Write-Host ("  screen-reader h1 added    : {0}" -f $stats.H1fix)
Write-Host ("  image alt added           : {0}" -f $stats.ImgAlt)
Write-Host ("  iframe titles added       : {0}" -f $stats.IframeTitle)
Write-Host ("  files written             : {0} / {1}" -f $stats.Changed, $files.Count)
Write-Host ("  robots.txt | sitemap.xml ({0} urls) | 404.html | og-image.jpg" -f $pages.Count)
