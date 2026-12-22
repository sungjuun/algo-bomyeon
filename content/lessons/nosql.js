const N={
  web:{x:255,y:300,label:'주문 서버',k:'laptop'},
  app:{x:255,y:300,label:'주문 서버',sub:'Spring Boot',k:'server',tone:'blue',icon:'server'},
  rdb:{x:450,y:190,label:'MySQL',sub:'표 + JOIN + 트랜잭션',k:'db'},
  doc:{x:450,y:410,label:'MongoDB',sub:'문서(JSON) 통째로',k:'db',tone:'green'},
  kv:{x:60,y:190,label:'Redis',sub:'키 → 값',k:'redis',tone:'coral',icon:'key'},
  col:{x:60,y:410,label:'Cassandra',sub:'쓰기가 아주 많을 때',k:'db',tone:'amber'},
  btree:{x:645,y:80,label:'B-tree 페이지',sub:'제자리 고쳐 쓰기',k:'store',tone:'cream',icon:'split'},
  mem:{x:255,y:520,label:'memtable',sub:'메모리에 정렬해 모음',k:'store',tone:'lav',icon:'queue'},
  sst:{x:450,y:630,label:'SSTable 파일',sub:'디스크에 덧붙이기만',k:'store',tone:'cream',icon:'db'}
};
const LINKS=[['app','rdb'],['app','doc'],['app','kv'],['app','col'],['rdb','btree'],['col','mem'],['mem','sst']];
const FOUR=['app','rdb','doc','kv','col'];
const S=[
 {note:['rdb','orders ⋈ order_items ⋈ products'],t:'주문 데이터를 어디에 둘까요',tag:'시작',cap:'관계형 DB',b:'지금까지는 MySQL 같은 <b>관계형 DB</b>를 썼어요. 데이터를 <b>표</b>로 나눠 담고(정규화), 필요할 때 JOIN으로 합쳐요. 스키마가 정해져 있고 트랜잭션이 강력해요.<pre>SELECT o.id, p.name, i.qty\nFROM orders o\nJOIN order_items i ON i.order_id = o.id\nJOIN products p ON p.id = i.product_id\nWHERE o.user_id = 7;</pre>',i:'NoSQL은 "SQL을 안 쓴다"보다 <b>"표와 JOIN이 아닌 다른 모양으로 담는다"</b>에 가까워요. 모양이 다르면 잘하는 일도 달라요.',show:['app','rdb'],
  flow:[['app','rdb','q','JOIN 3개'],['rdb','app','ok','주문 + 상품']],c:['표 (행·열)','JOIN','트랜잭션','스키마 고정'],good:2},
 {note:['doc','주문 하나 = 문서 하나'],t:'문서 DB: 함께 읽는 것은 함께 담기',tag:'문서',cap:'문서 DB',b:'MongoDB 같은 <b>문서 DB</b>는 주문과 주문 항목을 <b>JSON 문서 하나</b>에 통째로 담아요. 한 번 읽으면 끝이라 JOIN이 필요 없고, 문서마다 필드가 달라도 돼요.<pre>{ "_id": 1042, "userId": 7,\n  "items": [\n    {"name": "키보드", "qty": 1},\n    {"name": "마우스", "qty": 2} ],\n  "status": "PAID" }</pre>',i:'상품 이름이 바뀌면 그 이름을 담은 문서를 모두 고쳐야 해요. <b>읽는 모양에 맞춰 중복을 허용</b>하는 대신, 여러 문서를 함께 바꾸는 일은 불편해져요.',show:['app','doc'],
  flow:[['app','doc','q','find({_id: 1042})'],['doc','app','ok','문서 하나로 끝']],c:['문서 (JSON)','_id로 한 번에','문서 단위','중복 허용'],good:1},
 {note:['kv','GET session:9f2c → 0.2ms'],t:'키-값: 가장 단순하고 가장 빠른 사전',tag:'키-값',cap:'키-값',b:'Redis 같은 <b>키-값 저장소</b>는 키 하나에 값 하나를 담는 거대한 HashMap이에요. 메모리에 두면 아주 빨라서 세션, 캐시, 카운터, 순위표에 써요.<pre>SET session:9f2c "{userId:7}" EX 1800\nGET session:9f2c\nINCR stock:42\nZADD rank 980 user:7</pre>',i:'키를 모르면 찾을 수가 없어요. "가격이 1만 원 이하인 상품" 같은 <b>조건 검색이나 JOIN은 못 해요</b>. 원본은 다른 DB에 두고 빠른 길로 쓰는 경우가 많아요.',show:['app','kv'],
  flow:[['app','kv','q','GET session:9f2c'],['kv','app','ok','0.2ms']],c:['키 → 값','키로만','아주 빠름','조건 검색 ✕'],good:2},
 {note:['col','파티션 키 = 기기 ID'],t:'와이드 컬럼: 쓰기가 끝없이 쏟아질 때',tag:'분산',cap:'와이드 컬럼',b:'Cassandra 같은 <b>와이드 컬럼 DB</b>는 처음부터 여러 서버에 나눠 담도록 만들어졌어요. <b>파티션 키</b>로 서버를 정하고, 서버를 늘리면 쓰기 처리량도 거의 그만큼 늘어요. 배송 위치 기록, 로그, 센서 값처럼 쓰기가 아주 많은 데이터에 써요.<pre>CREATE TABLE locations (\n  device_id text, at timestamp, lat double,\n  PRIMARY KEY (device_id, at));\n-- device_id로 서버, 그 안은 at 순서</pre>',i:'쿼리를 먼저 정하고 그 모양대로 테이블을 만들어요. 나중에 다른 조건으로 찾고 싶으면 <b>테이블을 하나 더</b> 만들어야 해요. 복제본끼리는 잠시 달라질 수 있는 <b>최종 일관성</b>이 기본이에요.',show:['app','col'],
  flow:[['app','col','q','INSERT ×5만/초'],['col','app','ok','나눠서 저장']],c:['파티션 + 정렬','파티션 키로','아주 많이','쿼리 먼저 설계'],good:2},
 {note:['btree','16KB 페이지를 고쳐 씀'],t:'저장 엔진 1: B-tree는 제자리에서 고쳐요',tag:'엔진',cap:'B-tree',b:'MySQL InnoDB는 데이터를 <b>B-tree</b> 페이지(16KB)에 정렬해 담아요. 값을 바꾸면 <b>그 페이지를 찾아가 고쳐</b> 써요. 찾을 때는 나무를 몇 단계만 내려가면 되니 읽기가 빠르고 고르게 나와요.',i:'쓰기마다 디스크의 여기저기를 고치게 돼요(랜덤 쓰기). 쓰기가 아주 많으면 이게 병목이 돼요. 그래서 반대 방향으로 만든 엔진이 있어요.',show:['app','rdb','btree'],
  flow:[['app','rdb','q','UPDATE price'],['rdb','btree','q','페이지 찾아가 고치기'],['btree','rdb','ok',''],['rdb','app','ok','완료']],c:['B-tree','3~4단계','제자리 수정','랜덤 쓰기'],w:3},
 {note:['sst','가끔 합치기 (compaction)'],t:'저장 엔진 2: LSM 트리는 모았다가 덧붙여요',tag:'엔진',cap:'LSM 트리',b:'Cassandra, RocksDB는 <b>LSM 트리</b>를 써요. 쓰기는 일단 메모리의 <b>memtable</b>에 정렬해 모으고(장애 대비 로그도 함께), 가득 차면 <b>새 파일로 한 번에 덧붙여요</b>. 디스크를 고치지 않고 이어 쓰기만 하니 쓰기가 아주 빨라요.',i:'대신 읽을 때 여러 파일을 뒤져야 해서 느려질 수 있어요. 그래서 파일을 주기적으로 <b>합치고</b>(compaction), "이 파일엔 그 키가 없다"를 빨리 알려 주는 <b>블룸 필터</b>를 파일마다 둬요.',show:['app','col','mem','sst'],
  flow:[['app','col','q','쓰기'],['col','mem','q','memtable에 모으기'],['col','app','ok','바로 완료'],['mem','sst','ok','가득 차면 파일로']],c:['LSM','여러 파일','덧붙이기','읽기 · 합치기 비용'],good:2},
 {note:['app','데이터마다 알맞은 곳에'],t:'하나만 고르지 않아도 돼요',tag:'고르기',cap:'고르는 법',b:'한 서비스 안에서도 데이터마다 성격이 달라요. 주문·결제는 MySQL, 세션과 캐시는 Redis, 배송 위치 기록은 Cassandra처럼 <b>데이터의 모양과 읽는 방식</b>에 맞춰 골라요.<pre>돈·재고, 정합성 중요   → 관계형\n통째로 읽는 다양한 모양 → 문서\n키로만 빠르게          → 키-값\n쓰기 폭주, 서버 확장   → 와이드 컬럼\n문장 검색              → 검색 엔진</pre>',i:'DB가 늘수록 운영할 것도 늘어요. 처음에는 <b>관계형 하나로 시작</b>하고, 분명한 이유(측정한 병목)가 생길 때 더하는 편이 안전해요.',show:FOUR,
  flow:[['app','rdb','q','결제'],['rdb','app','ok',''],['app','kv','q','세션'],['kv','app','ok',''],['app','col','q','위치 기록'],['col','app','ok','']],c:['여러 DB','데이터마다','나눠서','운영 비용'],good:1},
 {note:['rdb','시작은 관계형'],t:'정리',tag:'정리',cap:'정리',b:'<pre>관계형    표, JOIN, 트랜잭션, 스키마\n문서      JSON 통째로, 유연, 중복 허용\n키-값     키로만, 아주 빠름 (메모리)\n와이드 컬럼 파티션 키로 분산, 쓰기 확장\nB-tree    제자리 수정, 읽기에 강함\nLSM       덧붙이기, 쓰기에 강함</pre>',i:'면접에서 "NoSQL이 더 빠른가요?"라는 질문에는 <b>"무엇을 할 때요?"</b>로 답하면 좋아요. 잘하는 일을 위해 무엇을 포기했는지가 핵심이에요.',show:FOUR,
  flow:[['app','rdb','q',''],['rdb','app','ok',''],['app','doc','q',''],['doc','app','ok','']],c:['모양이 다름','찾는 법','쓰기','포기한 것'],good:3}
];
const LEARN=[['관계형 DB의 강점',0],['문서 DB',1],['키-값 저장소',2],['와이드 컬럼과 최종 일관성',3],['B-tree 저장 엔진',4],['LSM 트리와 compaction',5],['데이터마다 골라 쓰기',6]];
