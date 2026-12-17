const N={
  web:{x:60,y:420,label:'성준의 코드',k:'laptop'},
  o1:{x:255,y:310,label:'O(1)',sub:'1번',k:'server',tone:'green',icon:'bolt'},
  olog:{x:450,y:200,label:'O(log n)',sub:'약 20번',k:'server',tone:'green',icon:'split'},
  on:{x:645,y:90,label:'O(n)',sub:'100만 번',k:'server',tone:'amber',icon:'queue'},
  onlog:{x:840,y:-20,label:'O(n log n)',sub:'약 2천만 번',k:'server',tone:'orange',icon:'chart'},
  on2:{x:1035,y:-130,label:'O(n²)',sub:'1조 번',k:'server',tone:'red',icon:'chart'}
};
const LINKS=[['web','o1'],['o1','olog'],['olog','on'],['on','onlog'],['onlog','on2']];
const S=[
 {note:['web','같은 답, 다른 속도'],t:'같은 일을 하는데 속도가 달라요',tag:'질문',cap:'왜 재나',b:'주문 100만 건에서 중복 주문을 찾는 코드를 두 가지로 짰어요. 하나는 몇 초, 하나는 몇 시간이 걸려요. 그런데 "몇 초"는 컴퓨터마다 달라요. 그래서 <b>입력이 커질 때 연산 횟수가 얼마나 늘어나는지</b>로 비교해요. 이게 <b>Big-O</b> 표기예요.',i:'Big-O는 정확한 시간이 아니라 <b>늘어나는 모양</b>이에요. n이 2배가 될 때 일이 그대로인지, 2배인지, 4배인지를 봐요.',show:['web','o1','olog','on','onlog','on2'],
  flow:[],c:['?','–','중복 찾기','–']},
 {note:['o1','n과 상관없이 한 번'],t:'O(1): 크기와 상관없어요',tag:'O(1)',cap:'O(1)',b:'배열의 <code>items[5]</code>, <code>HashMap.get(key)</code>처럼 데이터가 10개든 100만 개든 <b>한 번에</b> 끝나는 일이에요.',i:'가장 좋은 경우예요. 자료구조를 잘 고르면 많은 일이 O(1)이 돼요(해시 테이블 레슨).',show:['web','o1','olog'],
  flow:[['web','o1','ok','get(key)']],c:['O(1)','1번','HashMap 조회','최고'],good:3},
 {note:['on','하나씩 한 번'],t:'O(n): 한 번씩 훑어요',tag:'O(n)',cap:'O(n)',b:'목록을 처음부터 끝까지 <b>한 번</b> 보는 일이에요. 합계 구하기, 최댓값 찾기, 리스트에서 값 찾기. 데이터가 2배면 일도 2배예요.<pre>for (Order o : orders)\n  total += o.price();</pre>',i:'100만 건이면 100만 번. 대부분 충분히 빨라요.',show:['web','o1','olog','on'],
  flow:[['web','o1','q',''],['o1','olog','q',''],['olog','on','ok','한 번 훑기']],c:['O(n)','100만 번','합계·최댓값','괜찮음'],good:3},
 {note:['on2','100만 × 100만'],t:'O(n²): 반복 안에 반복',tag:'O(n²)',cap:'O(n²)',b:'중복 주문을 찾으려고 모든 주문을 <b>다른 모든 주문과</b> 비교하면 n × n번이에요.<pre>for (i = 0; i &lt; n; i++)\n  for (j = i + 1; j &lt; n; j++)\n    if (same(o[i], o[j])) …</pre>HashSet을 쓰면 한 번 훑기로 끝나요.<pre>Set&lt;Long&gt; seen = new HashSet&lt;&gt;();\nfor (Order o : orders)\n  if (!seen.add(o.key()))  // 이미 있음\n    dup.add(o);\n// O(n): 100만 건도 순식간</pre>',i:'100만 건이면 약 1조 번(정확히는 절반이지만 Big-O에서는 같은 급)이에요. 데이터가 10배면 일은 <b>100배</b>. 테스트 데이터 100건에선 안 보이다가 운영에서 터져요.',show:['web','o1','olog','on','onlog','on2'],
  flow:[['on','onlog','q',''],['onlog','on2','bad','반복 안의 반복']],c:['O(n²)','1조 번','이중 반복','위험'],w:3},
 {note:['olog','절반씩 버리기'],t:'O(log n): 절반씩 줄여요',tag:'O(log n)',cap:'O(log n)',b:'정렬된 데이터에서 가운데를 보고 <b>절반을 버리는</b> 일을 반복하면, 100만 개도 약 20번이면 끝나요. 이분 탐색, 균형 트리, DB 인덱스(B-Tree)가 이 급이에요.',i:'n이 1,000배가 돼도 일은 10번 정도만 늘어요. O(1) 다음으로 좋은 급이에요.',show:['web','o1','olog'],
  flow:[['web','o1','q',''],['o1','olog','ok','20번 만에']],c:['O(log n)','약 20번','이분 탐색·인덱스','아주 좋음'],good:3},
 {note:['onlog','좋은 정렬의 비용'],t:'O(n log n): 좋은 정렬의 비용',tag:'O(n log n)',cap:'O(n log n)',b:'병합 정렬, 퀵 정렬(평균) 같은 좋은 정렬은 <b>n log n</b>이에요. 100만 건이면 약 2천만 번. 아까의 1조 번과 비교하면 <b>5만 배</b> 차이예요.',i:'그래서 중복 찾기는 "정렬한 뒤 옆끼리 비교"(O(n log n))하거나, <code>HashSet</code>에 넣으며 확인(O(n))하는 게 정답이에요.',show:['web','o1','olog','on','onlog'],
  flow:[['olog','on','q',''],['on','onlog','ok','정렬']],c:['O(n log n)','약 2천만 번','정렬','좋음'],good:3},
 {note:['web','1초에 대략 1억 번'],t:'계산할 때의 규칙',tag:'규칙',cap:'규칙',b:'<b>상수는 버려요</b>: 2n도 O(n). <b>가장 큰 항만</b>: n² + n은 O(n²). <b>보통 최악</b>을 기준으로 해요. 메모리를 얼마나 더 쓰는지(<b>공간 복잡도</b>)도 같은 방법으로 재요.',i:'코딩 테스트 감: 1초에 대략 1억 번 연산이라고 잡으면, n = 10만일 때 O(n²) = 100억은 안 되고 O(n log n)은 넉넉해요. 문제의 n 범위가 원하는 복잡도의 힌트예요.',show:['web','o1','olog','on','onlog','on2'],
  flow:[['web','o1','q',''],['o1','olog','q',''],['olog','on','q',''],['on','onlog','q',''],['onlog','on2','q','']],c:['비교','n 범위로 판단','상수·작은 항 버림','최악 기준']},
 {note:['on','N+1 쿼리도 O(n)번'],t:'정리',tag:'정리',cap:'정리',b:'<pre>n = 100만일 때\nO(1)        1\nO(log n)    20\nO(n)        1,000,000\nO(n log n)  20,000,000\nO(n²)       1,000,000,000,000</pre>',i:'백엔드에서도 같아요. 주문 n건마다 쿼리를 하나씩 날리는 <b>N+1 문제</b>는 쿼리 횟수가 O(n)이에요. "데이터가 10배가 되면?"을 늘 물어보세요.',show:['web','o1','olog','on','onlog','on2'],
  flow:[['web','o1','ok',''],['o1','olog','ok',''],['olog','on','ok',''],['on','onlog','q',''],['onlog','on2','bad','']],c:['한눈에','1 ~ 1조','자료구조가 결정','10배면?'],good:2}
];
const LEARN=[['Big-O로 재는 이유',0],['O(1)',1],['O(n)',2],['O(n²)의 위험',3],['O(log n)',4],['O(n log n)',5],['계산 규칙과 시간 감',6]];
const CODE={lines:["first(a):                  // O(1)", "  return a[0]", "sum(a):                    // O(n)", "  for x in a: s += x", "has_dup(a):                // O(n²)", "  for i in a: for j in a: if i == j ...", "search(a, x):              // O(log n)", "  while lo <= hi: 가운데 보고 절반 버리기", "a.sort()                   // O(n log n)"],
 at:[[], [1, 2], [3, 4], [5, 6], [7, 8], [9], [], []],
 cnt:{"n = 1,000일 때 연산": ["–", "1번", "1,000번", "100만 번", "10번", "1만 번", "–", "–"]}};
