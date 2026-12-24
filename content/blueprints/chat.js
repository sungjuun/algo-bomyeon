const UNIT='동시 접속';
const STOPS=['100','1K','10K','100K','1M','10M'],USERS=['100명','1,000명','1만 명','10만 명','100만 명','1,000만 명'];
const N={
  users:{x:150,y:440,label:'대화하는 사람들',k:'crowd',face:1},
  cdn:{x:185,y:245,label:'CDN',sub:'사진·파일 배달',k:'server',tone:'green',icon:'globe',face:1},
  bucket:{x:330,y:115,label:'파일\n저장소',sub:'사진·첨부',k:'server',tone:'cream',icon:'image',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'연결 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'채팅 서버',sub:'웹소켓 연결',k:'server',tone:'blue',icon:'chat',face:1},
  presence:{x:530,y:105,label:'접속 상태',sub:'누가 어느 서버에',k:'store',tone:'amber',icon:'key',face:1},
  broker:{x:775,y:150,label:'메시지\n브로커',sub:'Pub/Sub',k:'redis',tone:'coral',icon:'bolt',face:1},
  db:{x:760,y:410,label:'메시지 DB',sub:'대화 기록',k:'db',face:1},
  api:{x:865,y:270,label:'API 서버',sub:'방 목록·지난 대화',k:'server',tone:'green',icon:'api',face:1},
  queue:{x:560,y:510,label:'알림 큐',sub:'오프라인 사용자',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:930,y:510,label:'푸시 워커',sub:'앱 알림 발송',k:'server',tone:'green',icon:'gear',face:1}
};
const C={
  users:{d:'앱을 켜 둔 사람들이에요. 요청을 보내고 끝나는 게 아니라 연결을 계속 열어 둔 채로 있어요. 그래서 "동시 접속 수"가 핵심 숫자예요.'},
  app:{d:'사용자와 웹소켓 연결을 열어 두고, 메시지가 오면 같은 방 사람들에게 바로 밀어줘요. 매번 "새 메시지 있어?"라고 묻는 폴링보다 훨씬 가벼워요.',lesson:['websocket','http-flow']},
  db:{d:'모든 메시지를 시간 순서대로 저장해요. 지난 대화를 불러올 때는 <code>(방 ID, 보낸 시각)</code> 인덱스가 핵심이에요.',lesson:'index'},
  lb:{d:'새 연결을 여러 채팅 서버에 나눠 줘요. 웹소켓은 한 번 연결되면 오래 유지되니, 연결 수 기준으로 고르게 나눠요.',lesson:'scale-out'},
  bucket:{d:'사진과 파일을 따로 보관해요. 채팅 서버는 파일 주소만 메시지로 전달해요.',lesson:'cloud-basics'},
  cdn:{d:'사진과 파일을 사용자 가까이에서 내려줘요.',lesson:'cloud-basics'},
  presence:{d:'사용자가 지금 접속 중인지, 어느 채팅 서버에 연결돼 있는지 기록해요. 연결이 끊기면 몇 초 뒤 사라지도록 만료 시간을 둬요.',lesson:'redis'},
  broker:{d:'서버 1에 연결된 사람이 보낸 메시지를 서버 2에 연결된 사람에게 전달해 주는 중계소예요. 방마다 채널을 두고 구독한 서버에 뿌려요.',lesson:'redis'},
  api:{d:'방 목록, 프로필, 지난 대화 불러오기처럼 "물어보고 답하는" 일은 일반 API 서버가 맡아요. 채팅 서버는 실시간 전달에만 집중해요.',lesson:'rest-status'},
  queue:{d:'앱을 꺼 둔 사람에게 보낼 알림을 줄 세워 둬요.',lesson:'mq'},
  worker:{d:'큐에서 알림을 꺼내 휴대폰 푸시로 보내요. 같은 알림이 두 번 가지 않게 메시지 ID로 확인해요.',lesson:'dedupe'}
};
const STAGES=[
 {t:'서버 하나에 모두 연결',les:['websocket','tcp-udp'],chips:['100','10','1GB','1','약 3만 원'],
  p:['동시 접속 100명. 모두가 채팅 서버 한 대에 웹소켓으로 연결돼 있으니, 메시지가 오면 같은 서버 안에서 바로 방 사람들에게 보내면 끝이에요.','메시지는 DB에 저장해서 나중에 들어온 사람도 지난 대화를 볼 수 있게 해요.'],
  nodes:['users','app','db'],links:[['users','app','req'],['app','db','write']]},
 {t:'사진 보내기와 지난 대화',les:['cloud-basics','index'],chips:['1K','100','20GB','1','약 6만 원'],
  p:['사진과 파일은 파일 저장소에 따로 올리고, 메시지에는 주소만 담아요. CDN이 사용자 가까이에서 내려줘요.','메시지가 수백만 건이 되면 지난 대화 불러오기가 느려져요. <code>(방 ID, 보낸 시각)</code> 인덱스로 "이 방의 최근 50개"를 빠르게 찾아요.'],
  nodes:['users','app','db','bucket','cdn'],links:[['users','app','req'],['users','cdn','req'],['cdn','bucket','req'],['app','db','write']]},
 {t:'서버가 둘이면 메시지는 어떻게?',les:['scale-out','redis','websocket'],chips:['10K','1,000','200GB','3','약 40만 원'],
  p:['서버를 여러 대로 늘렸더니 문제가 생겨요. 성준은 서버 1에, 친구는 서버 2에 연결돼 있어서 서버 1이 받은 메시지를 친구에게 직접 보낼 수 없어요.','메시지 브로커(Pub/Sub)를 둬요. 서버 1이 방 채널에 메시지를 발행하면, 그 방을 구독 중인 모든 서버가 받아 자기에게 연결된 사람에게 전달해요. 누가 접속 중인지는 접속 상태 저장소에 기록해요.'],
  nodes:['users','lb','app','db','bucket','cdn','presence','broker'],count:{app:3},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['cdn','bucket','req'],['app','broker','job'],['app','presence','req'],['app','db','write']]},
 {t:'꺼진 앱에도 알림을',les:['mq','dedupe'],chips:['100K','1만','2TB','10','약 300만 원'],
  p:['앱을 꺼 둔 사람은 웹소켓 연결이 없어요. 접속 상태에 없는 사람에게 온 메시지는 알림 큐에 넣고, 푸시 워커가 휴대폰 알림으로 보내요.','방 목록, 프로필, 지난 대화 같은 "물어보고 답하는" 요청은 API 서버로 분리해요. 채팅 서버는 연결 유지와 실시간 전달에만 집중해요.'],
  nodes:['users','lb','app','db','bucket','cdn','presence','broker','api','queue','worker'],count:{app:10},links:[['users','lb','req'],['lb','app','req'],['lb','api','req'],['users','cdn','req'],['cdn','bucket','req'],['app','broker','job'],['app','presence','req'],['app','db','write'],['api','db','req'],['app','queue','job'],['queue','worker','job']]},
 {t:'초당 10만 개의 메시지',les:['nosql','consistent-hash'],chips:['1M','10만','30TB','60','약 3,000만 원'],
  p:['메시지 쓰기가 초당 수만 건이 되면 관계형 DB 한 대로는 버티기 어려워요. 쓰기에 강한 분산 저장소(예: Cassandra)로 옮기고 방 ID 기준으로 나눠 담아요.','같은 방의 메시지 순서가 뒤섞이지 않도록 방마다 순번을 매겨요. 클라이언트는 순번으로 빠진 메시지를 알아채고 다시 받아요.'],
  nodes:['users','lb','app','db','bucket','cdn','presence','broker','api','queue','worker'],count:{app:60},
  labels:{db:'메시지 DB\n(분산)'},desc:{db:{d:'방 ID 기준으로 여러 노드에 나눠 저장해요. 같은 방의 메시지는 한곳에 모여 있어 순서대로 읽기 쉬워요.',lesson:'nosql'}},
  links:[['users','lb','req'],['lb','app','req'],['lb','api','req'],['users','cdn','req'],['cdn','bucket','req'],['app','broker','job'],['app','presence','req'],['app','db','write'],['api','db','req'],['app','queue','job'],['queue','worker','job']]},
 {t:'끊겨도 다시 이어지게',les:['zero-downtime','resilience'],chips:['10M','100만','300TB','400+','약 3억 원'],
  p:['연결이 수백만 개면 서버를 배포할 때마다 연결이 한꺼번에 끊겨요. 서버를 조금씩 교체하고, 클라이언트는 잠깐 기다렸다(무작위 지연) 다시 연결해 한꺼번에 몰리지 않게 해요.','주기적인 하트비트로 죽은 연결을 정리하고, 브로커와 접속 상태 저장소도 여러 대로 나눠 운영해요.'],
  nodes:['users','lb','app','db','bucket','cdn','presence','broker','api','queue','worker'],count:{app:400},
  labels:{db:'메시지 DB\n(분산)',broker:'메시지\n브로커 (클러스터)'},
  desc:{app:{d:'수백 대의 채팅 서버가 연결을 나눠 들고 있어요. 배포는 한 번에 몇 대씩, 연결을 넘겨 가며 진행해요.',lesson:'zero-downtime'}},
  links:[['users','lb','req'],['lb','app','req'],['lb','api','req'],['users','cdn','req'],['cdn','bucket','req'],['app','broker','job'],['app','presence','req'],['app','db','write'],['api','db','req'],['app','queue','job'],['queue','worker','job']]}
];
const CHIPS=[['동시 접속','users'],['초당 메시지','rps'],['데이터','data'],['채팅 서버','srv'],['월 비용','cost']];
