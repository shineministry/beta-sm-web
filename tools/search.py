"""Rebuild search files. Only switch to public indexing after the domain cutover."""
import json,re,sys
from pathlib import Path
from xml.etree import ElementTree as ET

base=Path(__file__).resolve().parents[1]
legacy_origin='https://www.shine-ministry.com'
public='https://shine-ministry.com'
if sys.argv[1:] not in ([],['--public']):raise SystemExit('Expected no options or --public')
live='--public' in sys.argv
origin=public
if (base/'CNAME').read_text().strip()!=origin[8:]:raise SystemExit('CNAME must match the selected site before preparing search files.')
edits={}
urls=set()
for p in base.glob('*.html'):
    s=p.read_text()
    if p.name=='404.html':
        assert 'noindex' in s
        continue
    if '<script type="application/ld+json">' not in s:continue
    head,body=s.split('</head>',1)
    head=head.replace(legacy_origin,origin)
    url=origin+'/'+('' if p.stem=='index' else p.stem)
    assert 'rel="canonical" href="'+url+'"' in head and 'property="og:url" content="'+url+'"' in head,p
    graph=json.loads(re.search('<script type="application/ld\\+json">(.*?)</script>',head)[1])['@graph']
    assert any(node.get('@type')=='WebPage' and node['url']==url for node in graph)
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
