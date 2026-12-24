const N={
  web:{x:450,y:0,label:'코드',k:'laptop'},
  root:{x:450,y:0,label:'전체',sub:'상품 3개',k:'store',tone:'blue',icon:'store'},
  a:{x:255,y:110,label:'의류',sub:'상품 5개',k:'store',tone:'green',icon:'store'},
  b:{x:645,y:110,label:'전자',sub:'상품 4개',k:'store',tone:'green',icon:'store'},
  a1:{x:60,y:220,label:'상의',sub:'상품 12개',k:'store',tone:'amber',icon:'store'},
  a2:{x:255,y:330,label:'하의',sub:'상품 8개',k:'store',tone:'amber',icon:'store'},
  b1:{x:645,y:330,label:'노트북',sub:'상품 9개',k:'store',tone:'amber',icon:'store'},
  b2:{x:840,y:220,label:'휴대폰',sub:'상품 20개',k:'store',tone:'amber',icon:'store'},
  d0:{x:450,y:0,label:'주문 100만 건',sub:'합계?',k:'store',tone:'blue',icon:'chart'},
  d1:{x:255,y:110,label:'50만 건',sub:'앞 절반',k:'store',tone:'lav',icon:'split'},
  d2:{x:645,y:110,label:'50만 건',sub:'뒤 절반',k:'store',tone:'lav',icon:'split'},
  d3:{x:60,y:220,label:'25만 건',sub:'',k:'store',tone:'amber',icon:'chart'},
  d4:{x:255,y:330,label:'25만 건',sub:'',k:'store',tone:'amber',icon:'chart'},
  d5:{x:645,y:330,label:'25만 건',sub:'',k:'store',tone:'amber',icon:'chart'},
  d6:{x:840,y:220,label:'25만 건',sub:'',k:'store',tone:'amber',icon:'chart'},
  f5:{x:450,y:0,label:'fib(5)',sub:'',k:'store',tone:'blue',icon:'gear'},
  f4:{x:255,y:110,label:'fib(4)',sub:'',k:'store',tone:'green',icon:'gear'},
  f3:{x:645,y:110,label:'fib(3)',sub:'',k:'store',tone:'coral',icon:'gear'},
  f3b:{x:60,y:220,label:'fib(3)',sub:'또 계산',k:'store',tone:'coral',icon:'gear'},
  f2:{x:255,y:330,label:'fib(2)',sub:'',k:'store',tone:'amber',icon:'gear'},
  f2b:{x:645,y:330,label:'fib(2)',sub:'또 계산',k:'store',tone:'amber',icon:'gear'},
  f1:{x:840,y:220,label:'fib(1)',sub:'',k:'store',tone:'amber',icon:'gear'}
};
const LINKS=[['root','a'],['root','b'],['a','a1'],['a','a2'],['b','b1'],['b','b2'],
 ['d0','d1'],['d0','d2'],['d1','d3'],['d1','d4'],['d2','d5'],['d2','d6'],
 ['f5','f4'],['f5','f3'],['f4','f3b'],['f4','f2'],['f3','f2b'],['f3','f1']];
