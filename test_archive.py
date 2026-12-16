import io,zipfile
from archive import analyze
archive=io.BytesIO()
with zipfile.ZipFile(archive,'w') as z:
    z.writestr('folder/Connections.csv','Notes:\n\nFirst Name,Last Name,Connected On\nA,B,02 Dec 2023\nC,D,16 Dec 2026\nE,F,17 Dec 2026')
    z.writestr('Reactions.csv','Date,Type\n2026-01-03 14:52:15 UTC,LIKE\n2026-01-03 14:58:10 UTC,PRAISE')
    z.writestr('Comments.csv','Date,Link\n2025-01-02,x\n2026-12-16,x')
    z.writestr('messages.csv',b'\xff')
r=analyze(archive)
assert r['new_retained']==1 and r['earliest_retained']==[('2023-12-02','A B')]
assert r['days_with_public_actions']==2 and r['comments.csv']==1
assert r['favorite_beyond_like']==[('PRAISE',1)] and r['top_action_hours_as_exported']==[(14,2)]
