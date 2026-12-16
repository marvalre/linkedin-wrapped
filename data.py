from datetime import datetime, timedelta
from pathlib import Path
import openpyxl, json
from collections import Counter

book=openpyxl.load_workbook('private/source.xlsx',data_only=True)
sheet=lambda key:list(book[key].values)
daily=sheet('ENGAGEMENT')[1:]
f=sheet('FOLLOWERS')
assert len(daily)==len(f)-3==350
rows=[]
for i,((day,v,e),(day2,n)) in enumerate(zip(daily,f[3:])):
 d=datetime.strptime(day,'%m/%d/%Y')
 assert day==day2 and d==datetime(2026,1,1)+timedelta(days=i)
 rows.append([d.month,d.day,int(v),int(e),int(n)])
assert sum(r[2] for r in rows)==int(sheet('DISCOVERY')[1][1])==277226
assert sum(r[3] for r in rows)==3342+6225+15+844+86+19
assert int(f[0][1])==4507
# Creator / Manage content. Dates exactly as displayed, excluding "Reposted".
days="""5,6,7,8,10,11,12,13,14,15,16,17,19,19,21,21,21,22,24,26,27,28,29,29,30,30,31
1,2,3,4,5,9,10,10,11,12,13,15,16,16,18,19,20,23,23,24,25,26,28
2,3,5,6,8,9,10,11,12,13,16,17,18,18,19,23,25,26,31
3,5,7,9,9,10,11,13,14,22,24
12,20,21,21,26,27,28,30,30
2,2,4,4,4,5,8,9,11,15,16,17,20,21,24,27,28,29
7,13,23
5,18,19,27,27,27,31
1,2,14,21,29,30
5,6,14,15,16,18,19,20,23,28
3,11,12,24,25,26,27
2,3,9,11,14,15,16,16"""
pub=Counter((m,int(day)) for m,line in enumerate(days.splitlines(),1) for day in line.split(','))
assert sum(pub.values())==148 and len(pub)==130
for r in rows:r.append(pub[tuple(r[:2])])
top=sheet('TOP POSTS')[3]
assert top[0]==top[4] and int(top[6])==23972 and int(top[2])==1463
data=dict(rows=rows,top=top[0],reach=int(sheet('DISCOVERY')[2][1]),followers=int(f[0][1]))
Path('stats.js').write_text('const data='+json.dumps(data,separators=(',',':'))+';')
if __name__=='__main__':
 for m in range(1,13): print(m,*[sum(r[k] for r in rows if r[0]==m) for k in range(2,6)])
 for k in range(2,5):print(max(rows,key=lambda r:r[k]))
 print(rows[159:161],sum(r[4] for r in rows))
 print([r for r in sheet('DEMOGRAPHICS') if r[0]=='Location'][:5])