const CAT=['root','a','b','a1','a2','b1','b2'];
const S=[
 {note:['root','깊이가 제각각'],t:'카테고리 안의 상품을 모두 세려면',tag:'문제',cap:'문제',b:'쇼핑몰 카테고리는 <b>전체 → 의류 → 상의</b>처럼 안으로 계속 이어져요. "전체" 아래 상품 수를 모두 세고 싶은데, 몇 단계까지 내려가는지 카테고리마다 달라요. 반복문을 몇 겹으로 써야 할지 정할 수가 없어요.',i:'이렇게 <b>자기와 같은 모양이 안에 또 들어 있는</b> 구조(트리, 폴더, 댓글의 답글)는 재귀로 풀면 자연스러워요.',show:CAT,
  flow:[],c:['?','–','–','반복문으론 어려움'],w:3},
 {note:['root','나 + 자식들의 합'],t:'재귀: 자기 자신에게 다시 묻기',tag:'재귀',cap:'아이디어',b:'"전체의 상품 수 = 전체에 바로 있는 3개 + 의류의 상품 수 + 전자의 상품 수". 의류의 상품 수는? 같은 방법으로 물으면 돼요. 함수가 <b>자기 자신을 다시 부르는</b> 것을 재귀라고 해요.<pre>int count(Category c) {\n  int sum = c.items();\n  for (Category k : c.children())\n    sum += count(k);\n  return sum;\n}</pre>',i:'큰 문제를 <b>같은 모양의 더 작은 문제</b>로 바꾸는 게 핵심이에요. 작은 문제를 어떻게 푸는지는 같은 함수가 알아서 해요.',show:CAT,
  flow:[['root','a','q','의류는?'],['root','b','q','전자는?']],c:['count(전체)','1단계','?','–']},
 {note:['a1','자식 없음 → 바로 12'],t:'멈추는 곳: 기저 조건',tag:'기저 조건',cap:'기저 조건',b:'상의와 하의는 아래 카테고리가 없어요. 그러면 더 부를 것 없이 <b>자기 상품 수를 바로 돌려줘요</b>. 재귀가 끝나는 이 지점을 <b>기저 조건</b>(base case)이라고 해요.',i:'기저 조건이 없거나 절대 도달하지 못하면 함수가 끝없이 자기를 불러서 <b>StackOverflowError</b>로 죽어요. 재귀를 쓸 땐 "언제 멈추지?"부터 정해요.',show:CAT,
  flow:[['a','a1','q','상의는?'],['a1','a','ok','12'],['a','a2','q','하의는?'],['a2','a','ok','8']],c:['count(상의)','3단계','12 · 8','기저 조건'],good:3},
 {note:['root','3 + 25 + 33 = 61'],t:'답이 위로 합쳐져요',tag:'재귀',cap:'합치기',b:'의류는 자기 5개 + 12 + 8 = <b>25</b>, 전자는 4 + 9 + 20 = <b>33</b>을 돌려줘요. 전체는 3 + 25 + 33 = <b>61</b>. 아래로 내려가며 묻고, 위로 올라오며 합쳐요.',i:'각 카테고리를 정확히 한 번씩 방문하니 카테고리가 n개면 <b>O(n)</b>이에요. 뒤에 나올 "BFS와 DFS" 레슨의 깊이 우선 탐색이 바로 이 모양이에요.',show:CAT,
  flow:[['b1','b','ok','9'],['b2','b','ok','20'],['a','root','ok','25'],['b','root','ok','33']],c:['count(전체)','1단계','61','O(n)'],good:2},
 {note:['a1','스택에 3칸 쌓임'],t:'호출은 스택에 쌓여요',tag:'호출 스택',cap:'호출 스택',b:'count(전체)가 count(의류)를 부르면, count(전체)는 그 답을 기다리며 <b>스택</b>에 멈춰 있어요. count(상의)까지 가면 3칸이 쌓이고, 답이 나오면 하나씩 빠져요(스택과 큐 레슨).',i:'자바의 기본 스레드 스택은 보통 수천~수만 단계면 넘쳐요. 깊이가 아주 깊을 수 있는 데이터(긴 연결 리스트, 한 줄로 이어진 댓글)는 반복문과 직접 만든 스택으로 바꿔요.',show:CAT,
  flow:[['root','a','q','전체 대기'],['a','a1','q','의류 대기']],c:['count(상의)','깊이 3','–','깊으면 넘침'],w:3},
 {note:['d0','나누고 · 풀고 · 합치기'],t:'분할 정복: 반으로 나눠 풀기',tag:'분할 정복',cap:'분할 정복',b:'재귀의 대표적인 쓰임이 <b>분할 정복</b>이에요. 큰 문제를 비슷한 크기로 <b>나누고</b>, 각각을 <b>재귀로 풀고</b>, 결과를 <b>합쳐요</b>. 다음 레슨의 병합 정렬이 대표적이에요. 그림은 주문 100만 건의 합을 반씩 나눠 구하는 모습이고, 아래는 같은 생각으로 거듭제곱을 O(log n)에 구하는 코드예요.<pre>// a의 n제곱: 반으로 나눠 O(log n)\nlong pow(long a, int n) {\n  if (n == 0) return 1;      // 기저\n  long half = pow(a, n / 2); // 나누기\n  return n % 2 == 0\n      ? half * half          // 합치기\n      : half * half * a;\n}</pre>',i:'나눈 조각은 서로 독립이라 <b>동시에</b> 처리할 수도 있어요. 자바의 <code>ForkJoinPool</code>, 병렬 스트림이 이 방식으로 일을 나눠요.',show:['d0','d1','d2','d3','d4','d5','d6'],
  flow:[['d0','d1','q','나누기'],['d0','d2','q','나누기'],['d3','d1','ok','합'],['d4','d1','ok','합'],['d1','d0','ok','합치기'],['d2','d0','ok','합치기']],c:['sum(100만)','log n 단계','부분 합','병렬 가능'],good:3},
 {note:['f3b','fib(3)을 또 계산'],t:'조심: 같은 계산을 반복할 때',tag:'주의',cap:'중복 호출',b:'피보나치 <code>fib(n) = fib(n-1) + fib(n-2)</code>를 그대로 재귀로 짜면, fib(3)을 두 번, fib(2)를 세 번 계산해요. n이 1 커질 때마다 호출이 <b>약 1.6배씩</b> 늘어 fib(40)은 수억 번 호출돼요.',i:'같은 부분 문제가 겹칠 때는 <b>한 번 계산한 답을 저장</b>해 두면 돼요. 이게 다음에 배울 <b>동적 계획법</b>의 출발점이에요.',show:['f5','f4','f3','f3b','f2','f2b','f1'],
  flow:[['f5','f4','q',''],['f4','f3b','bad','또 fib(3)'],['f5','f3','q',''],['f3','f2b','bad','또 fib(2)']],c:['fib(5)','5단계','15번 호출','O(2ⁿ)'],w:3},
 {note:['root','언제 멈추고, 무엇을 합치나'],t:'정리',tag:'정리',cap:'정리',b:'<pre>재귀       같은 모양의 작은 문제로\n기저 조건  언제 멈출지 먼저 정하기\n합치기     작은 답으로 큰 답 만들기\n분할 정복  나누기 · 풀기 · 합치기\n주의       깊이(스택), 중복 계산</pre>',i:'재귀 함수를 짤 땐 세 줄을 먼저 적어 보세요. "기저 조건은?", "더 작은 문제는?", "작은 답으로 어떻게 합치지?"',show:CAT,
  flow:[['a','root','ok',''],['b','root','ok','']],c:['재귀','깊이 주의','합치기','기저 조건 먼저'],good:3}
];
const LEARN=[['재귀가 맞는 구조',0],['자기 자신을 다시 부르기',1],['기저 조건',2],['답을 위로 합치기',3],['호출 스택과 깊이',4],['분할 정복',5],['중복 호출 문제',6]];
const CODE={lines:["count(cat):", "  if cat.children 없음:", "    return cat.items       // 기저 조건", "  total = cat.items", "  for child in cat.children:", "    total += count(child)  // 재귀 호출", "  return total", "", "fib(n) = fib(n-1) + fib(n-2)  // 중복!"],
 at:[[1], [1, 5, 6], [2, 3], [4, 5, 6, 7], [6], [], [9], [1, 2, 3, 4, 5, 6, 7]],
 cnt:{"스택 깊이": ["–", "2칸", "3칸", "1칸", "3칸", "–", "–", "–"]}};
