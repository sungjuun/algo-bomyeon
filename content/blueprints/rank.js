const UNIT='플레이어';
const STOPS=['1K','10K','100K','1M','5M','10M'],USERS=['1,000명','1만 명','10만 명','100만 명','500만 명','1,000만 명'];
const N={
  users:{x:150,y:440,label:'게임하는 사람들',k:'crowd',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'요청 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'랭킹 서버',sub:'점수 기록·순위 조회',k:'server',tone:'blue',icon:'server',face:1},
  board:{x:530,y:105,label:'랭킹 보드',sub:'Redis 정렬 집합',k:'redis',tone:'coral',icon:'chart',face:1},
  top:{x:775,y:150,label:'상위 100\n캐시',sub:'1초마다 새로',k:'store',tone:'amber',icon:'bolt',face:1},
  db:{x:760,y:410,label:'주 DB',sub:'점수 기록·회원',k:'db',face:1},
  queue:{x:560,y:510,label:'점수 이벤트\n큐',sub:'모아서 반영',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:930,y:510,label:'집계 워커',sub:'보드 갱신·시즌 정산',k:'server',tone:'green',icon:'gear',face:1}
};
const C={
  users:{d:'게임 한 판이 끝날 때마다 점수가 올라오고, 틈날 때마다 "내가 몇 등이지?"를 확인하는 사람들이에요.'},
  app:{d:'점수를 받아 기록하고, 상위 순위와 내 순위를 알려 줘요.',lesson:'controller'},
  db:{d:'점수 기록의 원본이에요. 랭킹 보드가 날아가도 여기서 다시 만들 수 있어요.',lesson:'sql-basics'},
  board:{d:'Redis의 <b>정렬 집합</b>(ZSET)은 값마다 점수를 붙여 늘 정렬된 상태로 들고 있어요. <code>ZADD</code>로 점수 넣기, <code>ZREVRANK</code>로 내 순위, <code>ZREVRANGE 0 99</code>로 상위 100명을 모두 O(log N) 안팎으로 처리해요.',lesson:'redis'},
  lb:{d:'요청을 여러 랭킹 서버에 나눠 줘요.',lesson:'scale-out'},
  top:{d:'모두가 같은 상위 100명을 보니까, 1초에 한 번만 랭킹 보드에서 읽어 두고 나머지 요청은 이 결과를 돌려줘요.',lesson:'cache-aside'},
  queue:{d:'게임 서버가 보낸 점수 이벤트를 줄 세워 둬요. 쓰기가 몰려도 이벤트는 쌓일 뿐 잃어버리지 않아요.',lesson:'mq'},
  worker:{d:'큐에서 점수를 묶음으로 꺼내 랭킹 보드와 DB에 한꺼번에 반영해요. 시즌이 끝나면 최종 순위를 기록하고 보상을 지급해요.',lesson:'mq'}
};
const STAGES=[
 {t:'DB로 정렬하기',les:['sql-basics','join-plan','big-o'],chips:['1K','5','1,000명','1','15ms'],
  p:['작은 게임이에요. 판이 끝나면 점수를 DB에 저장하고, 랭킹 화면은 <code>ORDER BY score DESC LIMIT 100</code>으로 보여 줘요. score에 인덱스를 걸면 상위 100명은 금방 나와요.','"내 순위"는 <code>SELECT COUNT(*) FROM scores WHERE score &gt; 내 점수</code>로 구해요. 나보다 높은 사람을 다 세야 해서, 사람이 늘수록 느려지는 쿼리예요.'],
  nodes:['users','app','db'],links:[['users','app','req'],['app','db','req']]},
 {t:'내 순위가 느려지면: 정렬 집합',les:['redis','big-o','tree-heap'],chips:['10K','50','1만 명','1','1ms'],
  p:['플레이어가 1만 명이 되자 하위권 사람의 "내 순위" 조회는 수천 행을 세야 해요. 점수가 바뀔 때마다 인덱스도 고쳐야 해서 쓰기까지 무거워져요.','순위 계산은 Redis <b>정렬 집합</b>으로 옮겨요. 점수를 넣으면 늘 정렬된 상태라 내 순위도 상위 100명도 바로 나와요. 점수 기록 원본은 계속 DB에 남기고, 보드는 언제든 DB에서 다시 만들 수 있는 사본으로 써요.'],
  nodes:['users','app','db','board'],links:[['users','app','req'],['app','board','req'],['app','db','write']],
  desc:{db:{d:'이제 DB는 점수 기록을 남기는 곳이에요. 순위를 세는 무거운 쿼리는 더 이상 보내지 않아요.',lesson:'sql-basics'}}},
 {t:'동시에 점수가 오르면',les:['redis-lua','atomic-mvcc','scale-out'],chips:['100K','500','10만 명','3','1ms'],
  p:['서버를 세 대로 늘렸어요. 그런데 "최고 점수만 남긴다"를 <b>읽고 → 비교하고 → 쓰기</b>로 나눠 하면, 같은 사람의 두 판이 거의 동시에 끝났을 때 낮은 점수가 높은 점수를 덮어써요.','비교와 쓰기를 <b>한 번에</b> 해요. <code>ZADD rank GT 9120 seongjun</code>처럼 더 클 때만 바꾸는 옵션이나 Lua 스크립트를 써요. 점수가 같으면 먼저 달성한 사람이 앞서도록 점수에 달성 시각을 섞어 넣어요.'],
  nodes:['users','lb','app','db','board'],count:{app:3},links:[['users','lb','req'],['lb','app','req'],['app','board','req'],['app','db','write']],
  desc:{board:{d:'"더 클 때만 바꾸기"를 Redis 안에서 한 번에 처리하니 서버가 몇 대든 낮은 점수가 높은 점수를 덮지 못해요. 동점은 <code>점수 × 10¹⁰ + (기준 시각 − 달성 시각)</code>처럼 한 숫자에 담아 정렬해요.',lesson:'redis-lua'}}},
 {t:'모두가 상위 100을 새로고침',les:['cache-aside','scale-out','monitoring'],chips:['1M','5,000','100만 명','8','1ms'],
  p:['주말 저녁엔 초당 수천 명이 랭킹 화면을 열어요. 대부분은 <b>똑같은 상위 100명</b>을 보는데, 요청마다 랭킹 보드에 물으면 Redis 한 대가 같은 일을 수천 번 해요.','상위 100명은 1초에 한 번만 읽어 캐시에 두고, 나머지 요청은 캐시에서 돌려줘요. 1초 늦은 순위는 아무도 눈치채지 못해요. "내 순위"는 사람마다 다르니 그대로 보드에 물어요.'],
  nodes:['users','lb','app','db','board','top'],count:{app:8},links:[['users','lb','req'],['lb','app','req'],['app','top','req'],['app','board','req'],['app','db','write']]},
 {t:'점수 쓰기가 몰리면: 모아서 반영',les:['mq','k6','resilience'],chips:['5M','피크 3만','500만 명','15','1ms'],
  p:['대회가 열리면 초당 수만 판이 동시에 끝나요. 점수마다 DB에 한 줄 쓰고 보드를 고치면 DB가 먼저 버티지 못해요.','점수는 <b>큐</b>에 이벤트로 넣고 바로 "기록됨"이라고 답해요. 집계 워커가 이벤트를 수백 개씩 묶어 랭킹 보드에는 한 번에(파이프라인), DB에는 묶음 INSERT로 반영해요. 순위가 1초쯤 늦게 바뀌는 대신 폭주에도 점수를 잃지 않아요.'],
  nodes:['users','lb','app','db','board','top','queue','worker'],count:{app:15},
  links:[['users','lb','req'],['lb','app','req'],['app','top','req'],['app','board','req'],['app','queue','job'],['queue','worker','job'],['worker','board','write'],['worker','db','write']]},
 {t:'시즌이 끝나면: 초기화와 보관',les:['redis','dedupe','logging'],chips:['10M','피크 5만','리그별로 나눔','20','1ms'],
  p:['랭킹은 주마다 새로 시작해요. 보드를 지우는 대신 <code>rank:2026-w51</code>처럼 <b>주마다 새 키</b>를 쓰고, 지난 키는 만료 시간을 걸어 두면 초기화 순간에 멈춤이 없어요. 1,000만 명을 한 보드에 담기보다 리그(브론즈, 실버…)마다 보드를 나눠 한 Redis에 몰리지 않게 해요.','시즌이 끝나면 집계 워커가 리그마다 최종 순위를 DB의 시즌 기록에 저장하고 보상을 지급해요. 워커가 중간에 죽고 다시 돌아도 보상이 두 번 나가지 않게 (시즌, 플레이어)를 유니크 키로 써요.'],
  nodes:['users','lb','app','db','board','top','queue','worker'],count:{app:20,board:6},labels:{board:'리그별\n랭킹 보드'},
  desc:{board:{d:'리그마다, 주마다 키가 따로예요(<code>rank:2026-w51:gold</code>). 여섯 리그를 Redis 여러 대에 나눠 두고, 지난 주 키는 정산이 끝나면 만료돼 메모리를 돌려줘요.',lesson:'redis'},db:{d:'시즌이 끝나면 리그별 최종 순위와 보상 지급 내역을 시즌 기록 테이블에 남겨요. (시즌, 플레이어) 유니크 키가 보상 중복 지급을 막아요.',lesson:'dedupe'}},
  links:[['users','lb','req'],['lb','app','req'],['app','top','req'],['app','board','req'],['app','queue','job'],['queue','worker','job'],['worker','board','write'],['worker','db','write']]}
];
const CHIPS=[['플레이어','users'],['초당 점수','rps'],['랭킹 인원','data'],['랭킹 서버','srv'],['내 순위 조회','cost']];
