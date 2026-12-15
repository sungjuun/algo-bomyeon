const N={
  minji:{x:60,y:360,label:'성준',k:'person'},
  web:{x:205,y:280,label:'쇼핑 앱',k:'laptop'},
  ctl:{x:400,y:170,label:'OrderController',sub:'요청 입구',k:'server',tone:'blue',icon:'api'},
  svc:{x:595,y:60,label:'OrderService',sub:'주문 규칙',k:'server',tone:'lav',icon:'server'},
  adv:{x:595,y:280,label:'ErrorAdvice',sub:'예외 → 응답',k:'server',tone:'orange',icon:'shield'},
  db:{x:790,y:170,label:'주문 DB',sub:'orders',k:'db'}
};
const LINKS=[['minji','web'],['web','ctl'],['ctl','svc'],['svc','db'],['ctl','adv'],['adv','web']];
const S=[
 {note:['web','500 · 스택 트레이스 노출'],t:'예외가 그대로 나가면',tag:'문제',cap:'날것의 500',b:'성준이 없는 주문 번호 <code>/orders/999</code>를 열었어요. 서비스에서 <code>NullPointerException</code>이 터지고, 아무도 처리하지 않아 <b>500 Internal Server Error</b>가 돌아가요. 설정에 따라 스택 트레이스까지 보이기도 해요.',i:'문제가 두 가지예요. 사용자는 "주문이 없다"는 걸 모르고, 공격자는 <b>내부 구조</b>(클래스 이름, 라이브러리 버전)를 엿볼 수 있어요.',show:['minji','web','ctl','svc','db'],
  flow:[['web','ctl','q','GET /orders/999'],['ctl','svc','q','find(999)'],['svc','db','q','SELECT'],['db','svc','bad','없음'],['svc','ctl','bad','NPE'],['ctl','web','bad','500']],c:['NullPointerException','500','스택 트레이스','–'],w:2},
 {note:['svc','예외에도 종류가 있어요'],t:'예외를 나눠서 생각해요',tag:'분류',cap:'분류',b:'<pre>입력이 잘못됨     400 Bad Request\n로그인 필요       401 Unauthorized\n권한 없음         403 Forbidden\n대상이 없음       404 Not Found\n상태가 충돌       409 Conflict (재고 부족)\n예상 못한 오류    500 Internal Server Error</pre>',i:'4xx는 <b>요청을 고치면 해결</b>되는 문제, 5xx는 <b>서버 쪽</b> 문제예요. "주문 없음"은 버그가 아니라 예상할 수 있는 상황이니 404가 맞아요.',show:['minji','web','ctl','svc'],
  flow:[['ctl','svc','q','어떤 실패?']],c:['분류하기','4xx · 5xx','–','–']},
 {note:['svc','OrderNotFoundException'],t:'서비스는 의미 있는 예외를 던져요',tag:'던지기',cap:'예외 던지기',b:'null을 흘려보내지 말고, 무슨 일인지 이름이 붙은 예외를 던져요.<pre>Order find(long id) {\n  return repo.findById(id)\n    .orElseThrow(() -&gt;\n      new OrderNotFoundException(id));\n}</pre>',i:'서비스는 HTTP를 몰라도 돼요. "주문이 없다"는 <b>사실</b>만 알리고, 그걸 어떤 응답으로 바꿀지는 한 곳에서 정해요.',show:['minji','web','ctl','svc','db'],
  flow:[['ctl','svc','q','find(999)'],['svc','db','q','findById'],['db','svc','ok','빈 결과'],['svc','ctl','bad','OrderNotFoundException']],c:['OrderNotFound','–','–','–']},
 {note:['adv','한 곳에서 응답으로'],t:'한 곳에서 응답으로 바꿔요',tag:'Advice',cap:'@RestControllerAdvice',b:'<code>@RestControllerAdvice</code> 클래스에 예외별 처리 메서드를 모아 두면, 어느 컨트롤러에서 터지든 여기로 와요.<pre>@RestControllerAdvice\nclass ErrorAdvice {\n  @ExceptionHandler\n  ResponseEntity&lt;ErrorBody&gt; notFound(\n      OrderNotFoundException e) {\n    return ResponseEntity.status(404)\n      .body(new ErrorBody(\n        "ORDER_NOT_FOUND", e.getMessage()));\n  }\n}</pre>',i:'컨트롤러마다 try-catch를 쓰지 않아도 돼요. 응답 규칙이 <b>한 파일</b>에 모여서 바꾸기도 쉬워요.',show:['minji','web','ctl','svc','adv'],
  flow:[['svc','ctl','bad','예외'],['ctl','adv','q','처리해 줘'],['adv','web','ok','404 · ORDER_NOT_FOUND']],c:['OrderNotFound','404','정해진 형식','–'],good:1},
 {note:['web','어느 에러든 같은 모양'],t:'에러 응답 모양을 통일해요',tag:'형식',cap:'응답 형식',b:'에러마다 모양이 다르면 앱이 처리하기 어려워요. 표준 형식(<b>RFC 9457 Problem Details</b>)을 쓰거나 팀 규칙을 하나 정해요. Spring 6에는 <code>ProblemDetail</code>이 들어 있어요.<pre>{\n  "type": "/errors/order-not-found",\n  "title": "주문을 찾을 수 없어요",\n  "status": 404,\n  "code": "ORDER_NOT_FOUND"\n}</pre>',i:'<code>code</code>는 프로그램이 분기하는 값, <code>title</code>·<code>detail</code>은 사람이 읽는 문장이에요. 앱은 문장이 아니라 <b>code로 분기</b>해야 문구가 바뀌어도 안 깨져요.',show:['minji','web','ctl','adv'],
  flow:[['adv','web','ok','404 · Problem Details'],['web','minji','ok','"주문을 찾을 수 없어요"']],c:['OrderNotFound','404','Problem Details','–'],good:2},
 {note:['adv','로그엔 자세히, 응답엔 간단히'],t:'예상 못한 예외는 500으로 감싸요',tag:'안전망',cap:'500 처리',b:'처리 메서드를 못 찾은 예외는 마지막 <code>@ExceptionHandler(Exception.class)</code>가 받아요. 사용자에게는 <b>일반적인 문장과 요청 ID</b>만 주고, 스택 트레이스는 <b>서버 로그</b>에만 남겨요.<pre>log.error("unhandled [{}]", reqId, e);\n// 응답: 500\n{"code":"INTERNAL","requestId":"a1b2"}</pre>',i:'사용자가 요청 ID를 알려 주면 로그에서 바로 찾을 수 있어요. 500은 모니터링 알림 대상이에요.',show:['minji','web','ctl','svc','adv'],
  flow:[['svc','ctl','bad','IllegalStateException'],['ctl','adv','q','모르는 예외'],['adv','web','ok','500 · requestId']],c:['Exception','500','일반 문장 + ID','스택은 로그에만'],good:3},
 {note:['web','code로 분기'],t:'앱은 상태 코드와 code를 봐요',tag:'클라이언트',cap:'클라이언트',b:'앱은 먼저 <b>상태 코드</b>로 큰 갈래를 나누고, 필요하면 <code>code</code>로 세부 처리를 해요.<pre>404 + ORDER_NOT_FOUND → "주문이 없어요" 화면\n409 + OUT_OF_STOCK    → 품절 표시\n401                   → 로그인 화면으로\n5xx                   → 잠시 후 다시 시도</pre>',i:'200에 <code>{"success": false}</code>를 담아 보내면 앱, 프록시, 모니터링이 모두 <b>성공으로 착각</b>해요. 실패는 실패 상태 코드로 보내요.',show:['minji','web','ctl','adv'],
  flow:[['adv','web','ok','409 · OUT_OF_STOCK'],['web','minji','ok','품절 표시']],c:['OutOfStock','409','정해진 형식','–'],good:1},
 {note:['adv','던지기 → 모으기 → 통일'],t:'정리',tag:'정리',cap:'정리',b:'<pre>서비스      의미 있는 예외를 던지고\nAdvice      한 곳에서 상태 코드·본문으로\n형식        code + 사람이 읽는 문장\n500         일반 문장 + 요청 ID, 로그엔 자세히</pre>',i:'에러 응답도 API의 일부예요. 성공 응답처럼 <b>문서화</b>하고, 테스트에서 상태 코드와 code까지 확인하세요.',show:['minji','web','ctl','svc','adv','db'],
  flow:[['svc','ctl','bad','예외'],['ctl','adv','q',''],['adv','web','ok','정해진 에러 응답']],c:['도메인 예외','맞는 코드','통일','로그 분리'],good:2}
];
const LEARN=[['처리 안 된 예외의 문제',0],['예외 분류와 상태 코드',1],['의미 있는 예외 던지기',2],['@RestControllerAdvice',3],['에러 응답 형식과 Problem Details',4],['예상 못한 예외 처리',5],['클라이언트의 에러 처리',6]];
