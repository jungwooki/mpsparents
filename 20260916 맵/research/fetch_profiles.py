import json,re
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from fetch_public_pages import fetch
R=Path(__file__).parent
urls={}
for f in sorted(R.glob('search-*.json')):
 d=json.loads(f.read_text());g=d['index'];s=str(d['result'])
 for u in re.findall(r'https://www.daangn.com/kr/local-profile/[^\s)]+',s):urls.setdefault(u,[]).append(g)
out=list(ThreadPoolExecutor(4).map(fetch,urls.items()));(R/'profiles.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
for i,p in enumerate(out):
 if p.get('latitude'):print(i,p['groups'],p['name'],p['address'].get('streetAddress'),p.get('phone'))
