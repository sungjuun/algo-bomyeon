const N={
  minji:{x:75,y:320,label:'성준',k:'person'},
  web:{x:215,y:265,label:'노트북',k:'laptop'},
  app:{x:420,y:300,label:'API 서버',sub:'/actuator/prometheus',k:'server'},
  prom:{x:450,y:125,label:'Prometheus',sub:'지표 수집·저장',k:'server',tone:'orange',icon:'chart'},
  graf:{x:650,y:200,label:'Grafana',sub:'대시보드·알림',k:'server',tone:'green',icon:'chart'}
};
const LINKS=[['minji','web'],['web','graf'],['prom','app'],['graf','prom']];
const S=[
 {t:'"서버 괜찮아?"에 숫자로 답하기',tag:'시작',cap:'왜',b:'타임딜이 열린 순간 사용자들이 "느려요"라고 말해요. 어디가 느린지, 언제부터인지, 얼마나 나쁜지 알려면 서버 상태를 <b>계속 숫자로</b> 기록하고 있어야 해요. 이게 모니터링이에요.',i:'문제가 터진 뒤에 로그를 뒤지는 것보다, 미리 보이는 게 훨씬 빨라요.',show:['minji','web','app'],flow:[['minji','web','bad','"느려요"'],['web','app','q','지금 상태?']],c:['–','–','–','모름'],w:3},
 {t:'로그, 메트릭, 트레이스',tag:'개념',cap:'세 가지',b:'<b>로그</b>: 일어난 일 하나하나의 기록(오류 메시지). <b>메트릭</b>: 시간에 따른 숫자(초당 요청, p95). <b>트레이스</b>: 요청 하나가 여러 서버를 지나간 경로와 시간. 이 레슨은 메트릭을 다뤄요.',i:'메트릭으로 "이상하다"를 알아채고, 로그와 트레이스로 "왜"를 찾아요.',show:['minji','web','app'],flow:[['app','app','q','로그 · 메트릭 · 트레이스']],c:['–','–','–','3가지 신호']},
 {t:'서버가 숫자를 내놓아요',tag:'수집',cap:'노출',b:'Spring Boot에 Actuator와 Micrometer를 붙이면 <code>/actuator/prometheus</code> 주소에 요청 수, 응답 시간 분포, JVM 메모리, 커넥션 풀 상태 같은 지표가 텍스트로 나와요.',i:'애플리케이션은 "지금 숫자"만 보여주고, 저장과 계산은 다른 도구가 맡아요.',show:['minji','web','app'],flow:[['app','app','ok','http_server_requests · hikaricp_*']],c:['노출','–','–','준비'],note:['app','http_server_requests_seconds_count …']},
 {note:["prom","scrape 간격 15s"],t:'Prometheus가 주기적으로 가져가요',tag:'수집',cap:'스크랩',b:'Prometheus는 15초마다 서버의 지표 주소에 찾아가 숫자를 가져와(스크랩) 시간과 함께 저장해요. 서버가 여러 대면 각각 다 가져와요.',i:'서버가 보내는(push) 게 아니라 Prometheus가 가져가는(pull) 방식이에요.',show:['minji','web','app','prom'],flow:[['prom','app','q','GET /actuator/prometheus'],['app','prom','ok','지표 텍스트'],['prom','prom','ok','시계열 저장']],c:['수집','15초마다','–','저장 중']},
 {note:["graf","rate(…[1m]) = 120"],t:'숫자를 질문으로 바꾸기: PromQL',tag:'질의',cap:'PromQL',b:'"최근 1분간 초당 요청 수"는 <code>rate(http_server_requests_seconds_count[1m])</code>, "p95 응답 시간"은 <code>histogram_quantile(0.95, …)</code>로 물어봐요. 누적 숫자를 비율과 분위수로 바꿔 주는 질의 언어예요.',i:'처음엔 Grafana의 예제 대시보드를 가져다 쓰고, 질의는 천천히 익혀도 돼요.',show:['minji','web','app','prom','graf'],flow:[['graf','prom','q','rate(…[1m])'],['prom','graf','ok','초당 120건']],c:['질의','15초마다','120 req/s','–']},
 {t:'한눈에 보는 대시보드',tag:'시각화',cap:'대시보드',b:'Grafana가 Prometheus에 질의해 그래프로 그려요. 초당 요청, 오류율, p95 응답 시간, 커넥션 풀 pending, JVM 메모리를 한 화면에 두면 "무엇이 먼저 나빠졌는지"가 보여요.',i:'요청 수(Rate), 오류(Errors), 걸린 시간(Duration). 이 RED 세 가지가 서비스 대시보드의 기본이에요.',show:['minji','web','app','prom','graf'],flow:[['graf','prom','q','RED 지표'],['graf','web','ok','대시보드'],['web','minji','ok','한눈에']],c:['대시보드','15초마다','p95 180ms','0.2%'],good:3},
 {note:["graf","ALERT: p95 1.4s"],t:'사람이 안 볼 때를 위한 알림',tag:'알림',cap:'알림',b:'"p95가 1초를 5분 넘게 넘으면", "오류율이 5%를 넘으면" 슬랙이나 전화로 알려 주는 규칙을 걸어요. 알림이 너무 잦으면 무시하게 되니, 정말 대응해야 하는 것만 걸어요.',i:'좋은 알림은 "사용자가 아파하고 있다"를 알려줘요. CPU 70% 같은 원인보다 증상에 거는 게 좋아요.',show:['minji','web','app','prom','graf'],flow:[['prom','prom','bad','p95 > 1s (5분)'],['graf','web','bad','알림 발송'],['web','minji','bad','확인 필요']],c:['알림','15초마다','p95 1.4s','3%'],w:2},
 {t:'타임딜 때 볼 숫자들',tag:'정리',cap:'정리',b:'선착순 같은 순간 트래픽엔 ① 초당 요청과 p95, ② 오류율, ③ 커넥션 풀 pending, ④ Redis 명령 처리량, ⑤ DB 락 대기를 함께 봐요. 미리 대시보드를 만들어 두면 장애 때 헤매지 않아요.',i:'측정(k6)으로 한계를 알고, 모니터링으로 운영 중에 그 한계에 가까워지는 걸 지켜봐요.',show:['minji','web','app','prom','graf'],flow:[['prom','app','q','수집'],['graf','prom','q','질의'],['graf','web','ok','타임딜 대시보드']],c:['준비 완료','15초마다','p95 · pending','오류율'],good:3}
];
const LEARN=[['로그·메트릭·트레이스',1],['Actuator로 지표 노출',2],['Prometheus 스크랩',3],['PromQL 기본',4],['RED 대시보드',5],['증상에 거는 알림',6]];
