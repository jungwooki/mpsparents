def svg(body,w=760,h=160,label='설명용 개념도'):
 return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}"><defs><linearGradient id="fade"><stop stop-color="#FC582B" stop-opacity=".35"/><stop offset="1" stop-color="#FC582B" stop-opacity="0"/></linearGradient></defs>{body}</svg>'
def text(x,y,t,color='#AEB5C1',size=16):return f'<text x="{x}" y="{y}" style="fill:{color};font-size:{size}px">{t}</text>'
def linechart():
 b=''
 for y in [48,88,128]:b+=f'<path d="M45 {y}H675" stroke="#2c3038" stroke-dasharray="3 6"/>'
 b+='<path d="M55 122L205 108L355 116L505 69L665 48L665 148H55Z" fill="url(#fade)"/><path d="M55 122L205 108L355 116L505 69L665 48" fill="none" stroke="#FC582B" stroke-width="4"/>'
 for i,(x,y) in enumerate([(55,122),(205,108),(355,116),(505,69),(665,48)]):
  b+=f'<circle cx="{x}" cy="{y}" r="6" fill="#0D0F12" stroke="#FC582B" stroke-width="3"/>'+text(x-10,176,f'T{i+1}',size=13)
 b+=text(45,25,'개인 내 변화 추적', '#FFFFFF',17)+text(422,25,'예시 추세 · 실제 선수 데이터 아님',size=13)
 return svg(b,720,195,'개인 내 변화 추적을 설명하는 예시 추세선. 실제 선수 데이터 아님')
def equipment_graphic(key):
 if key=='bwa':
  b='<circle cx="68" cy="78" r="46" fill="none" stroke="#293442" stroke-width="17"/><circle cx="68" cy="78" r="46" fill="none" stroke="#99BDF5" stroke-width="17" stroke-dasharray="175 290" transform="rotate(-90 68 78)"/>'
  b+=text(42,84,'TBW','#fff',19)+text(145,42,'체수분의 구성','#fff',20)
  b+='<rect x="146" y="64" width="350" height="31" rx="7" fill="#99BDF5"/><rect x="501" y="64" width="185" height="31" rx="7" fill="#C6B7F5"/>'
  b+=text(160,86,'세포내수분 ICW','#17202C',15)+text(516,86,'세포외수분 ECW','#242035',15)+text(145,126,'TBW = ICW + ECW',size=16)+text(472,126,'구성 개념도 · 비율은 예시',size=13)
 elif key=='ubio':
  b=text(20,26,'박동 간격의 변동', '#fff',19)+text(452,26,'맥파 기반 개념도 · 실제 신호 아님',size=13)
  b+='<path d="M20 110H715" stroke="#303a35"/><path d="M20 106L63 106Q73 104 88 56Q98 27 108 78L116 91L124 78L140 106H219Q234 104 249 56Q259 27 269 78L277 91L285 78L301 106H392Q408 104 423 56Q433 27 443 78L451 91L459 78L475 106H565Q581 104 596 56Q606 27 616 78L624 91L632 78L648 106H715" fill="none" stroke="#94D9AC" stroke-width="3"/>'
  for a,z,t in [(98,259,'간격 ①'),(259,433,'간격 ②'),(433,606,'간격 ③')]:
   b+=f'<path d="M{a} 47V37H{z}V47" fill="none" stroke="#50705D"/>'+text((a+z)/2-27,145,t,size=13)
 elif key=='deltas':
  b=text(20,26,'수직 지면반력', '#fff',18)+text(509,26,'힘-시간 개념도',size=13)
  for x,w,c,t in [(90,200,'#EDAD8F','힘 생성'),(290,140,'#9FBCE7','비행'),(430,190,'#C6B7F5','착지')]:
   b+=f'<rect x="{x}" y="39" width="{w-4}" height="82" rx="5" fill="{c}" opacity=".06"/>'+text(x+35,146,t,c,14)
  b+='<path d="M28 120H705M28 43V120" fill="none" stroke="#424650"/><path d="M28 88H90Q117 118 148 86Q184 6 226 75L253 119H416L447 48Q473 -2 501 85Q530 104 560 89H701" fill="none" stroke="#FC986F" stroke-width="4"/>'+text(674,145,'시간',size=12)
 elif key=='push':
  b=text(20,28,'좌우 비교와 절대 힘을 함께', '#fff',19)+text(533,28,'설명용 예시',size=13)
  for y,name,v,c in [(52,'LEFT',385,'#C6B7F5'),(94,'RIGHT',424,'#99BDF5')]:
   b+=text(20,y+21,name,size=14)+f'<rect x="110" y="{y}" width="460" height="27" rx="5" fill="#292D35"/><rect x="110" y="{y}" width="{v}" height="27" rx="5" fill="{c}"/>'
  b+=text(596,74,'N / kg','#fff',22)+text(596,102,'체중 대비 힘',size=13)+text(110,147,'좌우 차이 + 양쪽 수행 + 지난 측정',size=13)
 else:
  b='<path d="M175 84L175 22M175 84L75 142M175 84L275 142" stroke="#E8C989" stroke-width="8" stroke-linecap="round"/><path d="M175 35L92 132L257 132Z" fill="#E8C989" opacity=".1"/><circle cx="175" cy="84" r="14" fill="#171A20" stroke="#E8C989" stroke-width="3"/>'
  b+=text(205,26,'앞',size=13)+text(12,120,'뒤안쪽',size=13)+text(274,120,'뒤바깥쪽',size=13)+text(370,49,'방향별 도달거리','#fff',23)+text(370,83,'÷ 다리 길이 × 100', '#E8C989',22)+text(370,121,'체격 차이를 보정해 좌우·재검 결과 비교',size=14)
 return svg(b)
