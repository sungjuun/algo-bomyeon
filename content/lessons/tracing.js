const N={
  web:{x:60,y:410,label:'앱',sub:'주문하기',k:'laptop'},
  gw:{x:235,y:309,label:'API 게이트웨이',sub:'trace 시작',k:'server',tone:'orange',icon:'door'},
  order:{x:410,y:208,label:'주문 서비스',sub:'order-api',k:'server',tone:'blue',icon:'server'},
  pay:{x:585,y:107,label:'결제 서비스',sub:'pay-api',k:'server',tone:'kakao',icon:'key'},
  stock:{x:585,y:309,label:'재고 서비스',sub:'stock-api',k:'server',tone:'green',icon:'store'},
  col:{x:410,y:410,label:'추적 저장소',sub:'Tempo · Jaeger',k:'store',tone:'lav',icon:'chart'}
};
const LINKS=[['web','gw'],['gw','order'],['order','pay'],['order','stock'],['gw','col'],['order','col'],['stock','col']];
const S=[
 {note:['web','주문 버튼 → 3초'],t:'주문이 3초나 걸려요',tag:'상황',cap:'상황',b:'주문 버튼을 누르면 3초 뒤에야 완료돼요. 그런데 주문 한 건이 처리되려면 게이트웨이 → 주문 서비스 → 결제 서비스, 재고 서비스를 거쳐요. <b>네 곳 중 어디가 느린 걸까요?</b>',i:'서비스가 하나일 땐 그 서버 로그만 보면 됐어요. 서비스가 여러 개로 나뉘면 요청 하나가 여러 서버를 지나가서, 한 곳만 봐서는 전체가 보이지 않아요.',show:['web','gw','order','pay','stock'],
  flow:[['web','gw','q','주문'],['gw','order','q',''],['order','pay','q',''],['order','stock','q',''],['gw','web','wait','3초']],c:['게이트웨이','주문','결제 · 재고','어디가 느릴까?'],w:3},
 {note:['order','로그가 따로따로'],t:'서비스마다 로그를 보면',tag:'문제',cap:'문제',b:'각 서비스의 로그를 열어 보면 같은 시각에 수백 건의 요청이 섞여 있어요. 주문 서비스의 이 로그와 결제 서비스의 저 로그가 <b>같은 주문인지</b> 알 방법이 없어요. 시각을 맞춰 추측할 뿐이에요.',i:'필요한 건 "이 요청이 어느 서비스에서 몇 밀리초 머물렀는지"를 <b>한 줄로 이어 보는</b> 기록이에요.',show:['gw','order','pay','stock'],
  flow:[['order','order','q','로그 수백 줄'],['pay','pay','q','로그 수백 줄']],c:['서비스별 로그','같은 요청 구분 불가','시각으로 추측','연결 필요']},
 {note:['gw','traceId=4bf9…'],t:'Trace와 Span',tag:'개념',cap:'trace · span',b:'요청 하나의 전체 여정을 <b>trace</b>, 그 안에서 한 서비스(또는 DB 쿼리 하나)가 일한 구간을 <b>span</b>이라고 해요. 모든 span은 같은 <b>trace ID</b>를 가지고, 누가 자기를 불렀는지(부모 span)를 알아요.<pre>trace 4bf9  ─ 주문 요청 전체\n ├ span 게이트웨이\n │ └ span 주문 서비스\n │    ├ span 결제 서비스\n │    └ span 재고 서비스</pre>',i:'로그 레슨의 "요청 ID"를 서비스 경계 너머까지 넓힌 거예요.',show:['web','gw','order','pay','stock'],
  flow:[['web','gw','q','요청'],['gw','gw','ok','trace 4bf9 시작']],c:['trace = 여정','span = 구간','trace ID 공유','부모-자식']},
 {note:['order','traceparent 헤더'],t:'호출할 때 헤더로 전달해요',tag:'전파',cap:'전파',b:'게이트웨이가 trace ID를 만들고, 다음 서비스를 부를 때 HTTP 헤더에 실어 보내요. 받은 서비스는 그 ID를 이어받아 자기 span을 만들고, 또 다음 서비스로 넘겨요.<pre>traceparent: 00-4bf92f35…-00f067aa…-01\n               └ trace ID   └ 부모 span</pre>',i:'이걸 <b>컨텍스트 전파</b>라고 해요. 표준 형식(W3C Trace Context)이라 언어와 프레임워크가 달라도 이어져요. 메시지 큐를 지날 땐 메시지 헤더에 실어요.',show:['gw','order','pay','stock'],
  flow:[['gw','order','token','traceparent'],['order','pay','token','traceparent'],['order','stock','token','traceparent']],c:['헤더에 실어','다음 서비스로','이어받아 span','표준 형식'],good:3},
 {note:['col','span 4개 모임'],t:'span을 한곳에 모아요',tag:'수집',cap:'수집',b:'각 서비스는 일이 끝나면 자기 span(시작 시각, 걸린 시간, 결과)을 <b>추적 저장소</b>로 보내요. 저장소는 같은 trace ID의 span을 모아 한 장의 그림으로 이어 붙여요.',i:'애플리케이션 코드를 거의 고치지 않고 <b>OpenTelemetry</b> 에이전트를 붙이면 HTTP 호출, DB 쿼리, 메시지 처리의 span이 자동으로 만들어져요.',show:['gw','order','pay','stock','col'],
  flow:[['gw','col','ok','span'],['order','col','ok','span'],['stock','col','ok','span'],['pay','col','ok','span']],c:['span 전송','trace ID로 묶기','한 장의 그림','OpenTelemetry']},
 {note:['pay','2.7초 · 카드사 대기'],t:'폭포 그래프로 범인 찾기',tag:'분석',cap:'폭포 그래프',b:'추적 화면은 span을 시간 막대로 겹쳐 보여 줘요(폭포 그래프).<pre>게이트웨이  ████████████████████ 3.0s\n 주문        ███████████████████  2.9s\n  재고        █                   0.05s\n  결제         ██████████████████ 2.7s\n   카드사 API   █████████████████ 2.6s</pre>재고는 0.05초, <b>결제가 2.7초</b>이고, 그 안에서 카드사 API 응답을 기다리고 있었어요.',i:'결제와 재고를 차례로 부르고 있었다면 병렬로 부르는 것도 개선 방법이에요. 막대가 위아래로 겹치지 않고 계단처럼 이어지면 순서대로 부르고 있다는 뜻이에요.',show:['web','gw','order','pay','stock','col'],
  flow:[['col','pay','bad','2.7초'],['order','pay','wait','카드사 대기']],c:['재고 0.05s','결제 2.7s','카드사 API','원인 발견'],w:1},
 {note:['col','trace → 로그 → 지표'],t:'로그·지표와 이어 보기',tag:'관측성',cap:'연결',b:'trace ID를 로그에도 함께 남겨 두면, 느린 span을 클릭해 <b>그 순간의 로그</b>로 바로 갈 수 있어요. 반대로 대시보드에서 응답 시간 p99가 튄 지점을 클릭해 <b>그때의 예시 trace</b>를 열 수도 있어요.',i:'<b>지표</b>로 "문제가 있다"를 알고, <b>추적</b>으로 "어디서"를 찾고, <b>로그</b>로 "왜"를 확인해요. 이 셋을 관측성(observability)의 세 기둥이라고 불러요.',show:['order','pay','col'],
  flow:[['col','pay','q','span 클릭'],['pay','col','ok','같은 traceId 로그']],c:['지표: 있다','추적: 어디서','로그: 왜','trace ID로 연결'],good:3},
 {note:['gw','10%만 저장'],t:'정리: 도입할 때 정할 것',tag:'정리',cap:'정리',b:'① <b>OpenTelemetry</b>로 span 자동 생성 ② 서비스 경계마다 <b>traceparent 전파</b> 확인(비동기·메시지 큐 포함) ③ 모든 요청을 저장하면 비싸니 <b>샘플링</b>(예: 10%, 오류와 느린 요청은 모두) ④ 로그에 trace ID 남기기.',i:'서비스가 하나뿐이어도 DB 쿼리와 외부 API 호출 구간이 보여서 쓸모가 있어요. 서비스를 나누기 전에 미리 붙여 두면 좋아요.',show:['web','gw','order','pay','stock','col'],
  flow:[['web','gw','q',''],['gw','order','token',''],['order','pay','token',''],['order','stock','token',''],['order','col','ok','']],c:['OpenTelemetry','헤더 전파','샘플링','로그와 연결'],good:3}
];
const LEARN=[['서비스가 여러 개일 때의 어려움',1],['trace와 span',2],['traceparent 전파',3],['span 수집',4],['폭포 그래프 읽기',5],['관측성의 세 기둥과 샘플링',7]];
