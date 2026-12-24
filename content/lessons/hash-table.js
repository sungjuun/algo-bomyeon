const N={
  web:{x:60,y:300,label:'로그인 처리',k:'laptop'},
  hf:{x:255,y:190,label:'해시 함수',sub:'key → 칸 번호',k:'server',tone:'orange',icon:'gear'},
  b0:{x:450,y:80,label:'칸 0',sub:'jiwoo',k:'store',tone:'amber',icon:'store'},
  b1:{x:645,y:190,label:'칸 1',sub:'sungjun',k:'store',tone:'amber',icon:'store'},
  b2:{x:450,y:300,label:'칸 2',sub:'비어 있음',k:'store',tone:'cream',icon:'store'}
};
const LINKS=[['web','hf'],['hf','b0'],['hf','b1'],['hf','b2']];
const S=[
 {note:['web','100만 명을 처음부터?'],t:'목록에서 찾으면 오래 걸려요',tag:'문제',cap:'목록 탐색',b:'회원 100만 명이 리스트에 들어 있어요. 아이디 <code>sungjun</code>으로 회원을 찾으려면 앞에서부터 하나씩 비교해야 해요. 운이 나쁘면 100만 번이에요.',i:'리스트 탐색은 <b>O(n)</b>이에요. 데이터가 늘수록 그만큼 느려져요. 찾는 값으로 <b>위치를 바로 계산</b>할 수 있다면 어떨까요?',show:['web'],
  flow:[],c:['하나씩 비교','–','–','O(n)'],w:3},
 {note:['hf','hash("sungjun") % 3 = 1'],t:'해시 함수가 칸 번호를 정해요',tag:'저장',cap:'해시 함수',b:'<b>해시 테이블</b>은 칸(버킷)이 여러 개인 배열이에요. 키를 <b>해시 함수</b>에 넣으면 숫자가 나오고, 그 숫자를 칸 수로 나눈 나머지가 들어갈 칸 번호예요.<pre>map.put("sungjun", member);\n// hash("sungjun") % 3 → 1번 칸</pre>',i:'같은 키를 넣으면 해시 함수는 <b>항상 같은 번호</b>를 돌려줘요. 그래서 나중에 다시 찾아올 수 있어요.',show:['web','hf','b0','b1','b2'],
  flow:[['web','hf','q','put("sungjun")'],['hf','b1','ok','1번 칸에 저장']],c:['해시 계산','1번 칸','–','–']},
 {note:['b1','바로 찾음'],t:'찾을 때도 같은 계산 한 번',tag:'조회',cap:'조회',b:'<code>map.get("sungjun")</code>을 하면 똑같이 해시를 계산해 1번 칸으로 <b>바로</b> 가요. 회원이 100만 명이어도 계산 한 번이면 칸에 도착해요. 코딩 테스트 단골인 "합이 x인 두 수"도 해시로 한 번 훑기예요.<pre>Map&lt;Integer, Integer&gt; idx = new HashMap&lt;&gt;();\nfor (int i = 0; i &lt; a.length; i++) {\n  Integer j = idx.get(x - a[i]);\n  if (j != null) return new int[]{j, i};\n  idx.put(a[i], i);\n}</pre>',i:'평균적으로 넣기, 찾기, 지우기가 모두 <b>O(1)</b>이에요. 해시 테이블이 어디에나 쓰이는 이유예요.',show:['web','hf','b0','b1','b2'],
  flow:[['web','hf','q','get("sungjun")'],['hf','b1','ok','1번 칸'],['b1','hf','ok','회원 정보']],c:['해시 계산','1번 칸','없음','평균 O(1)'],good:3},
 {note:['b1','sungjun → mina 줄줄이'],t:'다른 키가 같은 칸에 오면: 충돌',tag:'충돌',cap:'충돌',b:'칸 수는 유한하니 다른 키가 <b>같은 칸 번호</b>를 받을 수 있어요(<b>충돌</b>). 자바 <code>HashMap</code>은 한 칸 안에 목록으로 줄줄이 달아 둬요(체이닝). 찾을 땐 그 칸 안에서 <code>equals</code>로 하나씩 비교해요.',i:'한 칸에 너무 많이 몰리면 느려져요. 자바 8부터는 한 칸에 8개 넘게 쌓이고 테이블이 충분히 크면 그 칸을 <b>트리로 바꿔</b> 최악의 경우도 줄여요.',show:['web','hf','b0','b1','b2'],
  flow:[['web','hf','q','put("mina")'],['hf','b1','bad','또 1번 칸']],c:['해시 계산','1번 칸','2개 체이닝','칸 안은 하나씩'],w:2},
 {note:['b2','75% 차면 2배로'],t:'붐비면 칸을 늘려요',tag:'리사이즈',cap:'리사이즈',b:'칸이 너무 차면 충돌이 늘어요. 그래서 <code>HashMap</code>은 저장 개수가 칸 수의 <b>75%</b>(load factor 0.75)를 넘으면 칸을 <b>2배</b>로 늘리고 모든 항목을 새 칸에 다시 나눠 담아요.',i:'다시 담는 그 순간은 O(n)이에요. 넣을 개수를 미리 알면 처음부터 크게 만들어 두면 좋아요.',show:['web','hf','b0','b1','b2'],
  flow:[['hf','b0','wait','다시 배치'],['hf','b1','wait','다시 배치'],['hf','b2','ok','새 칸 사용']],c:['해시 계산','칸 2배','충돌 감소','그 순간만 O(n)'],good:2},
 {note:['hf','equals 같으면 hashCode도 같게'],t:'키 객체의 약속: equals와 hashCode',tag:'자바',cap:'hashCode',b:'직접 만든 클래스를 키로 쓰면 <code>equals</code>와 <code>hashCode</code>를 <b>함께</b> 재정의해야 해요. 둘이 어긋나면 같은 키인데 다른 칸을 찾아가서 "넣었는데 못 찾는" 버그가 나요.<pre>record CouponKey(\n  long userId, String code) {}\n// record는 둘 다 자동 생성</pre>',i:'키로 쓴 객체의 값을 나중에 바꾸면 해시도 바뀌어 길을 잃어요. 키는 <b>바뀌지 않는 값</b>으로 만드세요.',show:['web','hf','b0','b1','b2'],
  flow:[['web','hf','q','get(같은 키?)'],['hf','b2','bad','다른 칸 → null']],c:['hashCode','엉뚱한 칸','–','못 찾음'],w:3},
 {note:['web','어디에나 해시'],t:'백엔드 곳곳의 해시 테이블',tag:'실무',cap:'실무',b:'<pre>HashMap            순서 없음, 가장 흔함\nLinkedHashMap      넣은 순서 유지\nTreeMap            키 정렬, O(log n)\nConcurrentHashMap  여러 스레드가 함께</pre>캐시, 중복 체크(<code>HashSet</code>), 세는 일(단어별 개수)에 쓰고, Redis도 키로 값을 바로 찾는 해시 테이블 구조예요.',i:'여러 스레드가 같은 <code>HashMap</code>을 함께 바꾸면 데이터가 깨질 수 있어요. 공유한다면 <code>ConcurrentHashMap</code>을 써요.',show:['web','hf','b0','b1','b2'],
  flow:[['web','hf','q','캐시 조회'],['hf','b0','ok','적중']],c:['상황별','바로','관리됨','평균 O(1)'],good:3},
 {note:['hf','계산으로 위치 찾기'],t:'정리',tag:'정리',cap:'정리',b:'<pre>넣기·찾기·지우기  평균 O(1)\n충돌             체이닝, 심하면 트리\n리사이즈          75% 넘으면 2배\n순서             보장 안 함\n키               equals·hashCode·불변</pre>',i:'해시 테이블은 <b>정확히 같은 키</b>로 찾을 때 빨라요. "10~20 사이", "정렬해서 앞의 10개" 같은 범위·순서 질문에는 트리가 맞아요. DB 인덱스가 B-Tree인 이유이기도 해요.',show:['web','hf','b0','b1','b2'],
  flow:[['web','hf','q','key'],['hf','b1','ok','칸']],c:['해시 계산','바로','관리됨','평균 O(1)'],good:3}
];
const LEARN=[['목록 탐색의 한계',0],['해시 함수와 칸 번호',1],['평균 O(1) 조회',2],['충돌과 체이닝',3],['리사이즈와 load factor',4],['equals와 hashCode',5],['상황별 Map 고르기',6]];
