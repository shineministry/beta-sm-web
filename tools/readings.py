"""Generate monthly Scripture files from General Roman day JSON and WEB Catholic VPL.
Run from the repo root with python tools/readings.py BIBLE.txt YEAR.json [YEAR.json ...].
"""
import re, json, sys
from pathlib import Path
from collections import defaultdict

names='Gen|Exod|Lev|Num|Deut|Josh|Judg|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Job|Ps|Song of Songs|Isa|Jer|Ezek|Hosea|Joel|Amos|Jonah|Micah|Zephaniah|Haggai|Zechariah|Malachi|Tobit|Esther|Wisdom|Sirach|Baruch|1 Maccabees|2 Maccabees|Dan|Matt|Mark|Luke|John|Acts|Rom|1 Cor|2 Cor|Gal|Eph|Phil|Col|1 Thess|1 Tim|2 Tim|Heb|James|1 Pet|2 Pet|1 John|Rev|Sir'
codes='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH JOB PSA SOL ISA JER EZE HOS JOE AMO JON MIC ZEP HAG ZEC MAL TOB ESG WIS SIR BAR 1MA 2MA DNG MAT MAR LUK JOH ACT ROM 1CO 2CO GAL EPH PHI COL 1TH 1TI 2TI HEB JAM 1PE 2PE 1JO REV SIR'
books=dict(zip(names.split('|'),codes.split(),strict=True))
books.update({'2 Thess':'2TH','2 John':'2JO','3 John':'3JO','Jude':'JUD',
              'Titus':'TIT','Philem':'PHM','Philemon':'PHM','Eccl':'ECC','Ecclesiastes':'ECC',
              'Prov':'PRO','Proverbs':'PRO','Lam':'LAM','Lamentations':'LAM','Hab':'HAB',
              'Habakkuk':'HAB','Obadiah':'OBA','Nahum':'NAM','Judith':'JDT','Ezra':'EZR'})
bible=defaultdict(dict)
for line in Path(sys.argv[1]).read_text(encoding='utf-8-sig').splitlines():
    if not line.strip():continue
    book,cv,text=line.split(' ',2)
    ch,v=map(int,cv.split(':'))
    bible[book,ch][v]=text

# The calendar counts psalm superscriptions separately. WEB includes them in verse one.
shift={3,4,5,6,7,8,9,12,13,18,19,20,21,22,30,31,34,36,38,39,40,41,42,44,45,46,47,48,49,53,55,56,57,58,59,61,62,63,64,65,67,68,69,70,75,76,77,80,81,83,84,85,88,89,92,102,108,140,142}
def convert(book,c,v):
    if book=='PSA': v-=2 if c in {51,52,54,60} else int(c in shift)
    if book=='ZEC' and c==2:v-=4
    if book=='MIC' and c==5:v+=1
    if book=='ROM' and c==16 and v>=25:return 14,v-1
    if book=='MAL' and c==3 and v>18: return 4,v-18
    if book=='JOE' and c==4: return 3,v
    if book=='DNG' and c==3 and 57<=v<=87: v+=1
    if book=='GEN' and c==32: v-=1
    if book=='DNG' and c==6: v-=1
    if book=='ISA' and c in (9,64): v+=1
    if book=='HOS' and c==14: v-=1
    if book=='JON' and c==2: v-=1
    return c,v

def passage(citation):
    ref=citation.split(' or ')[0].rstrip('.')
    if ref.startswith('Esther C:'):ref='Esther 4:29,31-33,40-42'
    if ref.startswith('Dan 3:52'):ref='Dan 3:52-56'
    name,nums=re.fullmatch(r'(.+?) (\d+:.*)',ref).groups()
    book=books[name]
    seen=set()
    result=[]
    c=0
    for part in re.split('[,;]',re.sub('[a-hA-Hn]+','',nums.replace(' and ',',' )).replace(' ','')):
        def point(p,default):
            return list(map(int,p.split(':'))) if ':' in p else (default,int(p))
        limits=part.split('-')
        start,v=point(limits[0],c)
        c,end=point(limits[-1],start)
        for chapter in range(start,c+1):
            last=end if chapter==c else max(bible[book,chapter])
            for verse in range(v if chapter==start else 1,last+1):
                key=convert(book,chapter,verse)
                if key in seen:continue
                seen.add(key)
                ch,n=key
                text=bible[book,ch].get(n)
                if not text and (book,ch,n) in {('SIR',17,5),('SIR',17,9),('SIR',17,21),('ACT',8,37),('LUK',17,36),('JON',2,0)}:continue
                if not text:raise ValueError((citation,book,ch,n))
                result.append([str(ch)+':'+str(n),text])
                if book=='PSA' and ch==13 and n==5:result.append(['13:6',bible[book,ch][6]])
                if book=='DNG' and ch==3 and n==56:result.append(['3:57',bible[book,ch][57]])
    return result

monthly=defaultdict(dict)
for source in sys.argv[2:]:
    for d in json.loads(Path(source).read_text(encoding='utf-8-sig'))['days']:
        date=d['date']
        if date<'2026-12-01':continue
        readings=[]
        for item in d['readings']:
            ref=item['citation'].split(' or ')[0].rstrip('.')
            readings.append([item['id'],ref,passage(ref)])
        monthly[date[:7]][date]=[d['celebration']['title']['en'],d['season']['name']['en'],readings]
for month,days in monthly.items():
    Path('scripture-data',month+'.json').write_text(json.dumps(days,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
