const N={
  web:{x:60,y:330,label:'관리자 화면',k:'laptop'},
  app:{x:255,y:220,label:'API 서버',sub:'VIP 주문 조회',k:'server',tone:'blue',icon:'api'},
  opt:{x:450,y:110,label:'옵티마이저',sub:'실행 계획 고르기',k:'server',tone:'orange',icon:'gear'},
  cust:{x:645,y:0,label:'customers',sub:'100만 명',k:'db',tone:'green'},
  ord:{x:645,y:220,label:'orders',sub:'1,000만 건',k:'db'},
  idx:{x:840,y:110,label:'인덱스',sub:'orders(customer_id)',k:'store',tone:'lav',icon:'db'}
};
const LINKS=[['web','app'],['app','opt'],['opt','cust'],['opt','ord'],['ord','idx']];
const S=[
 {note:['app','VIP의 주문 목록'],t:'VIP 고객의 주문을 보고 싶어요',tag:'상황',cap:'쿼리',b:'관리자 화면에서 VIP 고객 1,000명의 주문을 조회해요.<pre>SELECT c.name, o.id, o.total\nFROM customers c\nJOIN orders o\n  ON o.customer_id = c.id\nWHERE c.grade = \'VIP\';</pre>',i:'SQL에는 <b>무엇을</b> 원하는지만 적어요. <b>어떻게</b> 찾을지(어느 테이블부터, 인덱스를 쓸지)는 DB가 정해요.',show:['web','app','opt'],
  flow:[['web','app','q','VIP 주문'],['app','opt','q','SELECT … JOIN …']],c:['–','–','–','–']},
 {note:['opt','비용이 가장 싼 길'],t:'옵티마이저가 계획을 세워요',tag:'옵티마이저',cap:'실행 계획',b:'DB 안의 <b>옵티마이저</b>가 테이블 크기, 값의 분포 같은 <b>통계</b>를 보고 가능한 방법들의 비용을 어림해 가장 싼 <b>실행 계획</b>을 골라요. 이 계획은 <code>EXPLAIN</code>으로 볼 수 있어요.',i:'통계가 오래돼 실제와 다르면 엉뚱한 계획을 고르기도 해요. MySQL은 <code>ANALYZE TABLE</code>로 통계를 새로 고칠 수 있어요.',show:['web','app','opt','cust','ord'],
  flow:[['opt','cust','q','몇 명?'],['opt','ord','q','몇 건?'],['cust','opt','ok','VIP 1,000명'],['ord','opt','ok','1,000만 건']],c:['고르는 중','–','–','–']},
 {note:['cust','VIP 1,000명부터'],t:'기본 방식: 중첩 루프 조인',tag:'NL 조인',cap:'Nested Loop',b:'가장 흔한 방식은 <b>Nested Loop Join</b>이에요. 바깥 테이블(VIP 고객)을 한 줄씩 읽으면서, 줄마다 안쪽 테이블(orders)에서 짝을 찾아요.<pre>for (c : VIP 고객 1,000명)\n  for (o : c의 주문 찾기)\n    결과에 추가</pre>',i:'속도는 <b>안쪽에서 짝을 얼마나 빨리 찾느냐</b>에 달렸어요. 바깥이 1,000번 도니까 안쪽 찾기도 1,000번 반복돼요.',show:['web','app','opt','cust','ord'],
  flow:[['opt','cust','q','VIP 읽기'],['cust','opt','ok','고객 1명'],['opt','ord','q','이 고객 주문?']],c:['Nested Loop','customers','?','–']},
 {note:['ord','type: ALL · rows 1,000만'],t:'안쪽에 인덱스가 없으면',tag:'문제',cap:'풀 스캔',b:'<code>orders.customer_id</code>에 인덱스가 없으면, 고객 한 명의 주문을 찾을 때마다 <b>1,000만 건을 처음부터 끝까지</b> 훑어요. 그걸 1,000번 반복하면 100억 번 비교예요.<pre>EXPLAIN → orders  type: ALL\n          rows: 10,000,000</pre>',i:'EXPLAIN의 <code>type: ALL</code>은 <b>풀 테이블 스캔</b>이라는 뜻이에요. 큰 테이블에서 이게 보이면 가장 먼저 의심하세요.',show:['web','app','opt','cust','ord'],
  flow:[['opt','ord','bad','전부 훑기 × 1,000'],['ord','opt','bad','수십 초']],c:['Nested Loop','customers','풀 스캔','100억 번'],w:3},
 {note:['ord','type: ref · rows 12'],t:'인덱스 하나로 달라져요',tag:'개선',cap:'인덱스',b:'조인 키에 인덱스를 만들어요.<pre>CREATE INDEX idx_orders_customer\n  ON orders (customer_id);</pre>이제 고객 한 명의 주문은 인덱스에서 바로 찾아요. 평균 12건이면 1,000명 × 12건, <b>약 1만 줄</b>만 읽어요.',i:'EXPLAIN에 <code>type: ref</code>, <code>key: idx_orders_customer</code>가 보이면 인덱스로 찾고 있다는 뜻이에요. <b>조인 키에는 인덱스</b>가 기본이에요.',show:['web','app','opt','cust','ord','idx'],
  flow:[['opt','ord','q','customer_id = 7'],['ord','idx','q','인덱스 찾기'],['idx','ord','ok','12건 위치'],['ord','opt','ok','12건']],c:['Nested Loop','customers','인덱스','약 1만 줄'],good:3},
 {note:['opt','작은 쪽으로 해시 표'],t:'인덱스가 없을 때의 대안: 해시 조인',tag:'해시 조인',cap:'Hash Join',b:'양쪽 다 크고 인덱스가 없을 때는 <b>Hash Join</b>을 쓰기도 해요. 작은 쪽을 한 번 읽어 메모리에 <b>해시 표</b>를 만들고, 큰 쪽을 한 번 훑으며 표에서 짝을 바로 찾아요.',i:'각 테이블을 한 번씩만 읽으니 "풀 스캔 × 반복"보다 훨씬 나아요. MySQL은 8.0.18부터 지원해요. 주로 <b>같다(=) 조건</b>의 조인에 쓰고, 해시 표를 만들 메모리(<code>join_buffer_size</code>)를 써요.',show:['web','app','opt','cust','ord'],
  flow:[['opt','cust','q','한 번 읽기'],['cust','opt','ok','해시 표 만들기'],['opt','ord','q','한 번 훑으며 짝 찾기'],['ord','opt','ok','결과']],c:['Hash Join','작은 쪽','해시 표','각 1번씩'],good:2},
 {note:['cust','걸러서 작아진 쪽이 바깥'],t:'어느 테이블부터 읽을까',tag:'순서',cap:'드라이빙 테이블',b:'바깥(먼저 읽는) 테이블을 <b>드라이빙 테이블</b>이라고 해요. 조건으로 걸러서 <b>결과가 작아지는 쪽</b>이 바깥에 와야 안쪽 찾기 횟수가 줄어요. 여기서는 100만 명 중 VIP 1,000명이 남는 customers가 바깥이에요.',i:'<code>grade</code>에도 인덱스가 있으면 VIP를 찾는 것부터 빨라져요. 옵티마이저가 엉뚱한 순서를 고르면 통계를 갱신하거나 쿼리를 다듬어요.',show:['web','app','opt','cust','ord','idx'],
  flow:[['opt','cust','ok','바깥: 1,000명'],['opt','ord','ok','안쪽: 인덱스로']],c:['Nested Loop','customers (작게)','인덱스','약 1만 줄'],good:1},
 {note:['opt','EXPLAIN 먼저 보기'],t:'EXPLAIN 읽는 법 (MySQL)',tag:'정리',cap:'EXPLAIN',b:'<pre>type   ALL   풀 스캔 (주의)\n       index 인덱스 전체 훑기\n       range 범위로 찾기\n       ref   인덱스로 같은 값 찾기\n       const 한 줄 바로 찾기\nkey    실제 쓴 인덱스\nrows   읽을 것으로 예상한 줄 수\nExtra  Using filesort, Using temporary</pre>',i:'느린 조인은 순서대로 보세요. ① 조인 키에 인덱스가 있나 ② 바깥이 작은 쪽인가 ③ <code>rows</code>가 예상보다 크지 않나 ④ <code>Using temporary</code>, <code>filesort</code>가 붙었나.',show:['web','app','opt','cust','ord','idx'],
  flow:[['app','opt','q','EXPLAIN'],['opt','app','ok','계획 보기']],c:['상황별','작은 쪽','인덱스','rows로 확인'],good:2}
];
const LEARN=[['옵티마이저와 실행 계획',1],['Nested Loop Join',2],['풀 스캔이 위험한 이유',3],['조인 키 인덱스',4],['Hash Join',5],['드라이빙 테이블',6],['EXPLAIN 읽기',7]];
