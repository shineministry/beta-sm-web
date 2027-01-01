"""Run with python tools/phase1_check.py from a checkout. No network needed."""
from html.parser import HTMLParser
from site_pages import EXCLUDED, redirect_target
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1]
origin = 'https://' + (root / 'CNAME').read_text().strip()
errors = []


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.panels = set()
        self.canonicals = []
        self.path = path
        source = path.read_text(encoding='utf-8')
        self.redirect = redirect_target(path, source.partition('</head>')[0])
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        ident = values.get('id')
        if ident:
            if ident in self.ids:
                errors.append(f'{self.path.name} duplicate id {ident}')
            self.ids.add(ident)
        if values.get('data-room'):
            self.panels.add(values['data-room'])
        if tag == 'a' and values.get('href'):
            self.links.append(values['href'])
        if tag == 'link' and values.get('rel') == 'canonical':
            self.canonicals.append(values.get('href'))


pages = {('/' if f.stem == 'index' else '/' + f.stem): Page(f)
         for f in root.glob('*.html')}
locations = [node.text for node in ElementTree.parse(root / 'sitemap.xml').iterfind('.//{*}loc')]
expected = [origin + path for path, page in pages.items()
            if page.path.stem not in EXCLUDED and not page.redirect]
if sorted(locations) != sorted(expected):
    errors.append('Sitemap does not match HTML pages')
for path, page in pages.items():
    if page.redirect and (page.redirect not in pages or pages[page.redirect].redirect
                          or page.redirect == '/404'):
        errors.append(f'{path} invalid redirect to {page.redirect}')
    if page.path.stem not in EXCLUDED and page.canonicals != [origin + (page.redirect or path)]:
        errors.append(f'{path} canonical mismatch')
    for href in page.links:
        link = urlsplit(urljoin(origin + path, href))
        if link.netloc != origin[8:] or link.scheme not in ('http', 'https'):
            continue
        target = unquote(link.path)
        fragment = unquote(link.fragment)
        if target in pages:
            other = pages[target]
            if fragment and fragment not in other.ids | other.panels:
                errors.append(f'{path} unknown fragment {href}')
        elif not Path(target).suffix or target.endswith('.html'):
            errors.append(f'{path} check page link {href}')
if errors:
    raise SystemExit('\n'.join(errors))
print(f'Checked {len(pages)} HTML files and {len(locations)} sitemap entries.')
