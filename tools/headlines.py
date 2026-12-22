"""Build a small, dated list of Vatican News links. Never render remote markup."""
import json
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
from pathlib import Path

def parse(raw, now):
    if len(raw)>3000000 or b'<!ENTITY' in raw.upper():
        raise ValueError('Unexpected feed size or entity')
    stories={}
    for item in ET.fromstring(raw).findall('.//item'):
        link=(item.findtext('link') or '').strip()
        title=' '.join((item.findtext('title') or '').split())
        u=urlsplit(link)
        if u.scheme!='https' or u.netloc!='www.vaticannews.va' or not u.path.startswith('/en/') or not 8<=len(title)<=220:
            continue
        try:
            date=parsedate_to_datetime(item.findtext('pubDate') or '').astimezone(timezone.utc)
        except (ValueError,TypeError,OverflowError):
            continue
        if now-timedelta(days=3)<=date<=now+timedelta(minutes=10):
            stories[link]=dict(title=title,url=link,date=date.isoformat())
    if not stories:
        raise ValueError('No fresh headlines. Retaining last good file.')
    return sorted(stories.values(),key=lambda x:x['date'],reverse=True)[:6]

if __name__=='__main__':
    req=Request('https://www.vaticannews.va/en.rss.xml',headers={'User-Agent':'ShineMinistry/1.0 RSS reader','Accept':'application/rss+xml, application/xml, text/xml'})
    with urlopen(req,timeout=25) as response:
        stories=parse(response.read(3000001),datetime.now(timezone.utc))
    Path('headlines.json').write_text(json.dumps(stories,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
