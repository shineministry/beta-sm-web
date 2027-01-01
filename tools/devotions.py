"""Collect English intention headings and dated Vatican News listings."""
import calendar
import json
import re
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

INDEX = 'https://www.popesprayer.va/pray/'
MONTHS = list(calendar.month_name)[1:]


def clean(s):
    return ' '.join(s.replace('\xad', '').replace('\u200b', '').split())


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.entries = []
        self.tag = None
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag in ('title', 'h2', 'a') and not self.tag:
            self.tag, self.body, self.href = tag, '', dict(attrs).get('href', '')
        elif tag == 'br' and self.tag:
            self.body += ' '

    def handle_data(self, data):
        if self.tag:
            self.body += data

    def handle_endtag(self, tag):
        if self.tag == tag:
            self.entries.append((tag, clean(self.body), self.href))
            self.tag = None


def download(url, timeout=15):
    request = Request(url, headers={'User-Agent': 'ShineMinistry/1.0 (+https://www.shine-ministry.com/)'})
    with urlopen(request, timeout=timeout) as result:
        target = urlsplit(result.url)
        if target.scheme != 'https' or target.netloc != urlsplit(url).netloc:
            raise ValueError('Unexpected redirect')
        data = result.read(8000001)
        if len(data) > 8000000:
            raise ValueError('Oversized response')
        return data


def temporary(exc):
    if isinstance(exc, HTTPError):
        return exc.code in (408, 429, 500, 502, 503, 504)
    return isinstance(exc, (URLError, TimeoutError, ConnectionError))


def annual_download(url):
    # Retry only temporary network errors, keeping the hourly job bounded.
    for attempt, timeout in enumerate((20, 35, 50)):
        try:
            return download(url, timeout)
        except (URLError, TimeoutError, ConnectionError) as exc:
            if not temporary(exc) or attempt == 2:
                raise
            print(f'::warning::Temporary prayer network error ({exc}), retrying')
            time.sleep(3 * (attempt + 1))


def english_pdfs(html):
    for tag, label, href in Page(html).entries:
        link = urljoin(INDEX, href)
        u = urlsplit(link)
        if (tag == 'a' and u.scheme == 'https' and u.netloc == 'www.popesprayer.va'
                and u.path.lower().endswith('.pdf') and u.path.startswith('/wp-content/')
                and re.search(r'\b(english|eng|en)\b', label, re.I)):
            yield link


def parse_year(text):
    text = text.replace('\r', '\n').replace('\f', '\n')
    year = re.search(r'\bYEAR\s*[:\-]?\s*(20\d\d)\b', text, re.I)
    if not year or not re.search(r'PRAYER\s+INTENTIONS', text, re.I):
        raise ValueError('Missing annual heading')
    matches = list(re.finditer(r'^[ \t]*(' + '|'.join(MONTHS) + r')[ \t]*$', text, re.I | re.M))
    if [m[1].title() for m in matches] != MONTHS:
        raise ValueError('Expected January through December in order')
    themes = []
    for i, m in enumerate(matches):
        section = clean(text[m.end():matches[i+1].start() if i < 11 else None])
        parts = re.split(r'\b(?:Let us pray|We pray|Let us join in prayer)\b', section, 1, flags=re.I)
        if len(parts) != 2 or not 5 <= len(parts[0].strip()) <= 240 or len(parts[1]) < 20:
            raise ValueError('Check ' + m[1] + ' layout')
        themes.append(parts[0].strip())
    return year[1], themes


def read_pdf(url):
    data = annual_download(url)
    if not data.startswith(b'%PDF-'):
        raise ValueError('Expected a PDF')
    result = subprocess.run(['pdftotext', '-layout', '-', '-'], input=data,
                            capture_output=True, check=True, timeout=20)
    return parse_year(result.stdout.decode('utf-8'))


def listings(html, md):
    page = Page(html)
    month, day = map(int, md.split('-'))
    title = next((s for tag, s, _ in page.entries if tag == 'title'), '')
    if not re.search(r'\b0?' + str(day) + r'\s+' + MONTHS[month-1] + r'\b', title, re.I):
        raise ValueError('Wrong calendar date')
    return list(dict.fromkeys(s for tag, s, _ in page.entries if tag == 'h2'
               and 5 <= len(s) <= 220 and re.match(
               r'^(?:Sts?\.?\s|Saints?\s|Bl\.?\s|Blessed\s|Holy\s|Most Holy\s|Our Lady\s|All Saints\b)', s, re.I)))


def refresh(path, now):
    data = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {'years': {}, 'saints': {}}
    errors = []
    try:
        urls = set(english_pdfs(annual_download(INDEX).decode('utf-8')))
        if not urls:
            raise ValueError('No English editions found')
        data['indexChecked'] = now.date().isoformat()
        for link in sorted(urls):
            if re.search(r'(?<!\d)202[0-7](?!\d)', urlsplit(link).path.split('/')[-1]) and not re.search(
                    r'202[89]|20[3-9]\d', urlsplit(link).path.split('/')[-1]):
                continue
            try:
                year, themes = read_pdf(link)
                if 2028 <= int(year) <= now.year + 3:
                    data['years'][year] = {'url': link, 'themes': themes}
            except Exception as exc:
                errors.append(f'{link} {exc}')
    except Exception as exc:
        # Only tolerate brief outages after a recent successful check. Do
        # not downgrade changed HTML, invalid PDFs or missing current data.
        checked = data.get('indexChecked')
        recent = checked and 0 <= (now.date() - datetime.fromisoformat(checked).date()).days < 2
        if recent and temporary(exc):
            print(f'::warning::Annual index temporarily unavailable ({exc}). Last verified {checked}. Retrying next hour.')
        else:
            errors.append(f'Annual index {exc}')
    if now.year >= 2028 and str(now.year) not in data['years']:
        errors.append(f'Missing current prayer intentions for {now.year}')

    # Cycle through all leap-year dates, including 29 February. Retry missed batches in 12 hours.
    dates = [(datetime(2024, 1, 1) + timedelta(days=i)).strftime('%m-%d') for i in range(366)]
    selected = {(now + timedelta(days=i)).strftime('%m-%d') for i in (-1, 0, 1)}
    selected.update(dates[now.hour % 12::12])
    count = 0
    for md in sorted(selected):
        time.sleep(1)
        try:
            url = 'https://www.vaticannews.va/en/saints/' + md.replace('-', '/') + '.html'
            names = listings(download(url).decode('utf-8'), md)
            if names:
                data['saints'][md] = names
                count += 1
        except Exception as exc:
            print(md, exc)
    if count < len(selected) // 2:
        errors.append('Too few Vatican News dates available')
    print('Dates refreshed:', count, 'Annual editions:', sorted(data['years']))
    path.write_text(json.dumps(data, ensure_ascii=False, sort_keys=True, indent=2)+'\n', encoding='utf-8')
    if errors:
        print(*errors, sep='\n')
        Path('refresh-errors').touch()


if __name__ == '__main__':
    refresh(Path(sys.argv[1]), datetime.now(timezone.utc))
