"""Regenerate static browser data and a reviewable CSV from curated public evidence."""
import csv,json,re
from pathlib import Path
R=Path(__file__).parent; BASE=R.parent
G=json.loads((R/'groups.json').read_text()); P=json.loads((R/'public-pages.json').read_text())
# Explicit identity review; search results with merely similar names are excluded.
selection={7:10,15:5,17:88,18:7,23:6,27:8,28:89,31:91,32:11,41:37,43:16,45:17,47:101,52:15,53:105,55:106,56:107,57:109,59:25,60:114,69:2,78:117,81:120,85:121,89:123,90:122,91:124,96:110,97:125,107:36,113:40,116:128,117:130,118:45,120:126,126:131,127:49,135:138,138:139,140:142,150:60,158:144,163:145,164:127,166:149,171:155,176:157,185:160,187:159,190:71,200:164,204:167,209:168,212:171,222:176,223:175,226:178,228:81,232:83,233:151,241:179,256:87,258:113}
loc={}
def phone(s):
 s=(s or '').replace('+82','0');s=re.sub(r'[^0-9]','',s)
 if s.startswith('050') and len(s)==12:return f'{s[:4]}-{s[4:8]}-{s[8:]}'
 return s
for g,i in selection.items():
 p=P[i];a=p['address'];a=a.get('streetAddress','') if isinstance(a,dict) else a
 loc[g]=dict(address=a,venue=p['name'],lat=float(p['latitude']),lng=float(p['longitude']),locationStatus='verified',locationType='클럽 소재지',phone=phone(p.get('phone')),phoneType='문의 연결번호(런즈)' if p.get('phone') else '팀 연락처',sources=[dict(url=p['url'],label='공개 클럽 안내 · 주소/좌표'+('/연결번호' if p.get('phone') else ''))],note='공개된 클럽 소재지 기준입니다. 훈련 일정과 실제 이용 구장은 클럽에 문의해 주세요.')
for p in json.loads((R/'schools.json').read_text()):
 if not p.get('latitude'):continue
 a=p['address'];a=' '.join(a.get(k,'') for k in ['addressRegion','addressLocality','streetAddress'])
 loc[p['group']]=dict(address=a,venue=p['name'],lat=float(p['latitude']),lng=float(p['longitude']),locationStatus='verified',locationType='학교 소재지',phone=p.get('phone',''),phoneType='학교 대표번호',sources=[dict(url=p['url'],label='학교 소재지 · 공개 데이터')],note='학교 소재지 기준입니다. 축구부 운영 여부와 입단 문의 담당자는 학교에 확인해 주세요.')
# Schoolinfo representative numbers, only from an exact matching school result.
for g,d in loc.items():
 if d['locationType']!='학교 소재지':continue
 raw=json.loads((R/f'search-{g:03}.json').read_text())['result']
 for part in str(raw).split('--------------------------------------------------------------------------------'):
  if 'schoolinfo.go.kr' not in part or d['venue'] not in part[:200]:continue
  nums=re.findall(r'대표번호\s*:\s*(0[0-9-]+)',part); urls=re.findall(r'https://www.schoolinfo.go.kr/[^\s)]+',part)
  if nums and urls:d.update(phone=nums[0]);d['sources'].append(dict(url=urls[0],label='학교알리미 · 대표번호'));break
