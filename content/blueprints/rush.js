const UNIT='동시 접속';
const STOPS=['1K','10K','50K','100K','500K','1M'],USERS=['1,000명','1만 명','5만 명','10만 명','50만 명','100만 명'];
const N={
  users:{x:150,y:440,label:'버튼을 누르는 사람들',k:'crowd',face:1},
  cdn:{x:185,y:245,label:'CDN',sub:'이벤트 페이지',k:'server',tone:'green',icon:'globe',face:1},
  gate:{x:330,y:115,label:'요청 제한',sub:'초당 허용량',k:'server',tone:'red',icon:'shield',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'요청 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'이벤트 서버',sub:'신청 처리',k:'server',tone:'blue',icon:'server',face:1},
  wait:{x:530,y:105,label:'대기열',sub:'입장 순번',k:'store',tone:'lav',icon:'queue',face:1},
  stock:{x:775,y:150,label:'재고\n카운터',sub:'Redis',k:'redis',tone:'amber',icon:'bolt',face:1},
  db:{x:760,y:410,label:'주 DB',sub:'당첨·주문',k:'db',face:1},
  dedupe:{x:865,y:270,label:'중복\n체크',sub:'멱등 키',k:'store',tone:'cream',icon:'key',face:1},
  queue:{x:560,y:510,label:'당첨 큐',sub:'뒤처리 줄',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:930,y:510,label:'워커',sub:'DB 기록·알림',k:'server',tone:'green',icon:'gear',face:1}
};
const C={
  users:{d:'이벤트 시작 시각만 기다리던 사람들이에요. 평소엔 조용하다가 정각에 한꺼번에 몰리는 게 이 서비스의 특징이에요.'},
  app:{d:'신청을 받아 재고를 확인하고 당첨을 결정해요. 순간 요청이 평소의 수백 배가 돼요.',lesson:'seonchaksun'},
  db:{d:'당첨과 주문을 기록하는 관계형 DB예요. 처음엔 재고도 여기서 관리하지만, 모두가 같은 행을 수정하려 해서 금방 병목이 돼요.',lesson:'locks'},
  lb:{d:'요청을 여러 이벤트 서버에 나눠 줘요. 응답하지 않는 서버는 빼요.',lesson:'scale-out'},
  cdn:{d:'이벤트 페이지와 이미지를 사용자 가까이에서 내려줘요. 새로고침 폭탄이 서버까지 오지 않게 막아 줘요.',lesson:'cloud-basics'},
  stock:{d:'남은 재고 숫자를 메모리에 두고 Lua 스크립트로 "확인하고 차감"을 한 번에 실행해요. 동시에 눌러도 정원을 넘지 않아요.',lesson:'redis-lua'},
  dedupe:{d:'같은 사람이 여러 번 누르거나 네트워크가 재전송해도 한 번만 처리되게, 요청마다 고유한 키를 기록해 둬요.',lesson:'dedupe'},
  queue:{d:'당첨 확정 뒤의 일(주문 저장, 알림)을 줄 세워 두는 곳이에요. 사용자는 기록이 끝날 때까지 기다리지 않아요.',lesson:'mq'},
  worker:{d:'큐에서 당첨 건을 꺼내 DB에 차분히 기록해요. DB가 감당할 속도로만 써요.',lesson:'mq'},
  wait:{d:'서버가 감당할 만큼만 들여보내고 나머지는 순번표를 받고 기다리게 해요. 화면에 "앞에 3,214명"처럼 보여줘요.'},
  gate:{d:'한 사람(또는 IP)이 초당 보낼 수 있는 요청 수를 제한해요. 매크로와 새로고침 폭주를 입구에서 걸러요.',lesson:'rate-limit'}
};
const STAGES=[
 {t:'DB 하나로 재고 관리',les:['locks','transactional'],chips:['1K','200','100개','1','보통'],
  p:['사용자 1,000명, 재고 100개짜리 작은 이벤트예요. 서버 한 대가 신청을 받고 DB의 재고 행을 차감해요.','동시에 누른 두 사람이 같은 재고를 읽고 둘 다 차감하면 초과 판매가 생겨요. 이 단계에선 <code>SELECT … FOR UPDATE</code> 같은 행 잠금이나 조건부 UPDATE로 한 명씩 처리하면 충분해요.'],
  nodes:['users','app','db'],links:[['users','app','req'],['app','db','req']]},
 {t:'서버를 늘리고, 페이지는 CDN으로',les:['scale-out','cloud-basics'],chips:['10K','2,000','1,000개','3','높음'],
  p:['요청이 열 배가 되자 서버를 세 대로 늘리고 앞에 로드 밸런서를 둬요. 사람들이 정각 직전에 새로고침을 연타하니 이벤트 페이지는 CDN이 대신 내려줘요.','그런데 서버를 늘려도 모든 요청이 결국 <b>DB의 같은 재고 행 하나</b>를 기다려요. 잠금 대기가 길어지고 커넥션 풀이 바닥나기 시작해요.'],
  nodes:['users','lb','app','db','cdn'],count:{app:3},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['app','db','req']],
  desc:{db:{d:'모든 서버가 같은 재고 행을 잠그려고 줄을 서요. 서버를 늘려도 이 한 줄은 빨라지지 않아요.',lesson:'conn-pool'}}},
 {t:'재고는 메모리에서 원자적으로',les:['redis-lua','atomic-mvcc'],chips:['50K','1만','1,000개','6','안정'],
  p:['재고 숫자를 Redis로 옮겨요. Lua 스크립트가 "남았나 확인하고 1 빼기"를 한 덩어리로 실행하니, 수만 명이 동시에 눌러도 정확히 재고만큼만 성공해요.','DB는 당첨이 확정된 사람만 기록하면 되니 부담이 확 줄어요. 실패한 대다수는 DB까지 오지도 않아요.'],
  nodes:['users','lb','app','db','cdn','stock'],count:{app:6},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['app','stock','req'],['app','db','write']]},
 {t:'두 번 누른 사람, 늦게 쓰는 DB',les:['dedupe','mq'],chips:['100K','3만','1,000개','10','안정'],
  p:['같은 사람이 버튼을 여러 번 누르거나 응답이 늦어 재시도하면 한 사람이 두 개를 가져가요. 요청마다 멱등 키를 붙여 이미 처리한 요청은 같은 결과만 돌려줘요.','당첨 기록은 큐에 넣고 워커가 DB에 천천히 써요. 사용자는 "당첨!" 응답을 바로 받고, DB는 자기 속도로 일해요.'],
  nodes:['users','lb','app','db','cdn','stock','dedupe','queue','worker'],count:{app:10},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['app','dedupe','req'],['app','stock','req'],['app','queue','job'],['queue','worker','job'],['worker','db','write']]},
 {t:'문 앞에 줄 세우기',les:['rate-limit','seonchaksun','k6'],chips:['500K','15만','1,000개','20','안정'],
  p:['50만 명이 동시에 들어오면 서버를 아무리 늘려도 감당이 어려워요. 대기열이 순번표를 나눠 주고, 서버가 처리할 수 있는 만큼만 차례로 들여보내요.','입구에서는 요청 제한이 같은 사람의 과도한 요청과 매크로를 걸러요. 서버에 도착하는 요청은 "줄을 서서 차례가 된 사람"뿐이에요.'],
  nodes:['users','lb','app','db','cdn','stock','dedupe','queue','worker','wait','gate'],count:{app:20},links:[['users','cdn','req'],['users','gate','req'],['gate','wait','req'],['wait','lb','req'],['lb','app','req'],['app','dedupe','req'],['app','stock','req'],['app','queue','job'],['queue','worker','job'],['worker','db','write']]},
 {t:'정각 전에 미리 대비',les:['monitoring','incident-response'],chips:['1M','30만','1만 개','40','안정'],
  p:['100만 명 이벤트는 당일에 대응하면 늦어요. 시작 30분 전에 서버를 미리 늘려 두고, 같은 규모로 k6 부하 테스트를 리허설해 병목을 미리 찾아요.','당일에는 대시보드로 대기열 길이, 재고 감소 속도, 오류율을 지켜보고, 문제가 생기면 대기열 입장 속도를 줄여 시스템을 보호해요.'],
  nodes:['users','lb','app','db','cdn','stock','dedupe','queue','worker','wait','gate'],count:{app:40},
  desc:{app:{d:'시작 전에 미리 40대로 늘려 둬요. 자동 증설은 몇 분이 걸려서, 몇 초 만에 몰리는 트래픽엔 늦어요.',lesson:'k6'},wait:{d:'입장 속도를 조절하는 밸브예요. 서버가 힘들어하면 들여보내는 속도를 낮춰요.',lesson:'monitoring'}},
  links:[['users','cdn','req'],['users','gate','req'],['gate','wait','req'],['wait','lb','req'],['lb','app','req'],['app','dedupe','req'],['app','stock','req'],['app','queue','job'],['queue','worker','job'],['worker','db','write']]}
];
const CHIPS=[['동시 접속','users'],['초당 요청','rps'],['재고','data'],['앱 서버','srv'],['DB 부하','cost']];
