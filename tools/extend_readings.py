"""Daily General Roman calendar import. Publish only continuous, complete months."""
import calendar
import io
import json
import shutil
import subprocess
import sys
import tempfile
import zipfile
from datetime import date, timedelta
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CALENDAR = 'https://raw.githubusercontent.com/igorlaguiar/ambo-liturgical-calendars/main/data/v1/ordinary/general-roman/'
BIBLE = 'https://ebible.org/Scriptures/eng-web-c_vpl.zip'
BUNDLED = date(2027, 12, 31)


def download(url):
    with urlopen(Request(url, headers={'User-Agent': 'ShineMinistry/1.0 calendar updater'}), timeout=40) as response:
        data = response.read(12_000_001)
    if len(data) > 12_000_000:
        raise ValueError('Download too large')
    return data


def keys(first):
    return [(first + timedelta(days=n)).isoformat() for n in range(calendar.monthrange(first.year, first.month)[1])]


def validate(data, first):
    if sorted(data) != keys(first):
        raise ValueError(f'Incomplete month {first}')
    for day, (title, season, passages) in data.items():
        kinds = [row[0] for row in passages]
        if not title or not season or 'gospel' not in kinds or not any('psalm' in k for k in kinds) or len(set(kinds)) != len(kinds):
            raise ValueError(f'Incomplete readings {day}')
        for kind, ref, verses in passages:
            if not ref or not verses or not all(n and text.strip() for n, text in verses):
                raise ValueError(f'Empty passage {day} {kind}')


def extend(out, today):
    out.mkdir(exist_ok=True)
    target = date(today.year + 1, 12, 31)
    # Check one additional year early, including during December before launch.
    until = date(target.year + 1, 12, 31)
    errors = []
    awaiting = set()
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        bible = work / 'bible.txt'
        stage = work / 'scripture-data'
        stage.mkdir()
        for year in range(BUNDLED.year, until.year + 1):
            if year < today.year and (year == BUNDLED.year or all(
                    (out / f'{year}-{month:02}.json').exists() for month in range(1,13))):
                continue
            try:
                try:
                    raw = download(CALENDAR + f'{year}.json')
                except HTTPError as exc:
                    # Only a missing future calendar can be pending. Bible
                    # downloads, current years and malformed data still fail.
                    if exc.code != 404 or year <= today.year:
                        raise
                    awaiting.add(year)
                    print(f'::notice::Calendar for {year} not yet available (404). Checking again tomorrow.')
                    continue
                source = json.loads(raw)
                if source['calendar'] != 'general-roman' or source['year'] != year:
                    raise ValueError('Unexpected calendar')
                if year == BUNDLED.year:
                    # Compare the live year to the reviewed edition without overwriting it.
                    for month in range(1,13):
                        path = ROOT/'scripture-data'/f'{year}-{month:02}.json'
                        data = json.loads(path.read_text(encoding='utf-8'))
                        validate(data, date(year,month,1))
                        for day in data:
                            published = [[r[0],r[1]] for r in data[day][2]]
                            entry = next(d for d in source['days'] if d['date']==day)
                            refs = [[r['id'],r['citation'].split(' or ')[0].rstrip('.')] for r in entry['readings']]
                            if refs != published:
                                errors.append(day)
                                print(f'::warning::Review changed citations on {day}')
                    continue
                if not bible.exists():
                    with zipfile.ZipFile(io.BytesIO(download(BIBLE))) as z:
                        entry, = [i for i in z.infolist() if i.filename.lower().endswith('_vpl.txt') and i.file_size < 24_000_000]
                        bible.write_bytes(z.read(entry))
            except Exception as exc:
                if year <= target.year:
                    errors.append(year)
                print(f'::warning::Calendar import for {year} unavailable ({exc})')
                continue
            for m in range(1, 13):
                month = f'{year}-{m:02}'
                try:
                    days = [d for d in source['days'] if d['date'].startswith(month+'-')]
                    if sorted(d['date'] for d in days) != keys(date(year, m, 1)):
                        raise ValueError('Incomplete calendar')
                    inp = work / 'input.json'
                    inp.write_text(json.dumps({'days': days}), encoding='utf-8')
                    subprocess.run([sys.executable, str(ROOT/'tools/readings.py'), str(bible), str(inp)],
                                   cwd=work, check=True, timeout=30)
                    item = stage / (month+'.json')
                    validate(json.loads(item.read_text(encoding='utf-8')), date(year, m, 1))
                    shutil.copyfile(item, out / item.name)
                except Exception as exc:
                    errors.append(month)
                    print(f'::warning::Keeping previous {month} if available ({exc})')
    end = BUNDLED
    while True:
        first = end + timedelta(days=1)
        path = out / (first.isoformat()[:7]+'.json')
        if not path.exists():
            break
        validate(json.loads(path.read_text(encoding='utf-8')), first)
        end = date.fromisoformat(keys(first)[-1])
    manifest = out / 'range.json'
    if manifest.exists() and json.loads(manifest.read_text())['end'] > end.isoformat():
        raise ValueError('Refusing to shrink published range')
    manifest.write_text(json.dumps({'end':end.isoformat()})+'\n', encoding='utf-8')
    print(f'Readings through {end}, {(end-today).days} days ahead. Target {target}.')
    if errors:
        return False
    if end >= target:
        return True
    # Keep the full next year as our daily target. If its publisher has
    # not released it yet, escalate 90 days before verified coverage ends.
    if end == date(today.year, 12, 31) and target.year in awaiting and (end-today).days > 90:
        print(f'::warning::Awaiting {target.year} calendar. Verified through {end}. Daily checks continue.')
        return True
    return False


if __name__ == '__main__':
    ok = extend(Path(sys.argv[1]), date.today())
    if not ok:
        print('::warning::Future coverage incomplete. Check publisher availability and citation mappings.')
        Path('coverage-shortfall').touch()
