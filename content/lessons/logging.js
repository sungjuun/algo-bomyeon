const N={
  web:{x:60,y:250,label:'주문 서버',sub:'OrderService',k:'server',tone:'blue',icon:'server'},
  file:{x:235,y:149,label:'로그',sub:'stdout · JSON 한 줄씩',k:'store',tone:'cream',icon:'queue'},
  col:{x:410,y:250,label:'로그 수집',sub:'Loki · ELK',k:'store',tone:'lav',icon:'db'},
  search:{x:585,y:149,label:'검색 화면',sub:'Grafana · Kibana',k:'server',tone:'green',icon:'chart'},
  minji:{x:760,y:250,label:'성준',k:'person'}
};
const LINKS=[['web','file'],['file','col'],['col','search'],['search','minji']];
const S=[
 {note:['web','어젯밤 무슨 일이?'],t:'"어제 밤에 결제가 안 됐어요"',tag:'상황',cap:'상황',b:'아침에 문의가 왔어요. 어젯밤 11시쯤 결제 버튼을 눌렀는데 오류가 났다고요. 지금은 잘 돼요. 그때 서버에서 무슨 일이 있었는지 알 수 있는 건 <b>그때 남긴 기록(로그)</b>뿐이에요.',i:'로그는 미래의 나에게 보내는 편지예요. 문제가 생긴 <b>뒤에</b> 남길 수는 없으니, 무엇을 남길지 미리 정해 둬야 해요.',show:['web','minji'],
  flow:[['minji','web','q','어젯밤 11시?'],['web','minji','bad','기록 없음']],c:['문의 1건','재현 안 됨','로그뿐','미리 남겨야']},
 {note:['file','INFO 이상만'],t:'로그 레벨: 얼마나 중요한가',tag:'레벨',cap:'레벨',b:'로그에는 중요도(<b>레벨</b>)를 붙여요.<pre>ERROR  처리 실패, 사람이 봐야 함\nWARN   이상하지만 처리는 됨 (재시도 성공)\nINFO   중요한 흐름 (주문 생성, 결제 완료)\nDEBUG  개발할 때만 보는 자세한 값</pre>운영 서버는 보통 <b>INFO 이상</b>만 남겨요.',i:'모든 걸 ERROR로 남기면 진짜 장애가 묻히고, 모든 걸 DEBUG로 남기면 디스크와 비용이 넘쳐요. ERROR는 "누군가 깨워야 하나?"를 기준으로 써요.',show:['web','file'],
  flow:[['web','file','ok','INFO 주문 생성'],['web','file','bad','ERROR 결제 실패']],c:['ERROR','WARN','INFO','DEBUG는 운영에서 끔']},
 {note:['file','누가 · 무엇을 · 결과'],t:'무엇을 남길까',tag:'내용',cap:'내용',b:'나중에 찾을 수 있으려면 <b>누가, 무엇을, 결과가 어땠는지</b>가 있어야 해요.<pre>// 나쁜 예\nlog.error("에러 발생");\n\n// 좋은 예\nlog.error("결제 실패 orderId={} userId={}"\n    + " amount={} reason={}",\n    7, 42, 30000, "카드사 타임아웃", e);</pre>',i:'예외를 남길 땐 마지막 인자로 예외 객체(<code>e</code>)를 넘겨 <b>스택 트레이스</b>까지 남겨요. 같은 예외를 여러 층에서 반복해 남기지 말고, 처리하는 곳에서 한 번만 남겨요.',show:['web','file'],
  flow:[['web','file','ok','orderId · userId · reason']],c:['식별자','입력값','결과 · 이유','스택 트레이스'],good:3},
 {note:['file','카드 번호 ****-1234'],t:'남기면 안 되는 것',tag:'주의',cap:'민감 정보',b:'요청 본문을 통째로 로그에 남기면 이런 게 함께 남아요. <b>비밀번호, 카드 번호, 주민등록번호, 인증 토큰, 전화번호</b>. 로그는 여러 사람이 보고, 오래 보관되고, 다른 시스템으로 복사돼요.',i:'민감한 값은 남기지 않거나 가려서(<code>****-1234</code>) 남겨요. 토큰이 로그에 남으면 로그를 본 누구나 그 사용자로 로그인할 수 있어요. 개인정보 유출은 법적 문제로도 이어져요.',show:['web','file'],
  flow:[['web','file','bad','password=…, token=…']],c:['비밀번호 · 토큰','카드 · 주민번호','마스킹','오래 보관됨'],w:0},
 {note:['file','{"level":"ERROR",…}'],t:'구조화 로그: 기계가 읽기 쉽게',tag:'구조화',cap:'구조화',b:'문장으로 된 로그는 사람이 읽기는 좋지만 검색·집계가 어려워요. <b>JSON</b>으로 남기면 필드별로 찾을 수 있어요.<pre>{"ts":"2026-12-15T23:04:11",\n "level":"ERROR",\n "msg":"결제 실패",\n "orderId":7, "userId":42,\n "reason":"카드사 타임아웃"}</pre>',i:'"reason이 카드사 타임아웃인 로그를 시간대별로 세기" 같은 질문에 바로 답할 수 있어요. Spring Boot는 3.4부터 <code>logging.structured.format.console</code> 설정 한 줄로 JSON 로그를 내요.',show:['web','file','col'],
  flow:[['web','file','ok','JSON 한 줄'],['file','col','ok','필드별 저장']],c:['JSON','필드 검색','집계 가능','설정만으로'],good:2},
 {note:['file','traceId=a1b2'],t:'요청 ID로 한 요청의 로그 묶기',tag:'추적 ID',cap:'요청 ID',b:'서버에는 동시에 수백 개의 요청이 처리되면서 로그가 뒤섞여요. 요청이 들어올 때 <b>고유 ID</b>를 하나 만들어 그 요청의 모든 로그에 붙이면, ID 하나로 그 요청의 이야기만 골라 볼 수 있어요.<pre>// 필터에서 한 번\nMDC.put("traceId", newId());\n// 이후 모든 로그에 자동으로 붙음</pre>',i:'자바에서는 <b>MDC</b>를 써서 스레드마다 값을 붙여 둬요. 응답 헤더에 이 ID를 내려 주면, 사용자가 문의할 때 ID로 바로 찾을 수 있어요. 서비스 여러 개를 거치는 요청은 다음 레슨 "분산 추적"에서 다뤄요.',show:['web','file','col'],
  flow:[['web','file','ok','traceId=a1b2 주문 시작'],['web','file','ok','traceId=a1b2 결제 실패']],c:['요청마다 ID','모든 로그에','ID로 필터','MDC'],good:3},
 {note:['search','서버 10대 로그를 한 화면에'],t:'로그를 한곳에 모으기',tag:'수집',cap:'수집',b:'서버가 10대라면 문제의 로그가 어느 서버에 있는지 몰라 10대에 모두 접속해 찾아야 해요. 그래서 각 서버는 로그를 표준 출력에 쓰고, 수집기가 한곳(<b>Loki, Elasticsearch</b>)으로 모아요. 성준은 검색 화면에서 한 번에 찾아요.',i:'컨테이너나 서버가 지워지면 그 안의 로그 파일도 사라져요. 중앙에 모아야 장애 원인이 남아요. 보관 기간(예: 30일)과 비용도 함께 정해요.',show:['web','file','col','search','minji'],
  flow:[['web','file','ok',''],['file','col','ok','수집'],['minji','search','q','traceId=a1b2'],['search','col','q',''],['col','search','ok','로그 6줄'],['search','minji','ok','']],c:['서버 여러 대','중앙 수집','한 화면 검색','보관 기간'],good:2},
 {note:['minji','23:04 카드사 타임아웃'],t:'정리: 좋은 로그의 조건',tag:'정리',cap:'정리',b:'① <b>레벨</b>을 기준대로 ② <b>식별자와 결과</b>를 함께 ③ <b>민감 정보</b>는 빼거나 가리기 ④ <b>JSON</b>으로 구조화 ⑤ <b>요청 ID</b>로 묶기 ⑥ <b>중앙</b>에 모으기. 이제 어젯밤 11시 4분, 카드사 타임아웃으로 주문 7번 결제가 실패했다는 걸 찾을 수 있어요.',i:'로그는 "무슨 일이 있었나"를, 지표(모니터링)는 "얼마나 자주"를, 추적은 "어디서 느렸나"를 알려 줘요. 이 셋을 함께 <b>관측성</b>이라고 불러요.',show:['web','file','col','search','minji'],
  flow:[['web','file','ok',''],['file','col','ok',''],['col','search','ok',''],['search','minji','ok','원인 찾음']],c:['레벨 · 내용','민감 정보 제외','JSON · 요청 ID','중앙 수집'],good:3}
];
const LEARN=[['로그가 필요한 순간',0],['로그 레벨',1],['무엇을 남길까',2],['민감 정보 가리기',3],['구조화 로그와 요청 ID',5],['중앙 수집',6]];
