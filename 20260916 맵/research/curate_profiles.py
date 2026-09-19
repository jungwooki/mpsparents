import json,re
from pathlib import Path
R=Path(__file__).parent
P=json.loads((R/'profiles.json').read_text());out=json.loads((R/'additional-locations.json').read_text()) if (R/'additional-locations.json').exists() else {}
selection={2:1,17:8,45:16,52:14,69:25,82:31,85:32,90:33,118:40,121:43,127:46,149:60,164:66,171:69,174:71,185:76,187:79,188:80,209:94,210:96,213:100,216:54,224:101,232:107,241:111,242:112}
def fmt(n):
 if n.startswith('050') and len(n)==12:return n[:4]+'-'+n[4:8]+'-'+n[8:]
 if n.startswith('02') and len(n) in [9,10]:return n[:2]+'-'+n[2:-4]+'-'+n[-4:]
 if len(n) in [10,11]:return n[:3]+'-'+n[3:-4]+'-'+n[-4:]
 return ''
for g,i in selection.items():
 p=P[i];ph=fmt(p.get('phone',''));d=dict(address=p['address']['streetAddress'],venue=p['name'],lat=float(p['latitude']),lng=float(p['longitude']),locationStatus='verified',locationType='클럽 소재지',phone=ph,phoneType='문의 연결번호(당근)' if ph.startswith('050') else '클럽 공개 문의번호',sources=[dict(url=p['url'],label='클럽 직접 등록 프로필 · 주소/문의')],url=p['url'],note='클럽이 공개한 소재지 기준입니다. 방문할 훈련 장소와 시간은 문의해 주세요.')
 if g in [118,127,149,164,242]:d['note']='공개된 지점 소재지 기준입니다. 해당 팀의 훈련 구장과 운영 지점을 문의해 주세요.'
 if g==45:d.update(phone='032-710-4940',phoneType='클럽 상담번호')
 if g==224:d.update(phone='031-398-7440',phoneType='클럽 대표번호')
 if g==2:d['note']='클럽 직접 등록 프로필의 앵고개로 680을 반영했습니다. 남촌동로의 과거 주소와 구분해 주세요.'
 out[str(g)]=d
# JSSC primary page contains its public office and enquiry number; coordinate pending.
out['84']=dict(address='서울특별시 중랑구 봉화산로56길 99, 2층',venue='JSSC스포츠클럽 사무국',phone='010-2000-3098',phoneType='클럽 대표번호',sources=[dict(url='https://sportsclub.sports.or.kr/club/jsscsportsclub',label='공식 클럽 소개 · 문의')],note='사무국 소재지입니다. 지도 좌표와 상봉팀 훈련 장소는 확인 중입니다.')
(R/'additional-locations.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
