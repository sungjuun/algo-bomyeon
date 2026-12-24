const UNIT='사용자';
const STOPS=['100','1K','10K','100K','1M','10M'],USERS=['100명','1,000명','1만 명','10만 명','100만 명','1,000만 명'];
const N={
  users:{x:150,y:440,label:'읽는 사람과 쓰는 사람',k:'crowd',face:1},
  cdn:{x:185,y:245,label:'CDN',sub:'이미지 배달',k:'server',tone:'green',icon:'globe',face:1},
  bucket:{x:330,y:115,label:'이미지\n저장소',sub:'첨부 사진',k:'server',tone:'cream',icon:'image',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'요청 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'게시판 서버',sub:'글·댓글·좋아요',k:'server',tone:'blue',icon:'server',face:1},
  redis:{x:530,y:105,label:'세션\n저장소',sub:'Redis',k:'store',tone:'amber',icon:'key',face:1},
  cache:{x:775,y:150,label:'인기 글\n캐시',sub:'목록·본문',k:'redis',tone:'coral',icon:'bolt',face:1},
  db:{x:760,y:410,label:'주 DB',sub:'글·댓글·회원',k:'db',face:1},
  replica:{x:865,y:270,label:'읽기 복제본',sub:'조회 전용',k:'db',face:1},
  queue:{x:560,y:510,label:'이벤트 큐',sub:'새 글·댓글',k:'server',tone:'amber',icon:'queue',face:1},
  search:{x:930,y:600,label:'검색 엔진',sub:'단어로 찾기',k:'server',tone:'lav',icon:'chart',face:1}
};
const C={
  users:{d:'게시판을 쓰는 사람들이에요. 글을 쓰는 사람은 적고 읽는 사람은 훨씬 많아요. 보통 읽기가 쓰기의 수십 배예요.'},
  app:{d:'글 목록, 본문, 댓글, 좋아요를 처리하는 서버예요.',lesson:'rest-status'},
  db:{d:'글·댓글·회원을 저장하는 관계형 DB예요. 목록 조회에 맞는 인덱스가 성능의 대부분을 결정해요.',lesson:'index'},
  redis:{d:'로그인 상태를 서버 밖에 보관해요. 서버가 늘어나도 어느 서버나 같은 로그인 상태를 봐요.',lesson:'session-cookie'},
  bucket:{d:'첨부 사진을 따로 보관하는 오브젝트 스토리지예요. 브라우저가 서버를 거치지 않고 직접 올리고 받아요.',lesson:'cloud-basics'},
  lb:{d:'요청을 여러 게시판 서버에 골고루 나눠 줘요.',lesson:'scale-out'},
  cdn:{d:'사진을 사용자 가까이에서 대신 내려줘요.',lesson:'cloud-basics'},
  cache:{d:'첫 페이지 목록과 인기 글 본문을 메모리에 기억해 둬요. 같은 글을 만 명이 봐도 DB는 한 번만 일해요.',lesson:'cache-aside'},
  replica:{d:'주 DB를 따라 쓰는 사본이에요. 목록과 본문 조회는 여기서, 글쓰기는 주 DB에서 해요.',lesson:'replication'},
  queue:{d:'새 글과 댓글이 생겼다는 이벤트를 줄 세워 둬요. 검색 색인, 알림, 썸네일 만들기를 여기서 꺼내 처리해요.',lesson:'mq'},
  search:{d:'글 내용을 단어 단위로 미리 쪼개 색인해 두는 검색 엔진(예: Elasticsearch)이에요. <code>LIKE \'%단어%\'</code>로는 감당 못 할 검색을 맡아요.'}
};
const STAGES=[
 {t:'서버 하나, DB 하나',les:['sql-basics','rest-status'],chips:['100','1 미만','1GB','1','약 3만 원'],
  p:['사용자 100명의 작은 커뮤니티예요. 서버 한 대와 DB 하나로 글쓰기, 목록, 댓글을 모두 처리해요.','지금은 기능을 빨리 바꾸는 게 중요해요. 다만 목록 화면에서 글마다 작성자를 따로 조회하는 N+1 쿼리는 처음부터 피해 둬요.'],
  desc:{app:{d:'글 목록, 본문, 댓글, 좋아요를 처리하는 서버예요. 목록 한 번에 쿼리가 수십 번 나가지 않게 조심해요.',lesson:'n-plus-one'}},
  nodes:['users','app','db'],links:[['users','app','req'],['app','db','req']]},
 {t:'로그인과 사진 첨부',les:['session-cookie','spring-security','cloud-basics'],chips:['1K','5','10GB','1','약 6만 원'],
  p:['회원 기능이 생기면서 세션을 별도 저장소에 둬요. 사진 첨부가 늘어나니 파일은 이미지 저장소로 옮기고 브라우저가 직접 올리게 해요.','글이 수만 개가 되자 목록이 느려져요. <code>(board_id, created_at)</code> 인덱스 하나로 목록 조회가 다시 빨라져요.'],
  nodes:['users','app','db','redis','bucket'],links:[['users','app','req'],['users','bucket','req'],['app','db','req'],['app','redis','req']]},
 {t:'서버 두 대와 CDN',les:['scale-out','zero-downtime','k8s-basics'],chips:['10K','50','100GB','2','약 30만 원'],
  p:['배포나 장애 때 게시판이 멈추지 않도록 서버를 두 대로 늘리고 로드 밸런서를 둬요. 세션을 밖에 둔 덕분에 어느 서버로 가도 로그인이 유지돼요.','사진은 CDN이 사용자 가까이에서 대신 내려줘요.'],
  nodes:['users','lb','app','db','redis','bucket','cdn'],count:{app:2},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['cdn','bucket','req'],['app','db','req'],['app','redis','req']]},
 {t:'인기 글은 기억해 두기',les:['cache-aside','redis'],chips:['100K','500','1TB','4','약 200만 원'],
  p:['인기 글 하나에 수만 명이 몰려요. 첫 페이지 목록과 인기 글 본문은 캐시에 잠깐 기억해 두고, 나머지 읽기는 읽기 복제본으로 보내요.','글쓰기는 여전히 주 DB에서만 해요. 방금 쓴 글이 복제본에 아직 없을 수 있으니, 글쓴이 본인의 화면은 주 DB에서 읽어요.'],
  nodes:['users','lb','app','db','redis','bucket','cdn','cache','replica'],count:{app:4},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['cdn','bucket','req'],['app','cache','req'],['app','redis','req'],['app','db','req'],['db','replica','write'],['app','replica','req']]},
 {t:'검색이 DB를 괴롭힐 때',les:['index','mq'],chips:['1M','3,000','10TB','10','약 1,500만 원'],
  p:['<code>LIKE \'%단어%\'</code> 검색은 인덱스를 못 써서 글이 많아질수록 DB 전체를 훑어요. 검색은 전용 검색 엔진으로 옮겨요.','새 글과 댓글이 생기면 이벤트 큐에 넣고, 검색 색인과 알림은 뒤에서 처리해요. 글쓰기 응답은 그만큼 빨라져요.'],
  nodes:['users','lb','app','db','redis','bucket','cdn','cache','replica','queue','search'],count:{app:10},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['cdn','bucket','req'],['app','cache','req'],['app','redis','req'],['app','db','req'],['db','replica','write'],['app','replica','req'],['app','queue','job'],['queue','search','job'],['app','search','req']]},
 {t:'조회수, 스팸, 그리고 샤딩',les:['redis','rate-limit','consistent-hash'],chips:['10M','3만','100TB','50+','약 1억 원'],
  p:['조회수를 볼 때마다 DB에 +1 하면 인기 글 한 행에 쓰기가 몰려요. 조회수는 Redis에 모았다가 몇 초마다 한 번에 반영해요. 스팸과 도배는 요청 제한으로 막아요.','데이터가 DB 한 대에 담기지 않으니 게시판 ID 기준으로 여러 DB에 나눠 담아요(샤딩).'],
  nodes:['users','lb','app','db','redis','bucket','cdn','cache','replica','queue','search'],count:{app:50},
  labels:{redis:'세션·조회수\n저장소',db:'DB (샤딩)'},
  desc:{redis:{d:'세션에 더해 조회수를 메모리에서 더해 두었다가 주기적으로 DB에 한 번에 반영해요.',lesson:'redis'},db:{d:'게시판 ID 같은 기준으로 여러 DB에 나눠 담아요. 한 대가 감당할 수 없는 양을 나눠 처리해요.',lesson:'consistent-hash'}},
  links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['cdn','bucket','req'],['app','cache','req'],['app','redis','req'],['app','db','req'],['db','replica','write'],['app','replica','req'],['app','queue','job'],['queue','search','job'],['app','search','req']]}
];
const CHIPS=[['사용자','users'],['초당 요청','rps'],['데이터','data'],['앱 서버','srv'],['월 비용','cost']];
