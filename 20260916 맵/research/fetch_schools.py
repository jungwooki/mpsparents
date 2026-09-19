import json,re,urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
R=Path(__file__).parent
ids={1:9166,20:204,24:138,29:2754,38:9601,42:3046,62:9425,68:5353,73:371,87:1362,93:9252,99:9676,100:5805,141:3910}
def get(url):return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=20).read().decode()
def fetch(pair):
 g,i=pair;u=f'https://fsch.purpleo.co.kr/view/{i}';h=get(u)
 blocks=re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>',h,re.S)
 for b in blocks:
  for n in json.loads(b).get('@graph',[]):
   if n.get('geo'):
    return {'group':g,'url':u,'name':n.get('name'),'address':n.get('address'),'latitude':n['geo'].get('latitude'),'longitude':n['geo'].get('longitude'),'phone':n.get('telephone','')}
 return {'group':g,'error':'no geo'}
if __name__=='__main__':
 out=list(ThreadPoolExecutor(4).map(fetch,ids.items()));(R/'schools.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps(out,ensure_ascii=False))
 for school,neighbor in [('부천중원초등학교',2000),('진건초등학교',4570)]:
  h=get(f'https://fsch.purpleo.co.kr/view/{neighbor}')
  for m in re.finditer(school,h):
   s=h[max(0,m.start()-700):m.end()+300]
   if '/view/' in s:print(school,s[:1000]);break
