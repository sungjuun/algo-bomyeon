const N={
  minji:{x:75,y:320,label:'성준',k:'person'},
  web:{x:215,y:265,label:'브라우저',k:'laptop'},
  app:{x:420,y:250,label:'앱 서버',sub:'상품 상세 API',k:'server'},
  cache:{x:620,y:105,label:'캐시',sub:'Redis',k:'redis'},
  db:{x:620,y:360,label:'상품 DB',sub:'products',k:'db'}
};
const LINKS=[['minji','web'],['web','app'],['app','cache'],['app','db']];
const S=[
 {t:'상품 페이지가 느려요',tag:'문제',cap:'느린 페이지',b:'인기 상품 페이지를 열 때마다 서버는 DB에서 상품, 재고, 리뷰 요약을 조인해 가져와요. 한 번에 300ms. 같은 상품을 수천 명이 보는데 매번 같은 계산을 반복해요.',i:'같은 질문에 같은 답을 매번 새로 계산하고 있다면 캐시를 생각할 때예요.',show:['minji','web','app','db'],flow:[['minji','web','q','상품 42'],['web','app','q','GET /products/42'],['app','db','q','조인 쿼리'],['db','app','bad','300ms']],c:['–','300ms','–','100%'],w:1},
 {t:'캐시: 계산한 답을 잠깐 적어두기',tag:'원리',cap:'캐시',b:'메모리 기반 저장소(Redis)에 "상품 42의 결과"를 잠깐 적어 두면, 다음엔 DB를 거치지 않고 바로 꺼낼 수 있어요. 메모리는 디스크보다 훨씬 빠르지만 비싸고 작아요.',i:'캐시는 "자주 쓰고, 조금 늦어도 괜찮은" 데이터에 어울려요.',show:['minji','web','app','cache','db'],flow:[['app','cache','q','product:42 ?']],c:['–','–','–','–']},
 {note:["cache","product:42 → 없음"],t:'처음엔 없어요: 캐시 미스',tag:'흐름',cap:'미스',b:'Cache-aside 패턴에서는 앱이 먼저 캐시에 물어봐요. 없으면(미스) DB에서 가져오고, 응답하기 전에 결과를 캐시에 저장해요.',i:'첫 요청은 캐시를 확인하는 만큼 오히려 조금 더 걸려요.',show:['minji','web','app','cache','db'],flow:[['app','cache','q','product:42 ?'],['cache','app','bad','MISS'],['app','db','q','조인 쿼리'],['db','app','ok','결과'],['app','cache','ok','저장 (TTL 5분)'],['app','web','ok','305ms']],c:['MISS','305ms','0%','100%']},
 {note:["cache","product:42 → HIT"],t:'두 번째부터: 캐시 적중',tag:'흐름',cap:'적중',b:'다른 사용자가 같은 상품을 열면 이번엔 캐시에 있어요(적중). DB에 가지 않고 바로 응답해요. 300ms가 3ms가 됐어요.',i:'적중률이 90%면 DB가 받는 요청은 10분의 1로 줄어요. 캐시는 속도와 함께 DB를 지켜요.',show:['minji','web','app','cache','db'],flow:[['app','cache','q','product:42 ?'],['cache','app','ok','HIT'],['app','web','ok','3ms']],c:['HIT','3ms','50%','50%'],good:1},
 {t:'유통기한: TTL',tag:'관리',cap:'TTL',b:'캐시에 넣을 때 유효 시간(TTL)을 붙여요. 5분이 지나면 자동으로 사라지고, 다음 요청이 DB에서 최신 값을 다시 가져와요.',i:'TTL이 길면 빠르지만 오래된 값을 보여줄 위험이 커져요. 데이터 성격에 맞춰 정해요.',show:['minji','web','app','cache','db'],flow:[['cache','cache','bad','TTL 만료'],['app','cache','q','product:42 ?'],['cache','app','bad','MISS → DB']],c:['만료','305ms','–','–'],note:['cache','product:42 · TTL 300초']},
 {note:["cache","DEL product:42"],t:'값이 바뀌면 지우기',tag:'관리',cap:'무효화',b:'관리자가 가격을 바꾸면 DB는 바뀌었지만 캐시는 예전 가격을 들고 있어요. 그래서 DB를 수정한 직후 해당 캐시 키를 <b>지워요</b>(무효화). 다음 요청이 새 값을 캐시에 채워요.',i:'"고친 다음 지우기"가 기본이에요. 캐시를 직접 고쳐 쓰면 동시 요청에서 순서가 꼬일 수 있어요.',show:['minji','web','app','cache','db'],flow:[['app','db','ok','가격 수정'],['app','cache','bad','DEL product:42'],['app','cache','q','다음 요청: MISS'],['app','db','q','새 값']],c:['무효화','–','–','–']},
 {note:["db","동시 조회 수백 건"],t:'만료 순간에 몰리면',tag:'함정',cap:'스탬피드',b:'인기 상품의 캐시가 만료되는 순간 수천 요청이 동시에 미스를 보고 <b>한꺼번에 DB로</b> 몰려요(캐시 스탬피드). 한 요청만 DB에 가게 잠그거나, 만료 전에 미리 갱신해서 막아요.',i:'캐시가 DB를 보호하던 만큼, 캐시가 비는 순간은 위험해요.',show:['minji','web','app','cache','db'],flow:[['cache','app','bad','동시 MISS ×1000'],['app','db','bad','DB 폭주']],c:['MISS 폭주','느림','급락','급증'],w:3},
 {t:'무엇을 캐시할까',tag:'정리',cap:'정리',b:'<b>잘 맞는 것</b>: 자주 읽고 가끔 바뀌는 데이터(상품 상세, 카테고리, 설정). <b>조심할 것</b>: 재고·잔액처럼 틀리면 안 되는 값은 캐시로 판단하지 않아요. 캐시는 측정 후에 붙여요.',i:'캐시는 빠른 대신 "조금 오래된 값"을 받아들이는 선택이에요.',show:['minji','web','app','cache','db'],flow:[['app','cache','ok','HIT 90%'],['app','db','q','10%만']],c:['HIT','3ms','90%','10%'],good:2}
];
const LEARN=[['캐시가 필요한 순간',0],['Cache-aside 흐름',3],['TTL',4],['캐시 무효화',5],['캐시 스탬피드',6],['캐시할 데이터 고르기',7]];