# Primary club contacts explicitly shown in official/self-authored sources.
contacts={27:('010-8889-4030','입단 문의','https://litt.ly/keepplayingfc'),41:('02-448-8668','클럽 대표번호','https://wiryefc.com/shopinfo/company.html')}
for g,(num,kind,url) in contacts.items():loc[g].update(phone=num,phoneType=kind,url=url);loc[g]['sources'].append(dict(url=url,label='클럽 공식 문의'))
# Address/contact known but exact coordinate still awaiting independent confirmation.
pending={
0:('인천광역시 연수구 용담로 49','용담근린공원 축구장','032-749-8462','구청 모집 문의','https://yonhwa.icees.kr/boardCnts/fileDown.do?fileSeq=e95645bc572329993f2b6693f5c1d1f3'),
4:('서울특별시 중랑구 봉화산로56길 37','FS빌딩 · 구단 소재지','02-2209-4114','구단 대표번호','https://www.fcjungnang.com/u-12-2/'),
21:('서울특별시 영등포구 도신로15길 11','스포츠클라이밍경기장 3층 · 사무국','02-6265-7330','스포츠클럽 사무국','https://sportsclub.sports.or.kr/club/seoul-yeongdengpo/notice-view?bbsIntgSqn=13402&bbsStgSqn=543'),
34:('인천광역시 서구 길주로 39','신석체육공원','032-544-2002','클럽 대표번호','https://iuseogu.com/default/business/business_6.php?sub=06&tit=02'),
36:('','구산중학교 인조잔디 축구장','010-8301-5550','입단 문의','https://litt.ly/fc.galhyun'),
66:('인천광역시 부평구 장제로 220','4층 · 클럽 소재지','010-8814-1148','클럽 문의','https://bpjuniorfc.com/'),
122:('경기도 김포시 김포한강3로 385','김포FC 사무국','','구단 연락처','https://gimpofc.com/main'),
134:('경기도 안양시 동안구 평촌대로 389','FC안양 사무국','','구단 연락처','https://fc-anyang.com/'),
136:('경기도 성남시 분당구 분당수서로 489','성남축구센터 3층 · 구단 사무국','','구단 연락처','https://pf.kakao.com/_UxfHjC'),
182:('경기도 양평군 양평읍 종합운동장로 7','양평FC 사무국','','구단 연락처','https://yangpyeongfc.com/pages/contact'),
224:('','','031-398-7440','클럽 대표번호','')}
for g,(a,v,p,t,u) in pending.items():
 loc[g]=dict(address=a,venue=v,lat=None,lng=None,locationStatus='pending',locationType='소재지',phone=p,phoneType=t,sources=[dict(url=u,label='공식 소재지/문의 안내')] if u else [],note='지도 좌표 확인 중입니다. 방문 전 훈련 장소와 운영 일정을 문의해 주세요.')
# Additional reviewed entries can be merged without editing the build logic.
if (R/'additional-locations.json').exists():
 for g,d in json.loads((R/'additional-locations.json').read_text()).items():loc[int(g)]={**loc.get(int(g),{}),**d}
teamGroup={t:i for i,g in enumerate(G) for t in g['teams']}
teams=[s.strip() for s in (BASE/'teams.txt').read_text().splitlines() if s.strip()]
clubs=[]
for i,name in enumerate(teams):
 g=teamGroup[name];region='서울' if g<104 else '경기'
 if g<104 and (name.startswith(('인천','연수구청','부평구청'))):region='인천'
 c=dict(id=f'club-{i+1:03}',name=name,region=region,certified=False,address='',venue='',lat=None,lng=None,locationStatus='pending',locationType='소재지',phone='',phoneType='팀 연락처',sources=[],url='',note='공개 자료만으로 현재 소재지와 연락처를 확정하지 못했습니다.',benefits=[],checkedAt='2026-09-16',group=g)
 c.update(loc.get(g,{}))
 if len(G[g]['teams'])>1 and c['address']:c['note']+=' 세부 팀은 대표 클럽 소재지 기준으로 묶었습니다.'
 clubs.append(c)
assert len(clubs)==324 and len({c['name'] for c in clubs})==324
for c in clubs:
 if c['locationStatus']=='verified':assert 36.7<c['lat']<38.4 and 126.1<c['lng']<128 and c['sources'] and c['address']
(BASE/'clubs.json').write_text(json.dumps(clubs,ensure_ascii=False,indent=2))
(BASE/'clubs-data.js').write_text('// Generated by research/build_data.py; certification follows owner-approved overrides.\nwindow.MPS_CLUBS = '+json.dumps(clubs,ensure_ascii=False,separators=(',',':'))+';\n')
(R/'locations.json').write_text(json.dumps(loc,ensure_ascii=False,indent=2))
with (BASE/'클럽_주소_연락처_검수.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['팀명','권역','MPS인증','주소','장소','지도등록','연락처','연락처종류','출처','비고'])
 for c in clubs:w.writerow([c['name'],c['region'],'MPS 인증' if c['certified'] else '일반',c['address'],c['venue'],c['locationStatus'],c['phone'],c['phoneType'],' | '.join(s['url'] for s in c['sources']),c['note']])
print({'total':len(clubs),'mapped':sum(c['locationStatus']=='verified' for c in clubs),'address':sum(bool(c['address']) for c in clubs),'phone':sum(bool(c['phone']) for c in clubs)})
