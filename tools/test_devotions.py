import unittest
from unittest.mock import patch
from urllib.error import URLError, HTTPError
import tempfile
import json
from datetime import datetime, timezone
from pathlib import Path
import devotions
from calendar import month_name
from devotions import english_pdfs, parse_year, listings


class DevotionTests(unittest.TestCase):
    def setUp(self):
        quiet = patch('devotions.print')
        quiet.start()
        self.addCleanup(quiet.stop)

    @patch('devotions.time.sleep')
    def test_retries(self, sleep):
        with patch.object(devotions, 'download', side_effect=[URLError('timeout'), TimeoutError(), b'ok']) as fetch:
            self.assertEqual(devotions.annual_download(devotions.INDEX), b'ok')
            self.assertEqual(fetch.call_count, 3)
        with patch.object(devotions, 'download', side_effect=HTTPError('url', 404, 'missing', {}, None)) as fetch:
            with self.assertRaises(HTTPError):
                devotions.annual_download(devotions.INDEX)
            self.assertEqual(fetch.call_count, 1)

    @patch('devotions.time.sleep')
    def test_last_verified_index(self, sleep):
        with tempfile.TemporaryDirectory() as tmp:
            file = Path(tmp)/'devotions.json'
            file.write_text(json.dumps({'indexChecked':'2027-01-01', 'years':{},'saints':{'02-29':['St. Example']}}))
            with patch.object(devotions,'annual_download',side_effect=URLError('timeout')), \
                    patch.object(devotions,'download',return_value=b''), \
                    patch.object(devotions,'listings',return_value=['St. Example']), \
                    patch.object(Path,'touch') as marker:
                devotions.refresh(file,datetime(2027,1,1,tzinfo=timezone.utc))
                marker.assert_not_called()
                devotions.refresh(file,datetime(2027,1,3,tzinfo=timezone.utc))
                marker.assert_called_once()
                self.assertEqual(json.loads(file.read_text())['indexChecked'],'2027-01-01')

    def test_index(self):
        pdf = '/wp-content/uploads/new-edition.pdf'
        html = (f'<a href="{pdf}"><span>English</span></a>'
                f'<a href="https://example.org{pdf}">English</a>'
                f'<a href="{pdf}">Deutsch</a>')
        self.assertEqual(list(english_pdfs(html)), ['https://www.popesprayer.va'+pdf])

    def test_edition(self):
        text = 'PRAYER INTENTIONS\nFOR THE YEAR 2028\n' + '\n'.join(
            f'{month.upper()}\nFor the {month} intention.\nLet us pray for the intentions of this month.'
            for month in list(month_name)[1:])
        year, themes = parse_year(text)
        self.assertEqual(year, '2028')
        self.assertEqual(len(themes), 12)
        self.assertEqual(themes[-1], 'For the December intention.')
        for bad in [text.split('DECEMBER')[0], text.replace('MAY', 'APRIL'), text.replace('Let us pray', '')]:
            with self.assertRaises(ValueError):
                parse_year(bad)

    def test_listings(self):
        html = ('<title>Calendar of Saints of 29 February - Vatican News</title>'
                '<h2>Menu</h2><h2><a>St. Example, Bishop</a></h2><h2>St. Example, Bishop</h2>'
                '<h2>Saint Example Two</h2>')
        self.assertEqual(listings(html, '02-29'), ['St. Example, Bishop', 'Saint Example Two'])
        with self.assertRaises(ValueError):
            listings(html, '02-28')


if __name__ == '__main__':
    unittest.main()
