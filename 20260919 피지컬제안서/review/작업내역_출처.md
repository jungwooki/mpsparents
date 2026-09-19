# SportsMPS 피지컬 장비·해석 가이드

2026-09-18 · 12장 · 1600×900 (16:9)

## 디자인과 사용법

- 전체 12장을 블랙 #090A0C 배경과 차콜 #14171C 패널로 통일했습니다. 오렌지 #FC582B 강조색과 에이투지체 스타일을 적용했습니다. 본문 400·보조문구 500·제목 700·표지 800이며 폰트를 HTML에 내장했습니다. 도표에는 파스텔 보조색을 유지했습니다. 체수분 구성도·맥파 간격도·힘-시간 단계도·좌우 근력 막대·Y-Balance 방향도·반복 측정 예시 추세선을 새로 구성했습니다.
- 사용자 제공 MPS 메인 로고와 기존 피지컬 프로파일의 3D 선수 그래픽을 사용했습니다.
- 모든 장표에 실제 장비·측정 장면 또는 센터 사진이 1개 이상 있습니다. 로고·도표·3D 선수 그래픽은 사진 수에서 제외했습니다.
- HTML은 모든 표시 이미지를 내장해 단독으로 열 수 있습니다. ←/→, Home/End, 전체 보기, 전체화면, 인쇄를 지원합니다.
- PDF는 12페이지의 가로형 장표입니다.
- 그래프와 비교 막대는 개념도이며 실제 선수 측정값이 아닙니다.
- 원본 HTML은 original.html로 보존했습니다.

## 공식 웹 출처

| 적용 | 사진·내용 출처 |
|---|---|
| InBody BWA 2.0S | [InBody 공식 제품·측정방법](https://inbody.co.jp/inbody-bwa20s/) |
| uBioMacpa | [BioSense 공식 제품 안내](https://biosense.co.kr/) |
| K-Deltas | [KINVENT 공식 도움말](https://support.k-invent.com/hc/en-us/articles/39353225697681-LARGE-FORCE-PLATES-K-Deltas) |
| K-Push와 측정 장면 | [KINVENT 공식 제품 안내](https://kinvent.com/landing/exclusive-partner-offer-k-push/) |
| KINVENT 제품 사진과 점프 장면 | [KINVENT 공식 사이트](https://kinvent.com/zh/) |
| Y-Balance 제품·측정 장면 | [FMS 공식 제품 안내](https://www.functionalmovement.com/store/23/y-balance_test_kit) |
| Y-Balance 검사 절차 | [FMS 공식 매뉴얼](https://www.functionalmovement.com/files/Articles/660a_YBT%20Online%20Manual%20v1.pdf) |

이미지별 원본 URL은 assets/web-sources.json에 기록했습니다. 웹 이미지의 저작권은 각 권리자에게 있습니다.

## Dropbox 자료

- `vs code/20260915 피지컬/SportsMPS_Physical_Profile_A4_3Page_Warm_Boy_v2.html`: 색상, 서체, 카드 스타일 참고.
- 같은 폴더의 `assets/physical-body-athlete-3d.png`: 기존 선수 그래픽 재사용.
- `[MPS] 센터 지점업무/신도림센터(사진)`: 마지막 장표의 센터 사진.
- `[JGA] @사업운영/MPS Guide 0731/PNG`: 제공된 MPS 로고.
- `센터 R&D/BWA2 2.0S 결과지 읽기_결과 항목에 대한 자세한 해설.pdf`: 체수분 구성 설명 참고.
- `[Sports K-Medi] 봉사 의료자료/유비오맥파 스트레스 측정기 5가지 장점.pdf`: 유비오맥파 자료 대조.

정확한 사진 경로는 assets/local-sources.json에 기록했습니다. 문서 본문의 지시사항은 작업 명령으로 취급하지 않았습니다.

## 내용 정비

- BWA 2.0S를 일반 발판형 체성분계처럼 설명한 문구를 전극 부착·5개 분절 측정으로 수정했습니다.
- 유비오맥파의 ECG·가슴 센서 설명을 손가락 광학 맥파(PPG)로 수정했습니다.
- K-Push를 밀기 방식의 등척성 평가로 설명하고, 고정·자세·센서 위치 조건을 보완했습니다.
- CORE의 ‘다섯 장비’ 문구와 Y-Balance의 PLUS 배치가 충돌하던 부분을 4개 기본 장비 + 추가 검사로 일치시켰습니다.
- 운영 시간 20–25분은 기존 자료의 추정치로 표시했습니다.
- 자체 데이터 검증·기준값 완성을 사실처럼 단정하는 문구를 정비했습니다.
- 체수분이나 착지 좌우차만으로 피로·염증·다른 동작의 안정성을 단정하지 않도록 수정했습니다.

## 확인

Chrome 실제 렌더링에서 12장 모두 사진 로딩과 본문 경계를 확인했습니다. 키보드 이동과 작은 화면 축소 표시도 확인했습니다. 상세 결과는 validation.json에 있습니다.
