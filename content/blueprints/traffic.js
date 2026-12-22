const UNIT='차량';
const STOPS=['100','1K','10K','100K','1M','3M'],USERS=['100대','1,000대','1만 대','10만 대','100만 대','300만 대'];
const N={
  cars:{x:150,y:440,label:'주행 중인 차량',k:'crowd',face:1},
  col:{x:345,y:330,label:'수집 서버',sub:'GPS 점 받기',k:'server',tone:'orange',icon:'api',face:1},
  raw:{x:345,y:550,label:'원본 점 저장소',sub:'좌표 그대로 보관',k:'db',face:1},
  queue:{x:540,y:440,label:'수집 큐',sub:'점의 줄',k:'server',tone:'amber',icon:'queue',face:1},
  mm:{x:735,y:330,label:'맵매칭',sub:'점 → 도로 링크',k:'server',tone:'green',icon:'gear',face:1},
  map:{x:930,y:220,label:'도로망',sub:'노드·링크 (메모리)',k:'store',tone:'cream',icon:'split',face:1},
  agg:{x:735,y:110,label:'속도 집계',sub:'링크별 대표속도',k:'server',tone:'lav',icon:'chart',face:1},
  db:{x:930,y:0,label:'주 DB',sub:'링크 속도 이력',k:'db',face:1},
  speed:{x:540,y:220,label:'링크 속도',sub:'지금 도로 상태',k:'redis',tone:'coral',icon:'bolt',face:1},
  api:{x:150,y:220,label:'앱 API',sub:'길 찾기 · 실시간 연결',k:'server',tone:'blue',icon:'server',face:1},
  route:{x:345,y:110,label:'경로 서버',sub:'A* · 그래프 메모리',k:'server',tone:'blue',icon:'globe',face:1},
  inc:{x:540,y:0,label:'유고 접수',sub:'사고·공사·통제',k:'server',tone:'red',icon:'bolt',face:1},
  bcast:{x:735,y:-110,label:'방송·전광판',sub:'교통 방송 · 도로 표지',k:'server',tone:'kakao',icon:'chat',face:1}
};
const C={
  cars:{d:'내비 앱을 켜고 달리는 차량들이에요. 몇 초마다 자기 위치를 보내고, 출발 전에는 길을 묻고, 달리는 중에는 앞길 소식을 받아요. 출퇴근 시간에 한꺼번에 몰려요.'},
  col:{d:'차량이 보내는 GPS 점(차량 ID, 시각, 위도·경도, 속도, 방향)을 받아요. 받는 일만 빠르게 하고 무거운 계산은 뒤로 넘겨요.',lesson:'client-server'},
  raw:{d:'받은 점을 손대지 않고 그대로 보관해요. 맵매칭 방법을 고치거나 버그가 났을 때 처음부터 다시 계산할 수 있어야 하니까요. 양이 많아 오래된 것은 싼 저장소로 옮겨요.',lesson:'sql-basics'},
  queue:{d:'수집 서버와 맵매칭 사이의 줄이에요. 맵매칭이 잠깐 밀려도 점이 사라지지 않고, 처리 서버를 늘리면 줄을 나눠 가져가요. 같은 차량의 점은 같은 파티션에 넣어 순서를 지켜요.',lesson:'mq'},
  mm:{d:'좌표를 "어느 도로의 어느 방향"으로 바꿔요. 점 근처의 후보 링크를 찾고, 진행 방향과 앞뒤 점이 이어지는지를 함께 봐서 가장 그럴듯한 링크를 골라요.',lesson:'index'},
  map:{d:'교차로(노드)와 그 사이의 한 방향 도로(링크)로 된 그래프예요. 링크마다 길이, 제한 속도, 차로 수, 회전 제한이 붙어 있어요. 자주 안 바뀌니 서버 메모리에 올려 두고 써요.',lesson:'bfs-dfs'},
  agg:{d:'맵매칭된 점을 링크별로 모아 정해진 시간 창마다 대표속도를 만들어요. 신호 대기로 멈춘 점, 튀는 값을 걸러 내고 평균 대신 중앙값처럼 덜 흔들리는 값을 써요.',lesson:'two-pointer'},
  db:{d:'링크별 대표속도 이력을 저장해요. "월요일 8시의 평소 속도" 같은 패턴을 만들어, 지나가는 차가 적은 도로의 빈칸을 채우는 데 써요.',lesson:'index'},
  speed:{d:'모든 링크의 지금 속도를 들고 있는 빠른 저장소예요. 집계가 덮어쓰고, 경로 서버와 화면의 색칠(원활·서행·정체)이 읽어 가요.',lesson:'redis'},
  api:{d:'앱의 요청을 받는 입구예요. 길 찾기 요청을 경로 서버로 넘기고, 달리는 차량과는 연결을 열어 두고 앞길 소식을 바로 보내요.',lesson:'websocket'},
  route:{d:'도로망과 지금 속도로 출발지에서 목적지까지 가장 빨리 가는 길을 찾아요. 링크를 지나는 시간(길이 ÷ 속도)을 가중치로 쓰고, 목적지 쪽부터 살피는 A*로 탐색을 줄여요.',lesson:'dijkstra'},
  inc:{d:'사고, 공사, 통제, 낙하물 같은 돌발 상황(유고)을 받아요. 관제센터 입력, 경찰·도로 관리 기관 연계, 운전자 제보가 들어오고, 같은 사고의 중복 제보는 하나로 합쳐요.',lesson:'dedupe'},
  bcast:{d:'라디오 교통 방송, 도로 위 전광판, 다른 내비 회사처럼 바깥으로 소식을 내보내는 곳이에요. 받는 쪽마다 형식과 주기가 달라 따로 변환해서 보내요.',lesson:'mq'}
};
const STAGES=[
 {t:'점을 받아 쌓기',les:['client-server','rest-status','sql-basics'],chips:['100','20','14만','1','–'],
  p:['차량 100대에 단말을 달았어요. 단말은 5초마다 (차량 ID, 시각, 위도, 경도, 속도, 방향)을 수집 서버로 보내고, 서버는 받은 그대로 DB에 쌓아요. 하루에 점이 14만 개쯤 모여요.','그런데 점은 그냥 <b>좌표</b>예요. 이 차가 고가도로 위인지 아래 도로인지, 어느 방향 차로인지 모르고, GPS는 건물 사이에서 10~30m씩 튀기도 해요. 이대로는 "이 도로가 막힌다"를 말할 수 없어요.'],
  nodes:['cars','col','raw'],links:[['cars','col','req'],['col','raw','write']]},
 {t:'점을 도로에 붙이기: 맵매칭',les:['index','bfs-dfs','memory-hierarchy'],chips:['1K','200','150만','2','–'],
  p:['도로를 <b>노드</b>(교차로)와 <b>링크</b>(교차로 사이의 한 방향 도로)로 된 그래프로 만들어요. 그리고 점마다 "어느 링크 위인가"를 정하는 일, <b>맵매칭</b>을 해요.','가장 가까운 도로를 고르면 나란히 달리는 옆 도로나 위아래 도로에 잘못 붙어요. 그래서 반경 30m 안의 <b>후보 링크</b>를 공간 인덱스로 찾고, 차의 <b>진행 방향</b>과 <b>앞뒤 점이 실제로 이어지는 길인지</b>를 함께 따져 골라요. 도로망은 자주 안 바뀌니 서버 메모리에 올려 둬요.'],
  nodes:['cars','col','raw','mm','map','db'],desc:{db:{d:'맵매칭된 결과(차량, 시각, 링크, 속도)를 저장해요. 아직 집계 전이라 지금은 "이 차가 이 도로를 지나갔다"는 기록이 쌓여요.',lesson:'sql-basics'}},links:[['cars','col','req'],['col','raw','write'],['col','mm','req'],['mm','map','req'],['mm','db','write']]},
 {t:'링크별 대표속도 만들기',les:['mq','two-pointer','redis'],chips:['10K','2,000','1,400만','6','5분'],
  p:['차량이 1만 대가 되자 맵매칭이 밀리면 수집까지 느려져요. 수집 서버는 점을 <b>수집 큐</b>에 넣고 바로 답하고, 맵매칭 서버 여러 대가 꺼내 가요. 같은 차량의 점은 같은 파티션에 넣어야 앞뒤 점을 이어 볼 수 있어요.','<b>속도 집계</b>는 링크마다 5분 동안 지나간 차들의 속도를 모아 <b>대표속도</b>를 만들어요. 신호 대기로 멈춘 점, 휴게소에 들어간 차, 튀는 값을 걸러 내고 평균 대신 중앙값을 써요. 결과는 <b>링크 속도</b> 저장소에 덮어쓰고, 이력은 DB에 남겨요.'],
  nodes:['cars','col','raw','queue','mm','map','agg','speed','db'],count:{mm:3},
  links:[['cars','col','req'],['col','raw','write'],['col','queue','job'],['queue','mm','job'],['mm','map','req'],['mm','agg','job'],['agg','speed','write'],['agg','db','write']]},
 {t:'길 찾기: 다익스트라에서 A*로',les:['dijkstra','tree-heap','cache-aside'],chips:['100K','2만','1.4억','15','5분'],
  p:['이제 길을 찾아 줄 수 있어요. <b>경로 서버</b>는 도로망 그래프에서 출발지부터 목적지까지 통과 시간(링크 길이 ÷ 지금 속도)의 합이 가장 작은 길을 찾아요. 다익스트라는 출발지에서 사방으로 고르게 퍼져서, 서울에서 부산을 찾는 데 강원도까지 뒤져요.','<b>A*</b>는 "여기까지 걸린 시간 + 목적지까지 직선거리로 최고 속도로 가면 걸릴 시간"이 작은 곳부터 살펴서, 목적지 쪽으로 곧게 뻗어 가요. 전국 도로망은 링크가 수백만 개라 고속도로·간선도로를 먼저 타는 계층 구조나 미리 계산해 둔 지름길도 함께 써요. 같은 구간 요청이 많으니 결과는 잠깐 캐시해요.'],
  nodes:['cars','col','raw','queue','mm','map','agg','speed','db','api','route'],count:{mm:6,route:3},
  links:[['cars','col','req'],['col','raw','write'],['col','queue','job'],['queue','mm','job'],['mm','map','req'],['mm','agg','job'],['agg','speed','write'],['agg','db','write'],['cars','api','req'],['api','route','req'],['route','speed','req']]},
 {t:'사고가 나면: 유고 정보 전파',les:['mq','websocket','dedupe'],chips:['1M','20만','14억','40','유고 30초'],
  p:['고속도로에서 사고가 났어요. 차들이 느려진 것이 대표속도에 드러나려면 몇 분이 걸려요. 그래서 <b>유고 접수</b>가 관제센터 입력, 기관 연계, 운전자 제보를 받아 바로 반영해요. 같은 사고를 여러 사람이 제보하면 위치와 시간이 가까운 것끼리 하나로 합쳐요.','유고가 확정되면 해당 링크를 <b>통제·정체</b>로 표시하고, 경로 서버는 그 링크를 피하는 길을 다시 계산해요. 그 길을 지나갈 예정인 차에는 앱 API의 <b>실시간 연결</b>로 "앞 2km 사고, 우회 경로 안내"를 보내고, 방송·전광판으로도 내보내요. 대표속도도 5분 창을 1분마다 밀어 가며 더 자주 갱신해요.'],
  nodes:['cars','col','raw','queue','mm','map','agg','speed','db','api','route','inc','bcast'],count:{mm:16,route:8},
  links:[['cars','col','req'],['col','raw','write'],['col','queue','job'],['queue','mm','job'],['mm','map','req'],['mm','agg','job'],['agg','speed','write'],['agg','db','write'],['cars','api','req'],['api','route','req'],['route','speed','req'],['inc','speed','write'],['inc','bcast','job'],['route','api','req'],['api','cars','req']]},
 {t:'출퇴근 몰림과 전국 확장',les:['consistent-hash','scale-out','monitoring','green-wave'],chips:['3M','피크 60만','43억','120','1분'],
  p:['평일 아침 8시, 300만 대가 동시에 달려요. 수집 큐를 <b>지역 타일</b>이나 차량 ID로 수십 개 파티션으로 나누고, 맵매칭 서버도 파티션 수만큼 늘려요. 경로 서버는 그래프를 통째로 메모리에 들고 있어야 해서, 서버를 늘릴 때마다 각자 도로망과 속도를 받아 올려요.','가장 중요한 숫자는 "<b>점이 들어와서 도로 색이 바뀌기까지</b>"예요. 수집 큐의 밀림, 맵매칭 성공률, 링크별 표본 수, 경로 응답 시간을 대시보드로 보고, 반영이 2분 넘게 늦어지면 경보가 가요. 표본이 적은 새벽이나 시골 도로는 이력 패턴으로 빈칸을 채워요.'],
  nodes:['cars','col','raw','queue','mm','map','agg','speed','db','api','route','inc','bcast'],count:{col:8,queue:32,mm:40,agg:10,route:20},labels:{queue:'지역별\n수집 큐'},
  desc:{queue:{d:'지역 타일(또는 차량 ID)로 파티션을 나눠요. 한 차량의 점은 늘 같은 파티션으로 가서 순서가 지켜지고, 맵매칭 서버는 파티션을 나눠 맡아요.',lesson:'consistent-hash'}},
  links:[['cars','col','req'],['col','raw','write'],['col','queue','job'],['queue','mm','job'],['mm','map','req'],['mm','agg','job'],['agg','speed','write'],['agg','db','write'],['cars','api','req'],['api','route','req'],['route','speed','req'],['inc','speed','write'],['inc','bcast','job'],['route','api','req'],['api','cars','req']]}
];
const CHIPS=[['주행 차량','users'],['초당 GPS 점','rps'],['하루 쌓이는 점','data'],['서버','srv'],['도로 정보 반영','cost']];
