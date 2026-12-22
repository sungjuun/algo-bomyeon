const N={
  web:{x:60,y:300,label:'성준',sub:'일반 회원 · id 7',k:'laptop'},
  adm:{x:60,y:80,label:'운영자',sub:'ROLE_ADMIN',k:'laptop'},
  app:{x:255,y:190,label:'주문 API',sub:'Spring Boot',k:'server',tone:'blue',icon:'api'},
  pol:{x:450,y:80,label:'권한 확인',sub:'누가 · 무엇을 · 어디에',k:'store',tone:'lav',icon:'shield'},
  db:{x:450,y:300,label:'주문 DB',sub:'orders.user_id',k:'db'}
};
const LINKS=[['web','app'],['adm','app'],['app','pol'],['app','db']];
const ALL=['web','adm','app','pol','db'];
const S=[
 {note:['db','주문 42번의 주인은 user 9'],t:'로그인만 하면 남의 주문도 보여요',tag:'문제',cap:'인증 ≠ 인가',b:'성준이 내 주문 상세 <code>/orders/41</code>을 보다가 주소의 숫자를 42로 바꿔 봤어요. <b>다른 사람의 주문</b>이 이름, 주소와 함께 그대로 보였어요. 서버는 "로그인했는가"만 확인하고 있었어요.',i:'<b>인증</b>은 "누구인가", <b>인가</b>는 "이 사람이 <b>이것</b>을 해도 되는가"예요. 로그인은 인증일 뿐, 인가는 요청마다 따로 확인해야 해요.',show:['web','app','db'],
  flow:[['web','app','q','GET /orders/42'],['app','db','q','WHERE id = 42'],['db','app','ok','user 9의 주문'],['app','web','bad','200: 남의 주소']],c:['성준 (7)','로그인됨','확인 안 함','정보 유출'],w:3},
 {note:['app','id와 주인을 함께 확인'],t:'번호만 바꿔 보기를 막아요: 소유자 확인',tag:'IDOR',cap:'소유자 확인',b:'요청한 id를 그대로 믿고 꺼내 주는 실수를 <b>IDOR</b>(안전하지 않은 직접 객체 참조)라고 해요. 조회할 때 <b>로그인한 사람이 주인인지</b>를 같이 조건에 넣어요.<pre>Order order = orderRepository\n    .findByIdAndUserId(id, loginUserId)\n    .orElseThrow(() -&gt; new NotFound());\n// 남의 것이면 404 (있다는 사실도 숨김)</pre>',i:'번호가 1, 2, 3처럼 이어지면 더 쉽게 노려져요. 추측하기 어려운 공개 ID를 쓰더라도 <b>소유자 확인은 빼면 안 돼요</b>. 숨기는 것은 막는 것이 아니에요.',show:['web','app','db'],
  flow:[['web','app','q','GET /orders/42'],['app','db','q','id = 42 AND user_id = 7'],['db','app','ok','없음'],['app','web','bad','404']],c:['성준 (7)','로그인됨','주인 확인','404'],good:2},
 {note:['pol','/admin/** → ADMIN만'],t:'역할로 묶기: RBAC',tag:'역할',cap:'역할(RBAC)',b:'권한을 사람마다 하나하나 주면 관리가 안 돼요. <b>역할</b>을 만들고 역할에 권한을 붙인 뒤, 사람에게 역할을 줘요. 이걸 <b>RBAC</b>(역할 기반 접근 제어)라고 해요.<pre>USER   내 주문 보기, 주문하기\nSELLER 내 상품 관리, 내 상품의 주문 보기\nADMIN  모든 주문 보기, 환불, 회원 정지</pre>',i:'역할은 적고 굵게 시작하세요. 역할이 사람 수만큼 늘어나면 RBAC의 장점이 사라져요.',show:ALL,
  flow:[['adm','app','q','GET /admin/orders'],['app','pol','q','ADMIN?'],['pol','app','ok','허용'],['web','app','q','GET /admin/orders'],['app','web','bad','403']],c:['역할','USER · ADMIN','역할로 판단','403'],good:2},
 {note:['app','URL 규칙 + 메서드 규칙'],t:'Spring Security로 적기',tag:'Spring',cap:'Spring 설정',b:'넓은 규칙은 URL로, 데이터마다 다른 규칙은 메서드에 적어요.<pre>http.authorizeHttpRequests(a -&gt; a\n  .requestMatchers("/admin/**")\n      .hasRole("ADMIN")\n  .requestMatchers("/api/**")\n      .authenticated()\n  .anyRequest().denyAll());\n\n@PreAuthorize(\n  "#userId == principal.id"\n  + " or hasRole(\'ADMIN\')")\nList&lt;Order&gt; orders(Long userId)</pre>',i:'마지막 줄 <code>denyAll()</code>처럼 <b>명시하지 않은 것은 거부</b>하는 쪽으로 두면, 새 API를 만들고 규칙을 깜빡해도 열리지 않아요.',show:ALL,
  flow:[['web','app','q','GET /api/users/9/orders'],['app','pol','q','7 == 9?'],['pol','app','bad','아니오'],['app','web','bad','403']],c:['성준 (7)','USER','메서드 보안','403'],good:2},
 {note:['pol','지점 = 강남점, 09~18시'],t:'역할만으로 부족할 때: 속성으로 판단',tag:'ABAC',cap:'속성(ABAC)',b:'"매장 직원은 <b>자기 지점</b> 주문만 환불할 수 있고, <b>근무 시간</b>에만, <b>10만 원 이하</b>만" 같은 규칙은 역할 하나로 못 담아요. 사람·데이터·상황의 <b>속성</b>을 보고 판단하는 방식을 <b>ABAC</b>라고 해요.<pre>허용 if 사용자.역할 == STAFF\n     and 사용자.지점 == 주문.지점\n     and 금액 &lt;= 100000\n     and 지금 in 근무 시간</pre>',i:'규칙이 코드 여기저기 흩어지면 아무도 전체를 몰라요. 판단을 <b>한 곳</b>(정책 클래스나 정책 서버)에 모아 두면 검토와 테스트가 쉬워요.',show:ALL,
  flow:[['adm','app','q','환불 요청'],['app','pol','q','지점·금액·시간'],['pol','app','ok','허용'],['app','db','q','환불 기록'],['db','app','ok','']],c:['직원','STAFF + 지점','속성으로','조건부 허용'],good:2},
 {note:['app','누군지 몰라요 vs 안 돼요'],t:'401과 403은 달라요',tag:'응답',cap:'401과 403',b:'<pre>401 Unauthorized  인증 안 됨 (누군지 모름)\n                  → 로그인하세요\n403 Forbidden     인증은 됨, 권한 없음\n                  → 로그인해도 안 돼요\n404 Not Found     남의 것의 존재를 숨길 때</pre>이름이 헷갈리지만 401은 사실 "인증 필요"예요. 프론트는 401이면 로그인 화면으로, 403이면 "권한이 없어요" 안내로 나눠 처리해요.',i:'토큰이 만료된 것은 401(다시 로그인하거나 갱신), 운영자 화면에 들어온 일반 회원은 403이에요.',show:['web','adm','app'],
  flow:[['web','app','q','토큰 없음'],['app','web','bad','401'],['web','app','q','토큰 있음, /admin'],['app','web','bad','403']],c:['성준','–','상태 코드','401 / 403']},
 {note:['app','버튼 숨김은 보안이 아님'],t:'최소 권한과 서버에서 확인',tag:'원칙',cap:'원칙',b:'화면에서 "삭제" 버튼을 숨겨도 누구나 API를 직접 부를 수 있어요. <b>판단은 반드시 서버에서</b> 해요. 그리고 필요한 만큼만 권한을 주고(<b>최소 권한</b>), 정하지 않은 것은 거부하고(<b>기본 거부</b>), 누가 무엇을 했는지 남겨요(<b>감사 로그</b>).',i:'DB 계정, 클라우드 키, 사내 도구 계정에도 같은 원칙이 적용돼요. 사람이 떠나거나 역할이 바뀌면 권한도 바로 거둬요.',show:ALL,
  flow:[['web','app','q','DELETE /orders/42 (직접 호출)'],['app','pol','q','확인'],['pol','app','bad','거부'],['app','web','bad','403'],['app','db','q','감사 로그 기록'],['db','app','ok','']],c:['성준','최소 권한','기본 거부','감사 로그'],good:2},
 {note:['pol','요청마다, 서버에서'],t:'정리',tag:'정리',cap:'정리',b:'<pre>인증    누구인가 (로그인)\n인가    이걸 해도 되는가 (요청마다)\nIDOR    id만 믿지 말고 주인까지 확인\nRBAC    역할에 권한을 붙임\nABAC    사람·데이터·상황의 속성으로\n401/403 누군지 모름 / 권한 없음</pre>',i:'인가 버그는 테스트로 잡기 좋아요. "남의 id로 요청하면 403 또는 404"를 API마다 통합 테스트로 적어 두세요.',show:ALL,
  flow:[['web','app','q','요청'],['app','pol','q','판단'],['pol','app','ok','']],c:['인증 후','역할 · 속성','서버에서','테스트로 지키기'],good:2}
];
const LEARN=[['인증과 인가의 차이',0],['IDOR와 소유자 확인',1],['역할 기반 접근 제어',2],['URL 규칙과 메서드 보안',3],['속성 기반 판단',4],['401과 403',5],['최소 권한과 기본 거부',6]];
