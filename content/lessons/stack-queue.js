const N={
  web:{x:60,y:300,label:'주문 요청',k:'laptop'},
  q:{x:255,y:190,label:'작업 큐',sub:'먼저 온 순서',k:'store',tone:'lav',icon:'queue'},
  wk:{x:450,y:80,label:'알림 워커',sub:'하나씩 꺼내 처리',k:'server',tone:'green',icon:'gear'},
  f1:{x:255,y:410,label:'main()',sub:'맨 아래',k:'store',tone:'amber',icon:'api'},
  f2:{x:450,y:300,label:'placeOrder()',sub:'주문 처리',k:'store',tone:'amber',icon:'api'},
  f3:{x:645,y:190,label:'pay()',sub:'맨 위',k:'store',tone:'amber',icon:'api'}
};
const LINKS=[['web','q'],['q','wk'],['web','f1'],['f1','f2'],['f2','f3']];
const S=[
 {note:['f1','스택: [main]'],t:'스택: 나중에 넣은 게 먼저 나와요',tag:'스택',cap:'스택',b:'접시를 쌓으면 마지막에 올린 접시를 먼저 꺼내요. 이렇게 <b>나중에 들어간 것이 먼저 나오는</b>(LIFO) 구조가 <b>스택</b>이에요. 넣기는 <code>push</code>, 꺼내기는 <code>pop</code>이에요. 스택 문제의 단골은 괄호 짝 맞추기예요.<pre>boolean valid(String s) {\n  Deque&lt;Character&gt; st = new ArrayDeque&lt;&gt;();\n  for (char c : s.toCharArray()) {\n    if (c == \'(\') st.push(c);\n    else if (st.isEmpty()) return false;\n    else st.pop();\n  }\n  return st.isEmpty();\n}</pre>',i:'스택은 <b>맨 위</b>에서만 넣고 빼요. 그래서 둘 다 O(1)이에요.',show:['web','f1'],
  flow:[['web','f1','q','main() 시작']],c:['스택','push','–','나중 → 먼저']},
 {note:['f3','스택: [main, placeOrder, pay]'],t:'함수 호출이 바로 스택이에요',tag:'호출 스택',cap:'push',b:'<code>main()</code>이 <code>placeOrder()</code>를 부르고, 그 안에서 <code>pay()</code>를 불러요. 부를 때마다 그 함수의 지역 변수와 돌아갈 위치가 <b>호출 스택</b> 위에 쌓여요.',i:'0단계 "함수와 호출 스택"에서 본 바로 그 스택이에요. 스레드마다 이 스택을 하나씩 따로 갖는다는 건 운영체제의 "프로세스와 스레드" 레슨에서 이어져요.',show:['web','f1','f2','f3'],
  flow:[['f1','f2','q','push placeOrder'],['f2','f3','q','push pay']],c:['스택','push × 2','–','나중 → 먼저']},
 {note:['f1','스택: [main]'],t:'끝나면 위에서부터 돌아가요',tag:'호출 스택',cap:'pop',b:'<code>pay()</code>가 끝나면 맨 위에서 빠지고(pop) <code>placeOrder()</code>의 멈춘 자리로 돌아가요. 그다음 placeOrder가 끝나면 main으로 돌아가요. <b>가장 나중에 불린 것부터</b> 끝나요.',i:'에러가 나면 보이는 <b>스택 트레이스</b>는 이 스택을 위에서부터 그대로 적은 거예요. 맨 위 줄이 에러가 난 곳, 아래로 갈수록 누가 불렀는지예요.',show:['web','f1','f2','f3'],
  flow:[['f3','f2','ok','pop pay'],['f2','f1','ok','pop placeOrder']],c:['스택','–','pop × 2','나중 → 먼저'],good:3},
 {note:['f3','StackOverflowError'],t:'너무 깊으면 넘쳐요',tag:'위험',cap:'StackOverflow',b:'재귀 함수가 끝나는 조건 없이 자기 자신을 계속 부르면 스택이 끝없이 쌓여요. 스레드 스택 크기에는 한계가 있어서 결국 <code>StackOverflowError</code>가 나요.<pre>int countDown(int n) {\n  return countDown(n - 1); // 멈추는 조건 없음\n}</pre>',i:'재귀에는 꼭 <b>멈추는 조건</b>을 두세요. 아주 깊어질 수 있는 문제는 반복문과 직접 만든 스택으로 바꾸는 게 안전해요.',show:['web','f1','f2','f3'],
  flow:[['f2','f3','bad','push'],['f2','f3','bad','push'],['f2','f3','bad','넘침']],c:['스택','push 끝없이','–','한계 초과'],w:3},
 {note:['q','큐: [주문 1, 주문 2, 주문 3]'],t:'큐: 먼저 온 게 먼저 나가요',tag:'큐',cap:'큐',b:'주문이 들어오면 알림 작업을 <b>작업 큐</b>에 넣어요. 워커는 <b>가장 먼저 들어온 것부터</b> 꺼내 처리해요. 줄 서기와 같아서 <b>먼저 들어간 것이 먼저 나오는</b>(FIFO) 구조예요.',i:'뒤로 넣고(<code>offer</code>) 앞에서 꺼내요(<code>poll</code>). 둘 다 O(1)이에요.',show:['web','q','wk'],
  flow:[['web','q','q','주문 1'],['web','q','q','주문 2'],['web','q','q','주문 3'],['q','wk','ok','주문 1 꺼냄']],c:['큐','offer','poll','먼저 → 먼저'],good:3},
 {note:['wk','바빠도 요청은 빨리 끝남'],t:'큐는 완충 지대예요',tag:'큐',cap:'완충',b:'주문이 몰려도 서버는 큐에 넣기만 하고 바로 응답해요. 워커는 자기 속도대로 하나씩 처리해요. <b>요청을 받는 속도</b>와 <b>처리하는 속도</b>를 떼어 놓는 거예요.',i:'BFS(가까운 곳부터 탐색), 프린터 대기열, 그리고 Kafka·RabbitMQ 같은 <b>메시지 큐</b>도 모두 같은 생각이에요.',show:['web','q','wk'],
  flow:[['web','q','q','주문 4'],['web','q','q','주문 5'],['q','wk','ok','주문 2'],['q','wk','ok','주문 3']],c:['큐','빠르게 넣기','천천히 꺼내기','순서 유지'],good:2},
 {note:['q','ArrayDeque 하나로 둘 다'],t:'자바에서는 ArrayDeque',tag:'코드',cap:'자바',b:'<pre>Deque&lt;String&gt; stack = new ArrayDeque&lt;&gt;();\nstack.push("main");\nstack.pop();\n\nQueue&lt;Job&gt; queue = new ArrayDeque&lt;&gt;();\nqueue.offer(job);\nqueue.poll();</pre>',i:'옛날 <code>Stack</code> 클래스는 모든 메서드가 동기화돼 있어 느려요. 스택도 큐도 <code>ArrayDeque</code>가 기본이에요. 여러 스레드가 함께 쓰는 큐는 <code>BlockingQueue</code>를 써요.',show:['web','q','wk','f1','f2'],
  flow:[['web','q','q','offer'],['q','wk','ok','poll'],['f1','f2','q','push']],c:['Deque','push · offer','pop · poll','O(1)'],good:0},
 {note:['wk','되돌아가기 vs 차례 지키기'],t:'정리',tag:'정리',cap:'정리',b:'<pre>        스택           큐\n순서    나중 → 먼저    먼저 → 먼저\n넣기    push (위)      offer (뒤)\n꺼내기  pop (위)       poll (앞)\n쓰임    호출, 되돌리기  작업 대기, BFS</pre>',i:'"가장 급한 것부터" 꺼내야 하면 일반 큐가 아니라 <b>우선순위 큐</b>가 필요해요. 그 안쪽 구조는 트리와 힙 레슨에서 이어져요.',show:['web','q','wk','f1','f2','f3'],
  flow:[['f2','f3','q','push'],['f3','f2','ok','pop'],['web','q','q','offer'],['q','wk','ok','poll']],c:['스택 · 큐','O(1)','O(1)','LIFO · FIFO'],good:3}
];
const LEARN=[['스택과 LIFO',0],['호출 스택',2],['StackOverflowError',3],['큐와 FIFO',4],['큐로 속도 차이 흡수하기',5],['ArrayDeque 사용법',6]];
