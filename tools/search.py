"""Rebuild search files. Default to the live site. Use --staging only for private previews."""
import json,os,re,sys
from site_pages import EXCLUDED, redirect_target
from pathlib import Path
from xml.etree import ElementTree as ET

base=Path(__file__).resolve().parents[1]
legacy_origin='https://www.shine-ministry.com'
public='https://shine-ministry.com'
if sys.argv[1:] not in ([],['--public'],['--staging']):raise SystemExit('Expected --public or --staging')
live='--staging' not in sys.argv
origin=public
if (base/'CNAME').read_text().strip()!=origin[8:]:raise SystemExit('CNAME must match the selected site before preparing search files.')
edits={}
urls=set()
for p in base.glob('*.html'):
    s=p.read_text()
    if p.stem in EXCLUDED:
        if 'name="robots" content="noindex' not in s:
            raise ValueError(f'Expected noindex in {p.name}')
        continue
    head,body=s.split('</head>',1)
    head=head.replace(legacy_origin,origin)
    target=redirect_target(p,head)
    if target:
        if f'rel="canonical" href="{origin}{target}"' not in head:
            raise ValueError(f'Incorrect redirect canonical in {p.name}')
        edits[p]=head+'</head>'+body
        continue
    if '<script type="application/ld+json">' not in head:
        raise ValueError(f'Missing page schema in {p.name}')
    url=origin+'/'+('' if p.stem=='index' else p.stem)
    assert 'rel="canonical" href="'+url+'"' in head and 'property="og:url" content="'+url+'"' in head,p
    graph=json.loads(re.search('<script type="application/ld\\+json">(.*?)</script>',head)[1])['@graph']
    assert any(node.get('@type')=='WebPage' and node['url']==url for node in graph)
    def field(pattern):
        result=re.search(pattern,head)
        if not result:raise ValueError(f'Missing {pattern} in {p.name}')
        return result[1]
    title=field(r'<title>([^<]+)</title>')
    description=field(r'<meta name="description" content="([^"]+)">')
    image=field(r'<meta property="og:image" content="([^"]+)">')
    alt=field(r'<meta property="og:image:alt" content="([^"]+)">')
    head=re.sub(r'<meta name="twitter:[^"]+"[^>]*>|<meta property="og:(?:locale|image:width|image:height)"[^>]*>','',head)
    social={'card':'summary','title':title,'description':description,'image':image,'image:alt':alt}
    head+=''.join(f'<meta name="twitter:{k}" content="{v}">' for k,v in social.items())
    head+='<meta property="og:locale" content="en_IN">'
    if image.endswith('/bc15987a767e76ef3c9b921e10d8106a.jpg'):
        head+='<meta property="og:image:width" content="442"><meta property="og:image:height" content="473">'
    if live and p.name=='index.html':
        for var,meta in [('GOOGLE_SITE_VERIFICATION','google-site-verification'),('BING_SITE_VERIFICATION','msvalidate.01')]:
            token=os.environ.get(var,'').strip()
            if token:
                if not re.fullmatch(r'[A-Za-z0-9_-]{8,256}',token):
                    raise ValueError(f'Invalid public verification token in {var}')
                head=re.sub(f'<meta name="{re.escape(meta)}" content="[^"]*">','',head)
                head+=f'<meta name="{meta}" content="{token}">'
    rule='index,follow,max-image-preview:large' if live else 'noindex,follow'
    head,count=re.subn('<meta name="robots" content="[^"]+">','<meta name="robots" content="'+rule+'">',head)
    assert count==1
    edits[p]=head+'</head>'+body
    urls.add(url)
assert len(urls)>=56 and origin+'/readings' in urls
edits[base/'sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+p+'</loc></url>\n' for p in sorted(urls))+'</urlset>\n'
ET.fromstring(edits[base/'sitemap.xml'])
for name in ['robots.txt','llms.txt','humans.txt']:
    p=base/name
    edits[p]=p.read_text().replace(legacy_origin,origin)
for p,s in edits.items():
    if not p.exists() or p.read_text()!=s:p.write_text(s)
print(len(urls),'pages prepared for',origin)
