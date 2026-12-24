const N={
  web:{x:60,y:280,label:'구매 요청',k:'laptop'},
  t1:{x:255,y:170,label:'스레드 1',sub:'성준의 구매',k:'server',tone:'green',icon:'bolt'},
  t2:{x:255,y:390,label:'스레드 2',sub:'다른 사람 구매',k:'server',tone:'green',icon:'bolt'},
  lock:{x:450,y:280,label:'뮤텍스',sub:'열쇠는 하나',k:'store',tone:'amber',icon:'key'},
  sem:{x:450,y:280,label:'세마포어',sub:'허가 3개',k:'store',tone:'lav',icon:'key'},
  cnt:{x:645,y:170,label:'재고',sub:'stock = 1',k:'store',tone:'cream',icon:'store'},
  cnt0:{x:645,y:170,label:'재고',sub:'stock = 1',k:'store',tone:'cream',icon:'store'},
  ext:{x:645,y:390,label:'결제 API',sub:'동시 3건까지',k:'server',tone:'coral',icon:'api'}
};
const LINKS=[['web','t1'],['web','t2'],['t1','lock'],['t2','lock'],['lock','cnt'],['t1','sem'],['t2','sem'],['sem','ext'],['t1','cnt0'],['t2','cnt0']];
const S=[
 {note:['cnt0','stock = -1 ?!'],t:'마지막 하나를 둘이 샀어요',tag:'문제',cap:'경쟁 상태',b:'재고가 1개 남았어요. 두 스레드가 동시에 아래 코드를 실행하면, 둘 다 <code>stock &gt; 0</code>을 확인한 뒤 둘 다 하나씩 빼요. 결과는 <b>두 명 모두 구매 성공</b>, 재고는 -1.<pre>if (stock &gt; 0) {   // 둘 다 통과\n  stock--;          // 둘 다 실행\n}</pre>',i:'확인과 변경 사이에 다른 스레드가 끼어들 수 있는 게 문제예요. 이 구간을 <b>한 번에 한 스레드만</b> 지나가게 해야 해요.',show:['web','t1','t2','cnt0'],
  flow:[['web','t1','q','구매'],['web','t2','q','구매'],['t1','cnt0','q','stock=1 확인'],['t2','cnt0','q','stock=1 확인'],['t1','cnt0','bad','stock--'],['t2','cnt0','bad','stock--']],c:['없음','둘 다','–','초과 판매'],w:3},
 {note:['lock','이 안은 한 명씩'],t:'임계 구역',tag:'개념',cap:'임계 구역',b:'공유 데이터를 읽고 바꾸는 코드 구간을 <b>임계 구역</b>(critical section)이라고 해요. 이 구간에 동시에 둘이 들어가지 않게 하는 걸 <b>상호 배제</b>라고 하고, 그 도구가 <b>락</b>이에요.',i:'락은 임계 구역 입구의 열쇠라고 생각하면 돼요. 열쇠를 가진 스레드만 들어가고, 나머지는 문 앞에서 기다려요.',show:['web','t1','t2','lock','cnt'],
  flow:[['t1','lock','q','들어가도 돼?'],['t2','lock','q','들어가도 돼?']],c:['락','–','–','–']},
 {note:['lock','스레드 1이 잡음'],t:'뮤텍스: 열쇠는 하나',tag:'뮤텍스',cap:'잠금',b:'<b>뮤텍스</b>는 열쇠가 하나뿐인 락이에요. 스레드 1이 먼저 잡으면 스레드 2는 <b>잠들어서 기다려요</b>. 스레드 1은 안전하게 재고를 확인하고 1을 빼요.',i:'기다리는 스레드는 CPU를 쓰지 않고 대기 상태로 빠져요. 락이 풀리면 운영체제가 깨워 줘요.',show:['web','t1','t2','lock','cnt'],
  flow:[['t1','lock','ok','열쇠 획득'],['lock','cnt','ok','stock 1 → 0'],['t2','lock','wait','기다림']],c:['뮤텍스','스레드 1','스레드 2','–']},
 {note:['cnt','stock = 0 · 품절'],t:'풀리면 다음 차례',tag:'뮤텍스',cap:'해제',b:'스레드 1이 일을 마치고 <b>락을 풀면</b> 스레드 2가 깨어나 열쇠를 잡아요. 이번에는 <code>stock</code>이 0인 걸 보고 "품절"로 응답해요. 재고는 <b>정확히 1개만</b> 팔렸어요.',i:'락은 반드시 풀어야 해요. 예외가 나도 풀리도록 <code>finally</code>에서 해제하는 게 기본이에요.',show:['web','t1','t2','lock','cnt'],
  flow:[['t1','lock','ok','해제'],['t2','lock','ok','열쇠 획득'],['lock','cnt','q','stock=0 확인'],['lock','t2','bad','품절']],c:['뮤텍스','스레드 2','없음','정확히 1개'],good:3},
 {note:['lock','한 JVM 안에서만 유효'],t:'자바에서는 이렇게',tag:'코드',cap:'자바',b:'<pre>synchronized (this) {\n  if (stock &gt; 0) stock--;\n}\n\nlock.lock();          // ReentrantLock\ntry {\n  if (stock &gt; 0) stock--;\n} finally {\n  lock.unlock();\n}</pre>',i:'이 락은 <b>한 프로세스 안에서만</b> 통해요. 서버를 여러 대 띄우면 각자 다른 열쇠를 가지니, 그때는 DB 락이나 Redis 같은 <b>바깥의 공통 열쇠</b>가 필요해요(동시성 섹션에서 이어져요).',show:['web','t1','t2','lock','cnt'],
  flow:[['t1','lock','ok','lock()'],['lock','cnt','ok','stock--'],['t1','lock','ok','unlock()']],c:['synchronized · Lock','한 번에 하나','나머지','서버 1대 한정'],w:3},
 {note:['sem','허가 3개 중 3개 사용 중'],t:'세마포어: 자리가 N개',tag:'세마포어',cap:'세마포어',b:'결제 API가 <b>동시에 3건까지만</b> 받을 수 있대요. 이럴 땐 열쇠가 여러 개인 <b>세마포어</b>를 써요. 허가 3개를 나눠 주고, 다 나가면 다음 스레드는 하나가 반납될 때까지 기다려요.<pre>Semaphore sem = new Semaphore(3);\nsem.acquire();\ntry { pay(); } finally { sem.release(); }</pre>',i:'뮤텍스는 "한 명만", 세마포어는 "N명까지"예요. 커넥션 풀도 비슷한 원리로 동시에 쓰는 개수를 제한해요.',show:['web','t1','t2','sem','ext'],
  flow:[['t1','sem','ok','허가 받음'],['sem','ext','ok','결제 요청'],['t2','sem','wait','자리 없음 · 대기']],c:['세마포어 (3)','3건','스레드 2','외부 API 보호'],good:3},
 {note:['lock','서로 상대 락을 기다림'],t:'락끼리 꼬이면: 교착 상태',tag:'위험',cap:'교착 상태',b:'스레드 1은 재고 락을 잡고 포인트 락을 기다리고, 스레드 2는 포인트 락을 잡고 재고 락을 기다려요. 둘 다 <b>상대가 놓기만 기다리며 영원히 멈춰요</b>. 이게 <b>교착 상태</b>(데드락)예요.',i:'막는 법: 여러 락을 잡을 땐 <b>항상 같은 순서</b>로 잡기, <code>tryLock(타임아웃)</code>으로 오래 못 잡으면 포기하기, 락 잡은 채로 느린 작업(외부 호출) 하지 않기.',show:['web','t1','t2','lock'],
  flow:[['t1','lock','ok','재고 락 잡음'],['t2','lock','ok','포인트 락 잡음'],['t1','lock','wait','포인트 락 대기'],['t2','lock','bad','재고 락 대기']],c:['락 2개','둘 다','둘 다','멈춤'],w:3},
 {note:['lock','필요한 곳만, 짧게'],t:'정리',tag:'정리',cap:'정리',b:'<pre>          뮤텍스        세마포어\n동시 입장  1명           N명\n쓰임      공유 값 보호   개수 제한\n예        재고 차감      외부 API·풀</pre>락은 <b>정확함</b>을 주는 대신 <b>기다림</b>을 만들어요. 임계 구역은 꼭 필요한 줄만 감싸고, 그 안에서 느린 일을 하지 마세요.',i:'더 가벼운 방법도 있어요. 숫자 하나만 바꾸는 거라면 <code>AtomicInteger</code>처럼 CPU의 원자적 명령을 쓰면 락 없이도 안전해요.',show:['web','t1','t2','lock','cnt'],
  flow:[['t1','lock','ok','잠금'],['lock','cnt','ok','변경'],['t1','lock','ok','해제']],c:['뮤텍스 · 세마포어','짧게','순서 고정','정확함 + 기다림'],good:0}
];
const LEARN=[['경쟁 상태가 생기는 이유',0],['임계 구역과 상호 배제',1],['뮤텍스의 잠금과 해제',3],['synchronized와 ReentrantLock',4],['세마포어',5],['교착 상태와 예방',6]];
