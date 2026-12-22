"""Collect dated story links from Catholic publishers for the last seven days."""
import html
import re
from concurrent.futures import ThreadPoolExecutor
from itertools import zip_longest
import json
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
from pathlib import Path

SOURCES = {
    "www.vaticannews.va": "Vatican News",
    "www.indiancatholicmatters.org": "Indian Catholic Matters",
    "catholicoutlook.org": "Catholic Outlook",
    "catholicreview.org": "Catholic Review",
    "www.irishcatholic.com": "The Irish Catholic",
    "www.scross.co.za": "The Southern Cross",
    "catholicweekly.com.au": "The Catholic Weekly",
    "cruxnow.com": "Crux",
    "catholicradionetwork.org": "Catholic Radio Network"
}


def parse(raw, now, host):
    if len(raw) > 3000000 or b'<!ENTITY' in raw.upper() or b'\x00' in raw:
        raise ValueError('Invalid feed')
    stories = []
    for item in ET.fromstring(raw).findall('.//item'):
        link = (item.findtext('link') or '').strip()
        title = ' '.join(html.unescape(re.sub('<[^>]*>', '', item.findtext('title') or '')).split())
        try:
            u = urlsplit(link)
            if (u.scheme != 'https' or u.netloc.removeprefix('www.') != host.removeprefix('www.')
                    or not u.path.strip('/') or not 8 <= len(title) <= 220 or len(link) > 1024
                    or (host == 'www.vaticannews.va' and not u.path.startswith('/en/'))):
                continue
            date = parsedate_to_datetime(item.findtext('pubDate') or '').astimezone(timezone.utc)
        except (ValueError, TypeError, OverflowError):
            continue
        if now - timedelta(days=7) < date <= now + timedelta(minutes=10):
            stories.append(dict(title=title, url=link, date=date.isoformat(), source=SOURCES[host]))
    return stories


def collect(host):
    path = '/en.rss.xml' if host == 'www.vaticannews.va' else '/feed/'
    try:
        req = Request('https://' + host + path, headers={'User-Agent': 'ShineMinistry/1.0 RSS reader',
                                                       'Accept': 'application/rss+xml, application/xml, text/xml'})
        with urlopen(req, timeout=18) as response:
            stories = parse(response.read(3000001), datetime.now(timezone.utc), host)
        print(host, len(stories), 'recent items')
        return stories
    except Exception as exc:
        print(host, 'feed unavailable', type(exc).__name__)
        return []


def combine(stories, now):
    groups = {name: [] for name in SOURCES.values()}
    seen = set()
    for story in sorted(stories, key=lambda x: x['date'], reverse=True):
        source = story.get('source', 'Vatican News')
        if source not in groups or not now - timedelta(days=7) < datetime.fromisoformat(story['date']) <= now + timedelta(minutes=10):
            continue
        title = re.sub(r'[\W_]+', '', story['title'].casefold())
        url = story['url'].split('#')[0].split('?')[0].rstrip('/')
        if not title or {url, title} & seen or len(groups[source]) >= 24:
            continue
        seen.update((url, title))
        groups[source].append(dict(story, source=source))
    return [s for row in zip_longest(*groups.values()) for s in row if s]


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=5) as pool:
        fresh = [s for batch in pool.map(collect, SOURCES) for s in batch]
    if not fresh:
        raise SystemExit('No feeds available. Keeping last published file.')
    previous = Path('previous-headlines.json')
    archive = json.loads(previous.read_text(encoding='utf-8')) if previous.exists() else []
    result = combine(fresh + archive, datetime.now(timezone.utc))
    if not result:
        raise SystemExit('No valid headlines')
    Path('headlines.json').write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
