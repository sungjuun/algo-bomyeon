const UNIT='사용자';
const STOPS=['1K','10K','100K','1M','5M','10M'],USERS=['1,000명','1만 명','10만 명','100만 명','500만 명','1,000만 명'];
const N={
  users:{x:150,y:440,label:'주문하고 알림 받는 사람들',k:'crowd',face:1},
  live:{x:185,y:245,label:'실시간 연결',sub:'앱 안 알림함',k:'server',tone:'lav',icon:'chat',face:1},
  order:{x:370,y:395,label:'주문 서비스',sub:'알림을 부탁하는 쪽',k:'server',tone:'orange',icon:'store',face:1},
  app:{x:560,y:290,label:'알림 서버',sub:'받을 사람·채널 고르기',k:'server',tone:'blue',icon:'server',face:1},
  pref:{x:530,y:105,label:'수신 설정',sub:'채널·방해 금지 시간',k:'store',tone:'amber',icon:'gear',face:1},
  sent:{x:930,y:320,label:'보낸 기록',sub:'중복 방지 키',k:'redis',tone:'coral',icon:'key',face:1},
  db:{x:760,y:410,label:'주 DB',sub:'알림 내역·문구 틀',k:'db',face:1},
  prov:{x:1125,y:400,label:'외부 발송사',sub:'푸시·메일·문자',k:'server',tone:'kakao',icon:'api',face:1},
  queue:{x:560,y:510,label:'발송 큐',sub:'보낼 알림 줄',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:930,y:510,label:'발송 워커',sub:'보내고 다시 시도',k:'server',tone:'green',icon:'gear',face:1}
};
const C={
  users:{d:'주문하고, 결제 완료·배송 시작 알림을 기다리는 사람들이에요. 같은 알림이 두 번 오거나 새벽에 광고가 오면 바로 알림을 꺼 버려요.'},
  order:{d:'주문, 결제, 배송처럼 알림이 필요한 일이 생기는 서비스예요. "성준에게 주문 완료 알림"을 부탁만 하고 어떻게 보낼지는 알림 서버에 맡겨요.',lesson:'client-server'},
  app:{d:'알림 요청을 받아 받을 사람, 채널(푸시·메일·문자), 문구를 정하고 발송 큐에 넣어요.',lesson:'controller'},
  db:{d:'보낸 알림 내역과 문구 틀(템플릿)을 저장해요. "언제 무엇을 보냈는지"를 나중에 찾아볼 수 있어야 해요.',lesson:'sql-basics'},
  prov:{d:'실제로 휴대폰과 메일함까지 배달해 주는 외부 서비스예요(푸시는 FCM·APNs, 메일, 문자). 초당 보낼 수 있는 양이 정해져 있고, 가끔 느려지거나 실패해요.',lesson:'resilience'},
  queue:{d:'보낼 알림을 줄 세워 둬요. 발송사가 느려도 주문 서비스는 기다리지 않고, 몰려도 알림은 쌓일 뿐 사라지지 않아요.',lesson:'mq'},
  worker:{d:'큐에서 알림을 꺼내 발송사에 보내요. 실패하면 간격을 늘려 가며 다시 시도하고, 끝내 실패한 알림은 따로 모아 둬요.',lesson:'mq'},
  sent:{d:'"이 알림 ID를 이 채널로 보냈음"을 기록해요. 워커가 보낸 직후 죽어 같은 알림을 다시 꺼내도, 기록이 있으면 보내지 않고 넘어가요.',lesson:'dedupe'},
  pref:{d:'사람마다 받을 채널과 끈 알림 종류, 방해 금지 시간을 들고 있어요. 자주 읽으니 캐시에 두고 바뀔 때만 DB에 써요.',lesson:'redis'},
  live:{d:'앱을 켜 둔 사람에게는 웹소켓으로 앱 안 알림함에 바로 띄워요. 푸시보다 빠르고 비용이 들지 않아요.',lesson:'websocket'}
};
const STAGES=[
 {t:'주문하면 바로 보내기',les:['transactional','client-server','controller'],chips:['1K','1','1천 개','없음','3초'],
  p:['작은 서비스예요. 주문이 끝나면 주문 서비스가 알림 서버를 부르고, 알림 서버가 그 자리에서 메일을 보내요.','알림은 <b>주문 트랜잭션이 커밋된 뒤</b>에 보내요. 트랜잭션 안에서 보냈는데 주문이 롤백되면 "주문 완료" 메일만 남아요. 대신 이 구조에선 메일 발송이 3초 걸리면 주문 응답도 3초 늦어져요.'],
  nodes:['users','order','app','db','prov'],links:[['users','order','req'],['order','app','req'],['app','db','write'],['app','prov','req']]},
 {t:'발송사가 느리면: 큐에 넣고 바로 응답',les:['mq','resilience'],chips:['10K','20','5만 개','1','2초'],
  p:['발송사가 느려지자 주문까지 느려졌어요. 알림 서버는 알림을 <b>발송 큐</b>에 넣고 바로 "접수됨"이라고 답해요. 실제 발송은 발송 워커가 뒤에서 해요.','이제 발송사가 몇 분 멈춰도 주문은 정상이고, 알림은 큐에 쌓여 있다가 발송사가 살아나면 나가요.'],
  nodes:['users','order','app','db','prov','queue','worker'],links:[['users','order','req'],['order','app','req'],['app','db','write'],['app','queue','job'],['queue','worker','job'],['worker','prov','req']]},
 {t:'실패하면 다시, 두 번은 안 되게',les:['dedupe','resilience','mq'],chips:['100K','200','50만 개','4','2초'],
  p:['발송은 실패할 수 있어요. 실패하면 1초, 2초, 4초…처럼 <b>간격을 늘려 가며</b> 다시 시도하고, 다섯 번 넘게 실패한 알림은 따로 모아(실패 큐) 원인을 봐요.','다시 시도에는 함정이 있어요. 워커가 발송은 했는데 "처리 완료" 표시 직전에 죽으면 같은 알림을 또 꺼내요. 그래서 보내기 전에 <b>보낸 기록</b>에 (알림 ID, 채널)을 "보내는 중"으로 없을 때만 남기고, 이미 있으면 건너뛰어요. 보낸 뒤엔 "보냄"으로 바꾸고, "보내는 중"에서 오래 멈춘 기록만 따로 확인해요(기록만 남기고 죽으면 알림이 빠지니까요).'],
  nodes:['users','order','app','db','prov','queue','worker','sent'],count:{worker:4},links:[['users','order','req'],['order','app','req'],['app','db','write'],['app','queue','job'],['queue','worker','job'],['worker','sent','req'],['worker','prov','req']]},
 {t:'채널을 나누고 설정을 따르기',les:['mq','redis','cache-aside'],chips:['1M','2,000','500만 개','12','1초'],
  p:['푸시는 빠르고 싸고, 메일은 느려도 되고, 문자는 비싸요. 채널마다 <b>큐와 워커를 나눠</b> 메일이 밀려도 푸시는 바로 나가게 해요. 중요한 알림만 푸시가 실패했을 때 문자로 한 번 더 보내요.','알림 서버는 보내기 전에 <b>수신 설정</b>을 봐요. 끈 종류는 보내지 않고, 방해 금지 시간(예: 밤 10시~아침 8시)에 생긴 광고 알림은 아침으로 미뤄요. 결제·보안 알림은 시간과 상관없이 보내요.'],
  nodes:['users','order','app','db','prov','queue','worker','sent','pref'],count:{queue:3,worker:12},labels:{queue:'채널별\n발송 큐'},
  links:[['users','order','req'],['order','app','req'],['app','pref','req'],['app','db','write'],['app','queue','job'],['queue','worker','job'],['worker','sent','req'],['worker','prov','req']]},
 {t:'한꺼번에 몰릴 때: 우선순위와 속도 제한',les:['mq','rate-limit','k6'],chips:['5M','피크 5만','3,000만 개','40','주문 알림 1초'],
  p:['마케팅팀이 500만 명에게 할인 알림을 보내는 순간, 그 뒤에 들어온 "주문 완료" 알림이 수십 분 밀려요. 큐를 <b>중요도별로 나눠</b> 주문·결제 알림 큐를 늘 먼저 비워요.','발송사에는 초당 보낼 수 있는 한도가 있어요. 워커가 한도를 넘겨 보내면 거절당하고 다시 시도가 쌓여 더 밀려요. 워커 전체의 발송 속도를 한도 아래로 맞추고, 대량 발송은 몇 시간에 걸쳐 나눠 보내요.'],
  nodes:['users','order','app','db','prov','queue','worker','sent','pref'],count:{queue:6,worker:40},labels:{queue:'중요도·채널별\n발송 큐'},
  desc:{queue:{d:'주문·결제·보안 같은 중요한 알림 큐와 광고 큐를 따로 둬요. 워커는 중요한 큐가 빌 때만 광고 큐를 꺼내요.',lesson:'mq'}},
  links:[['users','order','req'],['order','app','req'],['app','pref','req'],['app','db','write'],['app','queue','job'],['queue','worker','job'],['worker','sent','req'],['worker','prov','req']]},
 {t:'앱 안에선 바로, 도착은 늘 확인',les:['websocket','monitoring','logging'],chips:['10M','피크 10만','1억 개','60','0.3초'],
  p:['앱을 켜 둔 사람에게는 푸시를 보내지 않고 <b>실시간 연결</b>(웹소켓)로 앱 안 알림함에 바로 띄워요. 푸시 비용도 줄고 더 빨라요.','알림은 "보냈다"보다 "<b>도착했다</b>"가 중요해요. 채널별 성공률, 큐에서 발송까지 걸린 시간, 발송사별 실패율을 대시보드로 보고, 주문 알림이 1분 넘게 밀리면 담당자에게 경보가 가요.'],
  nodes:['users','order','app','db','prov','queue','worker','sent','pref','live'],count:{queue:6,worker:60},labels:{queue:'중요도·채널별\n발송 큐'},
  links:[['users','order','req'],['order','app','req'],['app','pref','req'],['app','live','req'],['live','users','req'],['app','db','write'],['app','queue','job'],['queue','worker','job'],['worker','sent','req'],['worker','prov','req']]}
];
const CHIPS=[['사용자','users'],['초당 알림','rps'],['하루 알림','data'],['발송 워커','srv'],['알림 도착','cost']];
