"""Offline test for leap years, withdrawn sources and incomplete replacement data."""
import tempfile
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
from unittest.mock import patch
import extend_readings as updater


def check():
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        out = root/'archive'
        (root/'tools').mkdir()
        updater.shutil.copyfile(updater.ROOT/'tools/readings.py',root/'tools/readings.py')
        (root/'scripture-data').mkdir()
        bible = updater.io.BytesIO()
        with updater.zipfile.ZipFile(bible, 'w') as archive:
            archive.writestr('eng-web-c_vpl.txt','GEN 1:1 Example\nPSA 1:1 Example\nMAT 1:1 Example')
        refs = [('first-reading','Gen 1:1'), ('responsorial-psalm','Ps 1:1'), ('gospel','Matt 1:1')]
        years = {2027: [], 2028: []}
        for year in years:
            for month in range(1,13):
                keys = updater.keys(updater.date(year, month, 1))
                if year == 2027:
                    entries = {d:['Example','Season',[[k,r,[['1:1','Example']]] for k,r in refs]] for d in keys}
                    (root/'scripture-data'/f'2027-{month:02}.json').write_text(updater.json.dumps(entries))
                for day in keys:
                    years[year].append(dict(date=day, readings=[dict(id=k,citation=r) for k,r in refs],
                        season={'name':{'en':'Example'}}, celebration={'title':{'en':'Example'}}))

        def fixture(url):
            if url == updater.BIBLE:
                return bible.getvalue()
            year = int(url[-9:-5])
            if year not in years:
                raise ValueError('Not published')
            return updater.json.dumps(dict(days=years[year],year=year,calendar='general-roman'))

        with patch.object(updater,'ROOT',root), patch.object(updater,'download',fixture):
            def pending(url):
                if url.endswith('2027.json'):
                    return fixture(url)
                raise updater.HTTPError(url,404,'Not Found',{},None)

            with patch.object(updater,'download',pending):
                assert updater.extend(out,updater.date(2027,1,1))
                assert not updater.extend(out,updater.date(2027,12,1))
                assert not updater.extend(out,updater.date(2028,1,1))
                assert updater.json.loads((out/'range.json').read_text())['end']=='2027-12-31'
            with patch.object(updater,'download',side_effect=updater.HTTPError('url',404,'Not Found',{},None)):
                assert not updater.extend(out,updater.date(2027,1,1))
            assert updater.extend(out,updater.date(2027,1,1))
            assert len(updater.json.loads((out/'2028-02.json').read_text()))==29
            years[2028].pop()
            assert not updater.extend(out,updater.date(2027,12,31))
            assert updater.json.loads((out/'range.json').read_text())['end']=='2028-12-31'


if __name__ == '__main__':
    # Expected failures in the fixtures must not emit GitHub annotations.
    with redirect_stdout(StringIO()):
        check()
    print("Reading coverage tests passed.")
