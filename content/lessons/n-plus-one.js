const N={
  minji:{x:80,y:310,label:'성준',k:'person'},
  web:{x:220,y:255,label:'브라우저',k:'laptop'},
  app:{x:450,y:210,label:'API 서버',sub:'Spring · JPA',k:'server'},
  db:{x:630,y:345,label:'MySQL',sub:'orders · products',k:'db'}
};
const LINKS=[['minji','web'],['web','app'],['app','db']];
const S=[
 {t:'주문 목록에 상품 이름까지',tag:'상황',cap:'화면',b:'성준의 주문 목록 화면에는 주문 20개와 각 주문의 <b>상품 이름</b>이 함께 나와요. 코드는 단순해요. 주문을 가져오고, 반복문에서 <code>order.getProduct().getName()</code>을 부르죠.',i:'코드는 한 줄인데, 그 뒤에서 쿼리가 몇 번 나갈까요?',show:['minji','web','app','db'],flow:[['minji','web','q','내 주문'],['web','app','q','GET /orders']],c:['–','–','–','20']},
 {t:'첫 번째 쿼리: 주문 20개',tag:'흐름',cap:'쿼리 1',b:'먼저 <code>SELECT * FROM orders WHERE user_id = ? LIMIT 20</code> 한 번으로 주문 20개를 가져와요. 여기까지는 문제없어요.',i:'이때 상품 정보는 아직 가져오지 않았어요. 가짜 객체(프록시)만 들어 있어요.',show:['minji','web','app','db'],flow:[['app','db','q','SELECT orders LIMIT 20'],['db','app','ok','주문 20개']],c:['1','5ms','지연 로딩','20']},
 {t:'그리고 20번 더',tag:'문제',cap:'+20',b:'반복문이 상품 이름을 꺼낼 때마다 상품 조회 쿼리가 한 번씩 나가요. <code>SELECT * FROM products WHERE id = 3</code>, <code>… id = 7</code>, … 주문 20개면 20번. 합쳐서 <b>21번</b>이에요.',i:'처음 1번(N 목록) + 항목마다 1번씩(N번)이라서 "N+1 문제"라고 불러요.',show:['minji','web','app','db'],flow:[['app','db','q','products id=3'],['db','app','q',''],['app','db','q','id=7'],['db','app','q',''],['app','db','bad','… ×20']],c:['21','420ms','지연 로딩','20'],w:0,note:['app','SQL 로그 21줄']},
 {note:["app","SQL 로그 101줄"],t:'100개면 101번',tag:'문제',cap:'커지는 비용',b:'페이지 크기를 100으로 늘리면 101번, 관리자 화면에서 1,000개를 보면 1,001번. 쿼리 하나는 빨라도 DB 왕복이 쌓여 화면이 수 초씩 걸려요.',i:'데이터가 적은 개발 환경에선 티가 안 나다가 운영에서 터지는 대표적인 문제예요.',show:['minji','web','app','db'],flow:[['app','db','bad','… ×100'],['db','app','bad','2.1초']],c:['101','2.1s','지연 로딩','100'],w:0},
 {t:'왜 이렇게 될까',tag:'원리',cap:'지연 로딩',b:'JPA의 <code>@ManyToOne(fetch = LAZY)</code>는 연관된 상품을 <b>실제로 쓰는 순간</b> 조회해요. 필요 없을 땐 안 가져와서 좋지만, 반복문 안에서 쓰면 항목마다 조회가 따로 나가요.',i:'지연 로딩 자체는 나쁜 게 아니에요. "목록에서 연관 데이터를 함께 쓸 때"만 주의하면 돼요.',show:['minji','web','app','db'],flow:[['app','app','q','프록시 → 실제 조회'],['app','db','q','products id=?']],c:['21','420ms','지연 로딩','20']},
 {note:["app","JOIN FETCH · SQL 1줄"],t:'해결 1: fetch join',tag:'해결',cap:'fetch join',b:'<code>SELECT o FROM Order o JOIN FETCH o.product</code>로 주문과 상품을 <b>한 번의 조인</b>으로 가져와요. 쿼리 1번이면 끝나요.',i:'단, 컬렉션(1:N)을 fetch join하면서 페이징하면 메모리에서 페이징하게 되니 주의해요.',show:['minji','web','app','db'],flow:[['app','db','ok','JOIN FETCH product'],['db','app','ok','한 번에 20행']],c:['1','15ms','fetch join','20'],good:0},
 {note:["app","IN (20개) · SQL 2줄"],t:'해결 2: 묶어서 조회',tag:'해결',cap:'배치 조회',b:'<code>default_batch_fetch_size</code>나 <code>@BatchSize</code>를 쓰면 상품을 하나씩이 아니라 <code>WHERE id IN (3, 7, …)</code>로 <b>한 번에</b> 가져와요. 주문 1번 + 상품 1번 = 2번.',i:'페이징이 필요하거나 연관이 여러 개일 때 fetch join보다 다루기 쉬워요.',show:['minji','web','app','db'],flow:[['app','db','ok','orders LIMIT 20'],['app','db','ok','products IN (…)'],['db','app','ok','2번 만에 끝']],c:['2','18ms','IN 배치 조회','20'],good:0},
 {t:'쿼리 수를 세는 습관',tag:'정리',cap:'습관',b:'개발 중에 SQL 로그(p6spy, Hibernate statistics)를 켜 두고, 화면 하나에 쿼리가 몇 번 나가는지 확인해요. 테스트에서 "이 API는 쿼리 3번 이하"처럼 개수를 검사할 수도 있어요.',i:'응답 시간보다 쿼리 개수가 먼저 문제를 알려줘요.',show:['minji','web','app','db'],flow:[['app','db','q','쿼리 로그'],['db','app','ok','화면당 쿼리 수 확인']],c:['측정','–','상황별 선택','–']}
];
const LEARN=[['N+1이 생기는 장면',2],['데이터가 늘수록 커지는 비용',3],['지연 로딩의 동작',4],['fetch join',5],['IN 배치 조회',6],['쿼리 수를 세는 습관',7]];
