const N={
  web:{x:60,y:330,label:'관리자 화면',k:'laptop'},
  app:{x:255,y:220,label:'주문 서버',sub:'주문 저장·조회',k:'server',tone:'blue',icon:'server'},
  flat:{x:450,y:110,label:'orders_all',sub:'모든 걸 한 표에',k:'db',tone:'red'},
  ord:{x:450,y:330,label:'orders',sub:'주문 머리',k:'db'},
  cust:{x:645,y:220,label:'customers',sub:'고객',k:'db',tone:'green'},
  item:{x:645,y:440,label:'order_items',sub:'주문 줄',k:'db',tone:'amber'},
  prod:{x:840,y:330,label:'products',sub:'상품',k:'db',tone:'blue'}
};
const LINKS=[['web','app'],['app','flat'],['app','ord'],['ord','cust'],['ord','item'],['item','prod']];
const S=[
 {note:['flat','고객·상품이 줄마다 반복'],t:'엑셀처럼 한 표에 다 넣었어요',tag:'상황',cap:'한 테이블',b:'처음 만든 주문 테이블은 엑셀처럼 한 줄에 모든 걸 담았어요.<pre>주문 고객  전화          상품   가격\n101  성준  010-1111-2222 펜     1500\n102  성준  010-1111-2222 노트   3000\n103  지우  010-3333-4444 펜     1500</pre>',i:'처음엔 편해 보여요. 그런데 <b>같은 정보가 여러 줄에 반복</b>되고 있어요. 성준의 전화번호가 두 번, 펜 가격이 두 번이에요.',show:['web','app','flat'],
  flow:[['web','app','q','주문 목록'],['app','flat','q','SELECT *'],['flat','app','ok','한 번에 다']],c:['1개','많음','–','쉬움']},
 {note:['flat','전화번호 불일치'],t:'반복이 부르는 세 가지 사고',tag:'문제',cap:'이상 현상',b:'<b>수정 이상</b>: 성준이 번호를 바꾸면 주문 줄을 전부 고쳐야 하고, 하나라도 놓치면 번호가 두 개가 돼요. <b>삽입 이상</b>: 아직 주문이 없는 고객은 저장할 칸이 없어요. <b>삭제 이상</b>: 지우의 유일한 주문을 지우면 지우의 정보도 함께 사라져요.',i:'이 세 가지를 <b>이상 현상</b>이라고 해요. 원인은 하나, 서로 다른 것(고객, 상품, 주문)이 한 표에 섞여 있다는 거예요.',show:['web','app','flat'],
  flow:[['app','flat','q','성준 번호 변경'],['flat','app','bad','101만 바뀜, 102는 옛 번호']],c:['1개','많음','수정·삽입·삭제','쉬움'],w:2},
 {note:['flat','칸 하나에 값 하나'],t:'1정규형: 칸 하나에 값 하나',tag:'1NF',cap:'1NF',b:'먼저 한 칸에 여러 값을 넣지 않아요. <code>상품: "펜, 노트"</code>처럼 넣으면 "펜을 산 주문"을 찾기도, 개수를 세기도 어려워요. 값마다 <b>줄을 나눠</b> 한 칸에는 값이 하나만 오게 해요.',i:'쉼표로 이어 붙인 문자열 칸이 보이면 테이블을 나눠야 한다는 신호예요.',show:['web','app','flat'],
  flow:[['app','flat','q','펜 산 주문?'],['flat','app','bad','LIKE "%펜%"']],c:['1개','많음','1NF 위반 정리','LIKE 검색 사라짐']},
 {note:['ord','customer_id만 남김'],t:'다른 것은 다른 테이블로',tag:'2NF · 3NF',cap:'분리',b:'고객 이름과 전화번호는 <b>주문이 아니라 고객</b>에 딸린 정보예요. 그래서 <code>customers</code>로 떼어 내고, 주문에는 <code>customer_id</code>만 남겨요. 상품 이름과 가격도 같은 이유로 <code>products</code>로 떼어 내요.',i:'원칙은 하나: 각 칸은 <b>그 테이블의 키에 대한 사실만</b> 담아요. 주문 테이블의 칸은 "주문"에 대한 것이어야 해요. 이게 2·3정규형이 말하는 핵심이에요.',show:['web','app','ord','cust'],
  flow:[['app','ord','q','주문 저장'],['ord','cust','q','customer_id = 7'],['app','ord','ok','번호 변경은 customers 한 줄만']],c:['3개','줄어듦','수정 이상 해결','JOIN 필요'],good:2},
 {note:['item','주문 ↔ 상품 다리'],t:'주문 하나에 상품 여러 개',tag:'관계',cap:'다대다',b:'주문 하나에 상품이 여러 개, 상품 하나도 여러 주문에 들어가요(<b>다대다</b>). 이럴 땐 가운데에 <code>order_items</code>를 두고 한 줄에 "어느 주문의 어느 상품을 몇 개"를 적어요.<pre>order_items\norder_id product_id qty price\n101      1          2   1500</pre>',i:'<code>price</code>를 여기 두는 이유: 상품 가격은 나중에 바뀌어도 <b>주문 당시 가격</b>은 그대로 남아야 하니까요. 중복처럼 보여도 의미가 다른 값이에요.',show:['web','app','ord','cust','item','prod'],
  flow:[['ord','item','q','101번 주문의 줄들'],['item','prod','q','product_id']],c:['4개','거의 없음','이상 현상 해결','JOIN 필요'],good:2},
 {note:['ord','FK로 연결'],t:'나눈 테이블은 키로 이어요',tag:'JOIN',cap:'외래 키',b:'나눈 테이블은 <b>외래 키</b>(FK)로 이어요. <code>orders.customer_id</code>는 반드시 존재하는 고객을 가리켜야 해서 DB가 잘못된 값을 막아 줘요. 화면에 보여 줄 땐 <b>JOIN</b>으로 다시 합쳐요.<pre>SELECT o.id, c.name\nFROM orders o\nJOIN customers c\n  ON c.id = o.customer_id;</pre>',i:'JOIN이 느릴까 걱정되면 이어 주는 칸(<code>customer_id</code>)에 <b>인덱스</b>를 둬요. 대부분 이걸로 충분히 빨라요.',show:['web','app','ord','cust','item','prod'],
  flow:[['web','app','q','주문 목록'],['app','ord','q','JOIN'],['ord','cust','ok','이름'],['ord','item','ok','상품 줄'],['app','web','ok','합쳐진 결과']],c:['4개','거의 없음','FK가 지켜 줌','인덱스로 빠르게'],good:2},
 {note:['ord','item_count 일부러 보관'],t:'일부러 중복하기: 역정규화',tag:'실무',cap:'역정규화',b:'주문 목록마다 상품 개수를 세려고 매번 <code>order_items</code>를 세면 느릴 수 있어요. 이럴 땐 <code>orders.item_count</code>처럼 <b>계산 결과를 일부러 저장</b>해요. 이게 <b>역정규화</b>예요.',i:'역정규화는 측정해 보고 <b>정말 느린 곳에만</b> 해요. 대신 값이 어긋나지 않게, 원본이 바뀌는 곳에서 함께 갱신하는 책임이 생겨요.',show:['web','app','ord','item'],
  flow:[['app','ord','q','목록 + 개수'],['ord','app','ok','JOIN 없이']],c:['4개','일부러 조금','갱신 책임','빨라짐'],w:2},
 {note:['app','먼저 정규화, 필요하면 역정규화'],t:'정리',tag:'정리',cap:'정리',b:'<pre>1NF  칸 하나에 값 하나\n2NF  키 일부에만 딸린 정보는 분리\n3NF  키가 아닌 칸에 딸린 정보는 분리\n다대다 가운데 연결 테이블</pre>정규화는 <b>같은 사실을 한 곳에만</b> 적어 두는 일이에요. 그래야 바꿀 때 한 곳만 바꾸면 돼요.',i:'설계 순서: 먼저 정규화로 깔끔하게, 그다음 실제 쿼리를 재 보고 <b>느린 곳만</b> 인덱스나 역정규화로 보완해요.',show:['web','app','ord','cust','item','prod'],
  flow:[['app','ord','ok',''],['ord','cust','ok',''],['ord','item','ok',''],['item','prod','ok','']],c:['나눔','최소','방지','JOIN + 인덱스'],good:2}
];
const LEARN=[['한 테이블 설계의 문제',0],['수정·삽입·삭제 이상',1],['1정규형',2],['2·3정규형의 핵심',3],['다대다와 연결 테이블',4],['외래 키와 JOIN',5],['역정규화',6]];
