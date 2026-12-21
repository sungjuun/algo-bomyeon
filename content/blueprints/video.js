const UNIT='시청자';
const STOPS=['100','1K','10K','100K','1M','10M'],USERS=['100명','1,000명','1만 명','10만 명','100만 명','1,000만 명'];
const N={
  users:{x:150,y:440,label:'보는 사람과 올리는 사람',k:'crowd',face:1},
  cdn:{x:-25,y:620,label:'CDN',sub:'영상 조각 배달',k:'server',tone:'green',icon:'globe',face:1},
  bucket:{x:330,y:115,label:'원본\n저장소',sub:'업로드 원본',k:'server',tone:'cream',icon:'image',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'요청 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'API 서버',sub:'목록·재생 정보',k:'server',tone:'blue',icon:'server',face:1},
  redis:{x:530,y:105,label:'시청 기록',sub:'이어보기 위치',k:'store',tone:'amber',icon:'key',face:1},
  cache:{x:775,y:150,label:'메타데이터\n캐시',sub:'제목·썸네일',k:'redis',tone:'coral',icon:'bolt',face:1},
  db:{x:760,y:410,label:'메타 DB',sub:'영상·회원·댓글',k:'db',face:1},
  out:{x:170,y:730,label:'변환본\n저장소',sub:'화질별 조각',k:'server',tone:'lav',icon:'image',face:1},
  queue:{x:560,y:510,label:'인코딩 큐',sub:'변환 대기',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:365,y:620,label:'인코딩\n워커',sub:'화질별 변환',k:'server',tone:'orange',icon:'gear',face:1}
};
const C={
  users:{d:'영상을 보는 사람과 올리는 사람이에요. 보는 쪽이 압도적으로 많고, 한 사람이 내려받는 데이터 양이 아주 커요.'},
  app:{d:'영상 목록, 재생에 필요한 주소, 댓글을 다루는 서버예요. 영상 파일 자체는 이 서버를 거치지 않게 하는 게 핵심이에요.',lesson:'http-flow'},
  db:{d:'영상 제목, 길이, 업로더, 댓글 같은 메타데이터만 저장해요. 영상 파일은 DB에 넣지 않아요.',lesson:'index'},
  bucket:{d:'업로드된 원본 영상을 보관하는 오브젝트 스토리지예요. 원본은 크고 거의 다시 읽히지 않아요.',lesson:'cloud-basics'},
  lb:{d:'API 요청을 여러 서버에 나눠 줘요.',lesson:'scale-out'},
  cdn:{d:'전 세계 곳곳의 서버에 영상 조각 사본을 두고 가까운 곳에서 보내줘요. 스트리밍 서비스 트래픽의 대부분을 CDN이 처리해요.',lesson:'cloud-basics'},
  out:{d:'인코딩된 영상을 화질별(1080p, 720p, 480p…)로, 몇 초 단위 조각으로 나눠 보관해요. 플레이어는 조각 목록을 받아 차례로 내려받아요.'},
  queue:{d:'업로드가 끝난 영상을 변환 대기 줄에 세워요. 업로드한 사람은 변환이 끝날 때까지 화면 앞에서 기다리지 않아요.',lesson:'mq'},
  worker:{d:'원본을 화질별로 변환하고 조각으로 자르는 서버예요. CPU를 아주 많이 쓰고, 영상이 몰리면 워커 수만 늘리면 돼요.',lesson:'mq'},
  redis:{d:'"어디까지 봤는지"를 몇 초마다 기록해요. 다른 기기에서 열어도 이어서 볼 수 있어요.',lesson:'redis'},
  cache:{d:'홈 화면 목록, 영상 제목과 썸네일 주소처럼 자주 보는 정보를 메모리에 기억해 둬요.',lesson:'cache-aside'}
};
const STAGES=[
 {t:'서버가 파일을 직접 보내요',les:['http-flow','cloud-basics'],chips:['100','5','100GB','1','약 5만 원'],
  p:['시청자 100명. 업로드된 영상을 저장소에 두고 API 서버가 파일을 읽어 그대로 내려줘요.','문제는 대역폭이에요. 1GB 영상을 10명이 동시에 보면 서버 네트워크가 꽉 차서 목록 화면 같은 다른 요청까지 느려져요.'],
  nodes:['users','app','db','bucket'],links:[['users','app','req'],['app','db','req'],['app','bucket','req']]},
 {t:'화질별로 쪼개 두기',les:['mq','cloud-basics'],chips:['1K','50','1TB','1','약 20만 원'],
  p:['원본 그대로 보내면 느린 인터넷에서는 끊기고, 휴대폰에는 너무 커요. 업로드가 끝나면 인코딩 큐에 넣고, 워커가 여러 화질로 변환해 몇 초 단위 조각으로 잘라 둬요.','플레이어는 네트워크 속도에 맞춰 조각마다 화질을 바꿔 받아요(적응형 스트리밍, HLS). 그래서 속도가 떨어지면 화질이 잠깐 낮아지고 멈추지는 않아요.'],
  nodes:['users','app','db','bucket','out','queue','worker'],links:[['users','app','req'],['app','db','req'],['users','bucket','write'],['app','queue','job'],['queue','worker','job'],['worker','out','write'],['users','out','req']]},
 {t:'영상은 CDN이 배달',les:['cloud-basics','cache-aside','http2-3'],chips:['10K','500','10TB','2','약 150만 원'],
  p:['영상 조각을 CDN에 맡겨요. 사용자와 가까운 CDN 서버가 사본을 가지고 있다가 대신 보내주니, 원본 저장소와 API 서버는 영상 전송에서 완전히 빠져요.','API 서버는 두 대로 늘리고 로드 밸런서를 둬요. 이 서비스에서 비용의 대부분은 이제 서버가 아니라 데이터 전송이에요.'],
  nodes:['users','lb','app','db','bucket','out','queue','worker','cdn'],count:{app:2},links:[['users','lb','req'],['lb','app','req'],['app','db','req'],['users','bucket','write'],['app','queue','job'],['queue','worker','job'],['worker','out','write'],['users','cdn','req'],['cdn','out','req']]},
 {t:'이어보기와 홈 화면',les:['redis','index'],chips:['100K','5,000','100TB','6','약 1,500만 원'],
  p:['"어디까지 봤는지"를 몇 초마다 저장해야 해요. 이 작은 쓰기가 DB에 쏟아지지 않도록 메모리 저장소(Redis)에 기록해요.','홈 화면 목록과 영상 정보는 모두가 같은 걸 보니 캐시에 기억해 둬요.'],
  nodes:['users','lb','app','db','bucket','out','queue','worker','cdn','redis','cache'],count:{app:6},links:[['users','lb','req'],['lb','app','req'],['app','cache','req'],['app','redis','write'],['app','db','req'],['users','bucket','write'],['app','queue','job'],['queue','worker','job'],['worker','out','write'],['users','cdn','req'],['cdn','out','req']]},
 {t:'인코딩과 저장 비용',les:['mq','monitoring'],chips:['1M','5만','2PB','20','약 2억 원'],
  p:['하루 업로드가 수만 개가 되면 인코딩 워커가 가장 큰 서버 비용이 돼요. 워커는 큐 길이에 맞춰 자동으로 늘었다 줄게 하고, 저렴한 스팟 서버를 써요.','몇 년 동안 아무도 안 본 영상의 화질별 사본을 모두 비싼 저장소에 둘 필요는 없어요. 오래된 영상은 저렴한 보관용 저장소로 옮겨요.'],
  nodes:['users','lb','app','db','bucket','out','queue','worker','cdn','redis','cache'],count:{app:20,worker:40},
  desc:{worker:{d:'큐 길이를 보고 자동으로 늘었다 줄어요. 일이 끝나면 꺼도 되니 저렴한 서버로 충분해요.',lesson:'monitoring'}},
  links:[['users','lb','req'],['lb','app','req'],['app','cache','req'],['app','redis','write'],['app','db','req'],['users','bucket','write'],['app','queue','job'],['queue','worker','job'],['worker','out','write'],['users','cdn','req'],['cdn','out','req']]},
 {t:'전 세계 시청자',les:['scale-out','k8s-basics','incident-response'],chips:['10M','50만','30PB','100+','약 30억 원'],
  p:['시청자가 전 세계에 퍼지면 여러 지역에 서버와 CDN을 두고, 가장 가까운 곳으로 연결해요. 인기 영상은 공개 직후 CDN에 미리 올려 둬요.','조회수 같은 숫자는 매번 DB에 쓰지 않고 이벤트로 모아 일정 간격으로 집계해요.'],
  nodes:['users','lb','app','db','bucket','out','queue','worker','cdn','redis','cache'],count:{app:100,worker:200},
  labels:{db:'메타 DB\n(지역별)'},
  links:[['users','lb','req'],['lb','app','req'],['app','cache','req'],['app','redis','write'],['app','db','req'],['users','bucket','write'],['app','queue','job'],['queue','worker','job'],['worker','out','write'],['users','cdn','req'],['cdn','out','req']]}
];
const CHIPS=[['시청자','users'],['초당 요청','rps'],['저장 용량','data'],['API 서버','srv'],['월 비용','cost']];
