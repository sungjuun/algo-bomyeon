const UNIT='사용자';
const STOPS=['1K','10K','100K','1M','5M','10M'],USERS=['1,000명','1만 명','10만 명','100만 명','500만 명','1,000만 명'];
const N={
  users:{x:150,y:440,label:'글 쓰고 보는 사람들',k:'crowd',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'요청 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'피드 서버',sub:'글쓰기·피드 조회',k:'server',tone:'blue',icon:'server',face:1},
  feedc:{x:530,y:105,label:'피드 캐시',sub:'사람마다 글 번호 목록',k:'redis',tone:'coral',icon:'bolt',face:1},
  hot:{x:330,y:115,label:'유명인 글',sub:'볼 때 합치기',k:'store',tone:'amber',icon:'user',face:1},
  db:{x:760,y:410,label:'주 DB',sub:'글·팔로우·회원',k:'db',face:1},
  replica:{x:775,y:150,label:'읽기 복제본',sub:'조회 전용',k:'db',face:1},
  queue:{x:560,y:510,label:'새 글 이벤트\n큐',sub:'나눠 넣을 일',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:930,y:510,label:'팬아웃 워커',sub:'팔로워 피드에 넣기',k:'server',tone:'green',icon:'gear',face:1}
};
const C={
  users:{d:'친구와 관심 있는 사람을 팔로우하고, 앱을 열 때마다 새 글을 아래로 계속 내려 봐요. 글을 쓰는 사람보다 보는 사람이 훨씬 많아요.'},
  app:{d:'글을 저장하고, 피드를 열면 그 사람이 볼 글 목록을 만들어 돌려줘요.',lesson:'controller'},
  db:{d:'글, 팔로우 관계, 회원 정보의 원본이에요. 피드 캐시가 날아가도 여기서 다시 만들 수 있어요.',lesson:'sql-basics'},
  lb:{d:'요청을 여러 피드 서버에 나눠 줘요.',lesson:'scale-out'},
  replica:{d:'주 DB를 그대로 따라 쓰는 복사본이에요. 피드 조회 같은 읽기를 맡아 주 DB는 쓰기에 집중해요. 복사가 조금 늦을 수 있어요(복제 지연).',lesson:'replication'},
  feedc:{d:'사람마다 "볼 글 번호" 목록을 최신순으로 들고 있어요. <code>LPUSH feed:성준 9123</code>로 앞에 넣고 <code>LTRIM feed:성준 0 999</code>로 1,000개만 남겨요. 피드를 열면 번호만 꺼내 글 내용은 한 번에 가져와요.',lesson:'redis'},
  queue:{d:'"새 글이 올라왔다"는 이벤트를 줄 세워 둬요. 글쓴이는 저장되자마자 응답을 받고, 나눠 넣는 일은 뒤에서 해요.',lesson:'mq'},
  worker:{d:'새 글 이벤트를 꺼내 글쓴이의 팔로워 목록을 읽고, 팔로워마다 피드 캐시 앞에 글 번호를 넣어요(팬아웃).',lesson:'mq'},
  hot:{d:'팔로워가 아주 많은 사람의 최근 글만 따로 들고 있어요. 이 사람들의 글은 미리 나눠 넣지 않고, 피드를 열 때 내 피드 캐시와 합쳐서 보여 줘요.',lesson:'cache-aside'}
};
const STAGES=[
 {t:'볼 때 모으기',les:['sql-basics','join-plan','n-plus-one'],chips:['1K','5','500개','1','30ms'],
  p:['작은 서비스예요. 피드를 열면 "내가 팔로우한 사람들의 글을 최신순으로 20개"를 DB에서 바로 꺼내요. 팔로우 테이블과 글 테이블을 조인하고, 글에는 (작성자, 작성 시각) 인덱스를 걸어요.','글마다 작성자 이름과 좋아요 수를 따로 조회하면 글 20개에 쿼리 41번이 나가요(N+1). 조인이나 한 번에 묶어 가져오기로 쿼리 수를 고정해요.'],
  nodes:['users','app','db'],links:[['users','app','req'],['app','db','req']]},
 {t:'읽기가 쓰기의 백 배: 복제본',les:['replication','scale-out'],chips:['10K','100','5,000개','2','80ms'],
  p:['사람들은 글을 한 번 쓰고 피드는 수십 번 새로고침해요. 읽기가 쓰기보다 백 배쯤 많아요. 피드 조회는 <b>읽기 복제본</b>으로 보내고 주 DB는 쓰기에 집중시켜요.','복제는 조금 늦을 수 있어서, 방금 글을 쓴 성준이 피드를 열면 자기 글이 안 보일 수 있어요. 글을 쓴 직후 잠깐은 그 사람의 조회를 주 DB로 보내요.'],
  nodes:['users','app','db','replica'],count:{app:2},links:[['users','app','req'],['app','db','write'],['db','replica','write'],['app','replica','req']]},
 {t:'글 쓸 때 미리 나눠 넣기',les:['redis','mq','big-o'],chips:['100K','2,000','5만 개','4','5ms'],
  p:['팔로우가 수백 명이 되자 "볼 때 모으기" 쿼리가 수백 명의 글을 훑고 정렬해야 해서 느려져요. 그래서 거꾸로, <b>글을 쓸 때</b> 팔로워들의 피드에 미리 넣어 둬요(쓰기 시 팬아웃).','글을 저장하면 이벤트를 큐에 넣고 바로 응답해요. 팬아웃 워커가 팔로워마다 피드 캐시에 글 번호를 넣어요. 피드를 열 때는 정렬도 조인도 없이 내 목록에서 20개만 꺼내면 돼요.'],
  nodes:['users','lb','app','db','replica','feedc','queue','worker'],count:{app:4},
  links:[['users','lb','req'],['lb','app','req'],['app','feedc','req'],['app','db','write'],['db','replica','write'],['app','replica','req'],['app','queue','job'],['queue','worker','job'],['worker','feedc','write']]},
 {t:'유명인은 예외로',les:['cache-aside','big-o','mq'],chips:['1M','2만','50만 개','10','8ms'],
  p:['팔로워가 300만 명인 사람이 글을 쓰면 팬아웃 한 번에 300만 번을 써야 해요. 워커가 몇 분 동안 그 일만 하느라 다른 사람들의 새 글까지 늦게 퍼져요.','팔로워가 많은 사람(예: 1만 명 이상)은 <b>미리 나눠 넣지 않아요</b>. 그 사람들의 최근 글은 따로 캐시해 두고, 피드를 열 때 내 피드 캐시와 합쳐 시간순으로 섞어요. 쓸 때 나누기와 볼 때 모으기를 섞은 방식이에요.'],
  nodes:['users','lb','app','db','replica','feedc','queue','worker','hot'],count:{app:10},
  links:[['users','lb','req'],['lb','app','req'],['app','feedc','req'],['app','hot','req'],['app','db','write'],['db','replica','write'],['app','replica','req'],['app','queue','job'],['queue','worker','job'],['worker','feedc','write']]},
 {t:'무한 스크롤은 커서로',les:['join-plan','rest-status','redis'],chips:['5M','10만','300만 개','20','8ms'],
  p:['피드를 아래로 계속 내리면 다음 20개를 가져와요. <code>OFFSET 200</code> 방식은 뒤로 갈수록 느리고, 그사이 새 글이 앞에 끼면 <b>같은 글이 두 번</b> 보이거나 건너뛰어요.','"마지막으로 본 글 번호 다음부터"를 뜻하는 <b>커서</b>를 응답에 넣어 주고, 다음 요청은 <code>?cursor=9123</code>으로 이어 받아요. 피드 캐시는 사용자 번호로 나눠 Redis 여러 대에 두고, 1,000개보다 오래된 글은 DB에서 커서로 이어 읽어요.'],
  nodes:['users','lb','app','db','replica','feedc','queue','worker','hot'],count:{app:20,feedc:3,replica:2},labels:{feedc:'피드 캐시\n사용자별 나눔'},
  links:[['users','lb','req'],['lb','app','req'],['app','feedc','req'],['app','hot','req'],['app','db','write'],['db','replica','write'],['app','replica','req'],['app','queue','job'],['queue','worker','job'],['worker','feedc','write']]},
 {t:'안 오는 사람에겐 나중에',les:['mq','monitoring','resilience'],chips:['10M','30만','1,000만 개','40','8ms'],
  p:['가입자 1,000만 명 중 한 달에 한 번도 안 들어오는 사람이 절반이에요. 이들에게도 팬아웃하면 아무도 안 볼 피드에 메모리와 시간을 써요.','팬아웃은 <b>최근 30일 안에 들어온 사람</b>에게만 해요. 오랜만에 들어온 사람은 그때 DB에서 피드를 한 번 만들어 캐시에 넣어요. 팬아웃 워커가 밀리는 정도(큐 길이, 글이 퍼지기까지 걸린 시간)는 대시보드로 계속 봐요.'],
  nodes:['users','lb','app','db','replica','feedc','queue','worker','hot'],count:{app:40,feedc:6,replica:3,worker:8},labels:{feedc:'피드 캐시\n활성 사용자만'},
  desc:{worker:{d:'팔로워 중 최근 30일 안에 들어온 사람에게만 넣어요. 워커를 여러 대로 늘리고, 팔로워 목록을 나눠 맡아 한 사람의 글이 몇 초 안에 퍼지게 해요.',lesson:'mq'}},
  links:[['users','lb','req'],['lb','app','req'],['app','feedc','req'],['app','hot','req'],['app','db','write'],['db','replica','write'],['app','replica','req'],['app','queue','job'],['queue','worker','job'],['worker','feedc','write']]}
];
const CHIPS=[['사용자','users'],['초당 피드 조회','rps'],['하루 새 글','data'],['피드 서버','srv'],['피드 열기','cost']];
