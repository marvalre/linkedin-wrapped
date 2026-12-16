"""Private, allowlisted LinkedIn archive analysis. No bulk extraction."""
import csv, io, json, sys, zipfile
from collections import Counter
from datetime import datetime, date
from pathlib import Path

START, END = date(2026,1,1), date(2026,12,16)
def timestamp(raw):
    raw=raw.strip().replace(' UTC','').replace(' GMT','')
    for fmt in ('%d %b %Y','%d %B %Y','%Y-%m-%d','%Y-%m-%d %H:%M:%S','%Y-%m-%d %H:%M:%S.%f','%m/%d/%Y'):
        try: return datetime.strptime(raw,fmt)
        except ValueError: pass
    return datetime.fromisoformat(raw.replace('Z','+00:00'))

def analyze(path):
    report={}
    activity=set()
    times=Counter()
    reactions=Counter()
    with zipfile.ZipFile(path) as z:
        for member in z.infolist():
            name=Path(member.filename).name.lower()
            if name not in {'connections.csv','comments.csv','reactions.csv','shares.csv'}: continue
            with z.open(member) as f:
                lines=io.TextIOWrapper(f,encoding='utf-8-sig',newline='')
                if name=='connections.csv':
                    for line in lines:
                        if 'Connected On' in line:
                            fields=next(csv.reader([line]))
                            break
                    else: raise ValueError('Missing Connected On')
                    contacts=[(timestamp(r['Connected On']).date(),r['First Name']+' '+r['Last Name']) for r in csv.DictReader(lines,fieldnames=fields) if r.get('Connected On')]
                    contacts.sort()
                    if contacts:
                        report['earliest_retained']=[(str(d),n) for d,n in contacts if d==contacts[0][0]]
                        report['new_retained']=sum(START<=d<=END for d,_ in contacts)
                    continue
                count=0
                for r in csv.DictReader(lines):
                    raw=r.get('Date') or r.get('Created At') or r.get('CreatedAt')
                    if not raw: raise ValueError('Unsupported date column in '+name)
                    dt=timestamp(raw)
                    if not START<=dt.date()<=END: continue
                    count+=1
                    activity.add(dt.date())
                    if ':' in raw: times[dt.hour]+=1
                    if name=='reactions.csv' and r.get('Type'): reactions[r['Type'].upper()]+=1
                report[name]=count
    if activity: report['days_with_public_actions']=len(activity)
    if times: report['top_action_hours_as_exported']=times.most_common(3)
    report['reaction_types']=dict(reactions)
    report['favorite_beyond_like']=Counter({k:v for k,v in reactions.items() if k!='LIKE'}).most_common(1)
    if len(report)==2: raise ValueError('No supported CSV files')
    return report

if __name__=='__main__':
    Path('private').mkdir(exist_ok=True)
    Path('private/network.json').write_text(json.dumps(analyze(sys.argv[1]),ensure_ascii=False,indent=2))
