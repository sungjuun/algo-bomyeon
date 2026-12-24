const N={
  web:{x:60,y:250,label:'요청 스레드',sub:'http-nio-1',k:'server',tone:'blue',icon:'server'},
  stack:{x:235,y:149,label:'스택',sub:'지역 변수 · 호출',k:'store',tone:'cream',icon:'queue'},
  eden:{x:410,y:250,label:'Young · Eden',sub:'새 객체가 태어나는 곳',k:'store',tone:'green',icon:'store'},
  surv:{x:585,y:149,label:'Survivor',sub:'살아남은 객체',k:'store',tone:'amber',icon:'store'},
  old:{x:760,y:250,label:'Old 영역',sub:'오래 사는 객체',k:'store',tone:'lav',icon:'db'},
  gc:{x:585,y:351,label:'GC',sub:'가비지 컬렉터',k:'server',tone:'red',icon:'gear'}
};
const LINKS=[['web','stack'],['stack','eden'],['eden','surv'],['surv','old'],['gc','eden'],['gc','old']];
const S=[
 {note:['eden','Order 객체'],t:'자바 메모리의 두 곳: 스택과 힙',tag:'시작',cap:'스택과 힙',b:'주문 요청이 들어와 이 코드가 실행된다고 해요.<pre>void handle(long id) {\n  Order o = new Order(id);\n  o.pay();\n}</pre><code>new Order(id)</code>로 만든 <b>객체 자체</b>는 <b>힙</b>에, 그 객체를 가리키는 변수 <code>o</code>는 이 스레드의 <b>스택</b>에 생겨요.',i:'스택에는 "어디 있는지"(참조)만, 힙에는 "실제 물건"(객체)이 있어요. 힙은 모든 스레드가 함께 쓰는 공간이에요.',show:['web','stack','eden'],
  flow:[['web','stack','q','handle(7) 호출'],['stack','eden','ok','new Order(7)']],c:['o (참조)','Order 객체','–','–']},
 {note:['stack','handle() 칸 제거'],t:'스택은 메서드가 끝나면 바로 비워져요',tag:'스택',cap:'스택',b:'메서드를 부를 때마다 스택에 칸(프레임)이 하나 쌓이고, 메서드가 끝나면 그 칸이 통째로 사라져요. 그래서 지역 변수 <code>o</code>도 <code>handle()</code>이 끝나는 순간 없어져요.',i:'스택은 정리할 필요가 없어서 빨라요. 대신 스레드마다 크기가 작아서, 끝없는 재귀를 하면 <code>StackOverflowError</code>가 나요.',show:['web','stack','eden'],
  flow:[['stack','web','ok','return']],c:['사라짐','Order 객체','–','–']},
 {note:['eden','아무도 안 가리킴'],t:'힙의 객체는 누가 치울까',tag:'힙',cap:'쓰레기',b:'변수 <code>o</code>는 사라졌지만, 힙의 <code>Order</code> 객체는 아직 남아 있어요. 이제 이 객체를 가리키는 곳이 하나도 없으니 <b>다시 쓸 방법이 없는 쓰레기</b>예요. 자바에서는 <code>free()</code> 같은 것을 직접 부르지 않아요.',i:'<b>가비지 컬렉터(GC)</b>가 주기적으로 "아직 누가 가리키는 객체"만 남기고 나머지를 치워요. 개발자는 메모리 해제를 잊어도 되지만, GC가 언제 얼마나 일하는지는 알아야 해요.',show:['stack','eden'],
  flow:[],c:['–','참조 0개','쓰레기','GC가 치움']},
 {note:['eden','99%는 금방 쓰레기'],t:'Minor GC: 젊은 객체부터 빠르게',tag:'Minor GC',cap:'Minor GC',b:'요청마다 만드는 DTO, 문자열 같은 객체는 대부분 <b>금방 쓰레기</b>가 돼요. 그래서 힙을 나눠 새 객체는 <b>Eden</b>에 두고, Eden이 차면 GC가 <b>살아 있는 것만</b> Survivor로 옮기고 Eden을 통째로 비워요.',i:'살아 있는 객체가 적을수록 옮길 것이 적어 빨라요. Minor GC는 보통 몇 밀리초 안에 끝나요.',show:['eden','surv','gc'],
  flow:[['gc','eden','q','Eden 가득 참'],['eden','surv','ok','살아남은 것만 이동']],c:['Eden 비움','살아남은 1%','Minor GC','수 ms'],good:3},
 {note:['old','캐시 · 커넥션 풀'],t:'오래 살아남으면 Old 영역으로',tag:'승격',cap:'승격',b:'여러 번의 Minor GC에도 살아남은 객체(캐시에 담긴 상품, 커넥션 풀, 스프링 빈)는 <b>Old 영역</b>으로 옮겨져요(승격). Old 영역은 크고, 어느 정도 차야 정리를 시작해요.',i:'"대부분의 객체는 금방 죽고, 오래 산 객체는 계속 산다". 이 관찰 덕분에 영역을 나눠 관리하는 방식이 효과가 있어요.',show:['eden','surv','old'],
  flow:[['surv','old','ok','여러 번 생존 → 승격']],c:['–','Survivor','Old 영역','오래 사는 객체']},
 {note:['old','Full GC 1.2초 멈춤'],t:'Stop-the-world: GC 동안 멈춰요',tag:'위험',cap:'멈춤',b:'GC는 객체를 옮기는 동안 <b>애플리케이션 스레드를 잠시 멈춰요</b>(Stop-the-world). Old 영역까지 정리하는 <b>Full GC</b>는 오래 걸려서, 그동안 들어온 요청이 모두 기다려요. 응답 시간 그래프에 갑자기 튀는 점이 보이면 GC를 의심해요.',i:'요즘 기본인 <b>G1 GC</b>는 힙을 작은 칸으로 나눠 조금씩 치워서 멈춤을 짧게 하려고 해요. 그래도 Old 영역이 계속 가득 차면 긴 멈춤이 생겨요.',show:['web','old','gc'],
  flow:[['gc','old','bad','Full GC'],['web','web','wait','요청 대기']],c:['요청 스레드 정지','Old 가득','Full GC','p99 급등'],w:3},
 {note:['old','계속 커짐 → OOM'],t:'메모리 누수: GC도 못 치우는 쓰레기',tag:'누수',cap:'누수',b:'GC는 <b>누가 가리키고 있으면</b> 치우지 않아요. 아래처럼 static Map에 계속 넣기만 하면, 다 쓴 객체도 영원히 살아 있어요.<pre>static Map&lt;Long, Order&gt; cache =\n    new HashMap&lt;&gt;();\n// 넣기만 하고 지우지 않음\ncache.put(order.id(), order);</pre>',i:'Old 영역이 줄지 않고 계속 커지다 결국 <code>OutOfMemoryError</code>로 서버가 죽어요. 캐시는 최대 크기와 만료 시간을 꼭 둬요(Caffeine, Redis).',show:['web','stack','eden','surv','old','gc'],
  flow:[['eden','surv','ok',''],['surv','old','ok','계속 승격'],['gc','old','bad','치울 게 없음']],c:['static Map','참조 유지','Old 계속 증가','OutOfMemoryError'],w:3},
 {note:['gc','GC 로그 · 지표 보기'],t:'정리: 실무에서 보는 것',tag:'정리',cap:'정리',b:'<b>힙 크기</b>: <code>-Xms</code>·<code>-Xmx</code>로 정하고, 컨테이너 메모리 제한보다 여유 있게. <b>GC 지표</b>: 모니터링에서 GC 횟수·멈춤 시간·Old 사용량을 봐요. <b>OOM이 나면</b>: <code>-XX:+HeapDumpOnOutOfMemoryError</code>로 힙 덤프를 남겨 어떤 객체가 쌓였는지 확인해요.',i:'면접 단골 질문이에요. "스택과 힙의 차이", "GC가 언제 객체를 치우나", "메모리 누수가 자바에서도 생기나"를 이 그림으로 설명할 수 있으면 충분해요.',show:['web','stack','eden','surv','old','gc'],
  flow:[['web','stack','q',''],['stack','eden','ok',''],['eden','surv','ok',''],['surv','old','ok','']],c:['스택: 호출','힙: 객체','Young → Old','GC 지표 보기'],good:3}
];
const LEARN=[['스택과 힙의 차이',0],['참조가 없으면 쓰레기',2],['Young·Old 영역과 Minor GC',3],['Stop-the-world와 Full GC',5],['자바의 메모리 누수',6],['힙 크기와 GC 지표',7]];
