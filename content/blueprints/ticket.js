const UNIT='예매자';
const STOPS=['1K','10K','50K','100K','500K','1M'],USERS=['1,000명','1만 명','5만 명','10만 명','50만 명','100만 명'];
const N={
  users:{x:150,y:440,label:'예매하는 사람들',k:'crowd',face:1},
  cdn:{x:185,y:245,label:'CDN',sub:'공연 페이지',k:'server',tone:'green',icon:'globe',face:1},
  wait:{x:330,y:115,label:'대기열',sub:'입장 순번',k:'store',tone:'lav',icon:'queue',face:1},
  lb:{x:370,y:395,label:'로드\n밸런서',sub:'요청 나누기',k:'server',tone:'orange',icon:'split',face:1},
  app:{x:560,y:290,label:'예매 서버',sub:'좌석·주문',k:'server',tone:'blue',icon:'server',face:1},
  hold:{x:530,y:105,label:'좌석 선점',sub:'Redis · 10분',k:'store',tone:'amber',icon:'key',face:1},
  cache:{x:775,y:150,label:'좌석 배치도\n캐시',sub:'남은 좌석 지도',k:'redis',tone:'coral',icon:'bolt',face:1},
  db:{x:760,y:410,label:'주 DB',sub:'좌석·예매',k:'db',face:1},
  pay:{x:865,y:270,label:'결제 대행',sub:'PG사',k:'server',tone:'kakao',icon:'api',face:1},
  queue:{x:560,y:510,label:'예매 이벤트\n큐',sub:'확정 뒤 할 일',k:'server',tone:'amber',icon:'queue',face:1},
  worker:{x:930,y:510,label:'워커',sub:'티켓 발송·만료 해제',k:'server',tone:'green',icon:'gear',face:1}
};
const C={
  users:{d:'예매 오픈 시각을 기다리던 사람들이에요. 좌석은 한정돼 있고 모두 좋은 자리를 원해요.'},
  app:{d:'좌석 조회, 선점, 결제 요청, 예매 확정을 처리해요.',lesson:'locks'},
  db:{d:'좌석과 예매를 저장해요. "좌석 하나에 확정 예매는 하나"를 유니크 제약으로 DB가 마지막까지 지켜요.',lesson:'atomic-mvcc'},
  pay:{d:'카드 결제를 대신 처리해 주는 외부 서비스예요. 응답이 늦거나 같은 결과 알림(웹훅)을 두 번 보낼 수도 있어요.',lesson:'dedupe'},
  lb:{d:'요청을 여러 예매 서버에 나눠 줘요.',lesson:'scale-out'},
  cdn:{d:'공연 소개와 이미지를 사용자 가까이에서 내려줘요.',lesson:'cloud-basics'},
  cache:{d:'좌석 배치도와 "남은 좌석" 표시를 짧게 기억해 둬요. 표시는 몇 초 늦어도 되지만, 실제 선점은 반드시 원본에서 확인해요.',lesson:'cache-aside'},
  hold:{d:'좌석을 고른 순간 그 좌석에 "성준이 10분간 잡음" 표시를 남겨요. <code>SET seat:A-12 user NX EX 600</code>처럼 없을 때만, 만료 시간과 함께 기록해서 두 사람이 동시에 잡을 수 없어요.',lesson:'redis-lua'},
  wait:{d:'오픈 순간 몰린 사람들에게 순번을 주고 차례로 들여보내요.',lesson:'seonchaksun'},
  queue:{d:'예매가 확정되면 티켓 발송, 알림 같은 뒷일을 줄 세워 둬요.',lesson:'mq'},
  worker:{d:'티켓을 보내고, 결제하지 않은 채 10분이 지난 예매를 DB에서 정리해 그 좌석을 다시 팔 수 있게 해요. 선점 표시는 Redis 만료 시간이 알아서 지워요.',lesson:'mq'}
};
const STAGES=[
 {t:'좌석 하나에 예매 하나',les:['locks','transactional'],chips:['1K','100','5,000석','1','보통'],
  p:['작은 공연장 예매예요. 서버 한 대가 좌석을 보여주고 예매를 받아요.','두 사람이 같은 좌석을 동시에 누르면 둘 다 성공하면 안 돼요. 좌석 행을 잠그고(<code>SELECT … FOR UPDATE</code>) 상태를 확인한 뒤 바꾸고, DB에는 좌석당 확정 예매가 하나뿐이라는 유니크 제약을 걸어 둬요.'],
  nodes:['users','app','db'],links:[['users','app','req'],['app','db','req']]},
 {t:'결제하는 동안 자리 맡아 두기',les:['isolation','card-pay'],chips:['10K','1,000','5,000석','1','높음'],
  p:['결제는 몇 분이 걸려요. 결제 버튼을 누를 때 좌석을 확인하면 그 사이 다른 사람이 가져가요. 좌석을 고른 순간 "선점" 상태로 바꾸고, 10분 안에 결제하지 않으면 풀리게 해요.','결제는 외부 결제 대행(PG)이 처리해요. 결제 성공 알림이 오면 선점을 확정 예매로 바꿔요.'],
  nodes:['users','app','db','pay'],links:[['users','app','req'],['app','db','req'],['app','pay','req']],
  desc:{db:{d:'좌석 상태가 "빈 자리 → 선점(만료 시각) → 확정"으로 바뀌어요. 만료 시각이 지난 선점은 빈 자리로 취급해요.',lesson:'isolation'}}},
 {t:'서버를 늘리고 배치도는 캐시로',les:['scale-out','cache-aside'],chips:['50K','5,000','2만 석','3','높음'],
  p:['예매 오픈 때 모두가 좌석 배치도를 새로고침해요. 배치도와 남은 좌석 표시는 캐시에 몇 초씩 기억해 두고, 공연 페이지는 CDN이 내려줘요.','서버를 세 대로 늘려도 좌석 선점은 여전히 DB 잠금으로 처리해서, 인기 구역에 요청이 몰리면 잠금 대기가 길어져요.'],
  nodes:['users','lb','app','db','pay','cdn','cache'],count:{app:3},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['app','cache','req'],['app','db','req'],['app','pay','req']]},
 {t:'선점은 메모리에서',les:['redis-lua','atomic-mvcc'],chips:['100K','1만','2만 석','6','안정'],
  p:['좌석 선점을 Redis로 옮겨요. "없을 때만 기록, 10분 뒤 자동 삭제"를 한 명령으로 처리하니 잠금 대기 없이 정확히 한 명만 잡아요. 10분이 지나면 저절로 풀려요.','결제가 끝난 좌석만 DB에 확정 예매로 기록해요. DB의 유니크 제약은 마지막 안전망으로 그대로 둬요.'],
  nodes:['users','lb','app','db','pay','cdn','cache','hold'],count:{app:6},links:[['users','lb','req'],['lb','app','req'],['users','cdn','req'],['app','cache','req'],['app','hold','req'],['app','db','write'],['app','pay','req']]},
 {t:'오픈 순간엔 줄 세우기',les:['seonchaksun','rate-limit','k6'],chips:['500K','5만','5만 석','15','안정'],
  p:['인기 공연은 오픈 1초 만에 수십만 명이 들어와요. 대기열이 순번을 나눠 주고, 서버가 감당할 만큼만 예매 화면에 들여보내요.','들어온 사람이 오래 머물수록 뒷사람이 못 들어가니, 입장 후 시간 제한을 두고 매크로는 요청 제한과 보안 문자로 걸러요.'],
  nodes:['users','lb','app','db','pay','cdn','cache','hold','wait'],count:{app:15},links:[['users','cdn','req'],['users','wait','req'],['wait','lb','req'],['lb','app','req'],['app','cache','req'],['app','hold','req'],['app','db','write'],['app','pay','req']]},
 {t:'결제 알림이 두 번 오면',les:['dedupe','mq'],chips:['1M','10만','10만 석','30','안정'],
  p:['결제 대행사는 응답이 늦으면 같은 결제 완료 알림을 다시 보내요. 결제 ID로 이미 처리한 알림인지 확인해 예매가 두 번 확정되지 않게 해요.','티켓 발송, 알림, 만료된 선점 정리는 큐와 워커가 뒤에서 처리해요. 예매 서버는 "좌석 잡기와 확정"에만 집중해요.'],
  nodes:['users','lb','app','db','pay','cdn','cache','hold','wait','queue','worker'],count:{app:30},
  desc:{pay:{d:'같은 결제 완료 알림이 여러 번 올 수 있어요. 결제 ID를 멱등 키로 써서 한 번만 반영해요.',lesson:'dedupe'}},
  links:[['users','cdn','req'],['users','wait','req'],['wait','lb','req'],['lb','app','req'],['app','cache','req'],['app','hold','req'],['app','db','write'],['app','pay','req'],['app','queue','job'],['queue','worker','job'],['worker','db','write']]}
];
const CHIPS=[['예매자','users'],['초당 요청','rps'],['좌석','data'],['앱 서버','srv'],['DB 부하','cost']];
