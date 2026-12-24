const N={
  web:{x:450,y:0,label:'코드',k:'laptop'},
  r:{x:450,y:0,label:'50',sub:'루트',k:'store',tone:'blue',icon:'split'},
  a:{x:60,y:220,label:'30',sub:'50보다 작음',k:'store',tone:'blue',icon:'split'},
  b:{x:840,y:220,label:'70',sub:'50보다 큼',k:'store',tone:'blue',icon:'split'},
  a1:{x:-135,y:330,label:'20',sub:'리프',k:'store',tone:'cream',icon:'store'},
  a2:{x:255,y:330,label:'40',sub:'리프',k:'store',tone:'cream',icon:'store'},
  b1:{x:645,y:330,label:'60',sub:'리프',k:'store',tone:'cream',icon:'store'},
  b2:{x:1035,y:330,label:'80',sub:'리프',k:'store',tone:'cream',icon:'store'},
  hr:{x:450,y:0,label:'5',sub:'맨 위 = 최솟값',k:'store',tone:'green',icon:'bolt'},
  ha:{x:60,y:220,label:'9',sub:'부모 5보다 큼',k:'store',tone:'green',icon:'store'},
  hb:{x:840,y:220,label:'7',sub:'부모 5보다 큼',k:'store',tone:'green',icon:'store'},
  ha1:{x:-135,y:330,label:'12',sub:'',k:'store',tone:'cream',icon:'store'},
  ha2:{x:255,y:330,label:'10',sub:'',k:'store',tone:'cream',icon:'store'},
  hb1:{x:645,y:330,label:'8',sub:'',k:'store',tone:'cream',icon:'store'},
  hb2:{x:1035,y:330,label:'3',sub:'새로 들어옴',k:'store',tone:'coral',icon:'bolt'},
  er:{x:450,y:0,label:'3',sub:'꺼낼 최솟값',k:'store',tone:'coral',icon:'bolt'},
  ea:{x:60,y:220,label:'9',sub:'',k:'store',tone:'green',icon:'store'},
  eb:{x:840,y:220,label:'5',sub:'더 작은 자식',k:'store',tone:'green',icon:'store'},
  ea1:{x:-135,y:330,label:'12',sub:'',k:'store',tone:'cream',icon:'store'},
  ea2:{x:255,y:330,label:'10',sub:'',k:'store',tone:'cream',icon:'store'},
  eb1:{x:645,y:330,label:'8',sub:'',k:'store',tone:'cream',icon:'store'},
  eb2:{x:1035,y:330,label:'7',sub:'맨 끝 노드',k:'store',tone:'amber',icon:'store'}
};
const LINKS=[['r','a'],['r','b'],['a','a1'],['a','a2'],['b','b1'],['b','b2'],['hr','ha'],['hr','hb'],['ha','ha1'],['ha','ha2'],['hb','hb1'],['hb','hb2'],['er','ea'],['er','eb'],['ea','ea1'],['ea','ea2'],['eb','eb1'],['eb','eb2']];
const S=[
 {note:['r','루트'],t:'트리: 위에서 아래로 갈라져요',tag:'트리',cap:'트리',b:'<b>트리</b>는 맨 위 <b>루트</b>에서 시작해 아래로 가지를 치는 구조예요. 위가 <b>부모</b>, 아래가 <b>자식</b>, 자식이 없는 끝은 <b>리프</b>예요. 폴더 구조, 카테고리, HTML의 DOM이 모두 트리예요.',i:'자식이 최대 둘인 트리를 <b>이진 트리</b>라고 해요. 이번 레슨의 두 주인공, 이진 탐색 트리와 힙이 모두 이진 트리예요.',show:['r','a','b','a1','a2','b1','b2'],
  flow:[['r','a','ok',''],['r','b','ok','']],c:['이진 트리','부모-자식','–','폴더·DOM']},
 {note:['b1','두 번 만에 60'],t:'이진 탐색 트리: 왼쪽은 작게, 오른쪽은 크게',tag:'BST',cap:'찾기',b:'<b>이진 탐색 트리</b>는 규칙이 하나예요. <b>왼쪽 자식 &lt; 부모 &lt; 오른쪽 자식</b>. 60을 찾으면 루트 50보다 크니 오른쪽으로, 70보다 작으니 왼쪽으로 가서 바로 찾아요.',i:'갈림길마다 <b>절반을 버리고</b> 내려가요. 업다운 숫자 맞히기와 같은 원리예요.',show:['r','a','b','a1','a2','b1','b2'],
  flow:[['r','b','q','60 > 50 → 오른쪽'],['b','b1','ok','60 < 70 → 왼쪽']],c:['이진 탐색 트리','왼 < 부모 < 오','2번','검색·정렬']},
 {note:['r','높이만큼만 내려감'],t:'100만 개도 20번이면',tag:'BST',cap:'O(log n)',b:'한 단계 내려갈 때마다 후보가 절반이 돼요. 그래서 비교 횟수는 트리의 <b>높이</b>, 즉 <b>log₂ n</b> 정도예요. 100만 개면 약 20번, 10억 개도 약 30번이에요.',i:'게다가 왼쪽부터 차례로 읽으면(중위 순회) <b>정렬된 순서</b>가 나와요. 범위 검색(40~60 사이)도 잘해요.',show:['r','a','b','a1','a2','b1','b2'],
  flow:[['r','a','q','40?'],['a','a2','ok','찾음']],c:['이진 탐색 트리','왼 < 부모 < 오','O(log n)','검색·정렬'],good:2},
 {note:['b2','한쪽으로만 길어지면 O(n)'],t:'한쪽으로 치우치면 리스트가 돼요',tag:'주의',cap:'균형',b:'10, 20, 30, 40처럼 <b>정렬된 순서로</b> 넣으면 계속 오른쪽으로만 붙어서 트리가 한 줄이 돼요. 그러면 찾기가 다시 <b>O(n)</b>이에요.',i:'그래서 실제로는 넣고 뺄 때 스스로 모양을 다듬는 <b>균형 트리</b>를 써요. 자바 <code>TreeMap</code>은 레드-블랙 트리, DB 인덱스는 한 노드에 키를 많이 담는 <b>B-Tree</b>(인덱스 레슨)예요.',show:['r','b','b2'],
  flow:[['r','b','bad','오른쪽'],['b','b2','bad','또 오른쪽']],c:['치우친 트리','왼 < 부모 < 오','O(n)','균형 트리로 해결'],w:2},
 {note:['hr','항상 맨 위가 가장 작음'],t:'힙: 맨 위가 늘 가장 작아요',tag:'힙',cap:'힙',b:'<b>최소 힙</b>의 규칙은 <b>부모 ≤ 자식</b>이에요. 왼쪽, 오른쪽 크기 비교는 상관없어요. 그래서 전체 정렬은 아니지만 <b>맨 위에는 항상 최솟값</b>이 있어요.',i:'힙은 위에서부터 빈틈없이 채우는 트리라서, 포인터 없이 <b>배열 하나</b>로 저장해요. i번 노드의 자식은 2i+1, 2i+2번이에요.',show:['hr','ha','hb','ha1','ha2','hb1'],
  flow:[['hr','ha','ok','5 ≤ 9'],['hr','hb','ok','5 ≤ 7']],c:['최소 힙','부모 ≤ 자식','최솟값 O(1)','우선순위 큐']},
 {note:['hr','3이 맨 위로'],t:'넣기: 맨 끝에 넣고 올라가요',tag:'힙',cap:'넣기',b:'3을 넣으면 먼저 <b>맨 끝 자리</b>에 놓고, 부모보다 작으면 자리를 바꾸며 위로 올라가요. 7과 바꾸고, 5와 바꾸면 3이 루트가 돼요.',i:'올라가는 횟수는 높이만큼, <b>O(log n)</b>이에요.',show:['hr','ha','hb','ha1','ha2','hb1','hb2'],
  flow:[['hb2','hb','q','3 < 7 → 바꾸기'],['hb','hr','q','3 < 5 → 바꾸기']],c:['최소 힙','부모 ≤ 자식','O(log n)','우선순위 큐'],good:2},
 {note:['er','꺼낸 뒤 맨 위 = 5 (다음 최솟값)'],t:'꺼내기: 맨 위를 빼고 다시 내려 보내요',tag:'힙',cap:'꺼내기',b:'가장 작은 값을 꺼낼 땐 루트를 빼고, <b>맨 끝 노드를 루트로</b> 올린 다음 더 작은 자식과 바꾸며 아래로 내려 보내요. 이것도 <b>O(log n)</b>이에요.<pre>PriorityQueue&lt;Job&gt; pq = new PriorityQueue&lt;&gt;(\n  Comparator.comparing(Job::runAt));\npq.poll();  // 가장 이른 작업</pre><pre>// 가장 큰 k개: 크기 k인 최소 힙 유지\nPriorityQueue&lt;Integer&gt; pq =\n    new PriorityQueue&lt;&gt;();\nfor (int v : scores) {\n  pq.offer(v);\n  if (pq.size() &gt; k)\n    pq.poll();  // 가장 작은 것 버림\n}\n// 남은 k개가 상위 k개, O(n log k)</pre>',i:'자바 <code>PriorityQueue</code>가 바로 힙이에요. 예약 작업 중 가장 빠른 것, 점수 상위 K개, 최단 경로(다익스트라)에 써요.',show:['er','ea','eb','ea1','ea2','eb1','eb2'],
  flow:[['er','er','bad','3 꺼내기'],['eb2','er','q','맨 끝 7을 맨 위로'],['er','eb','q','7 > 5 → 더 작은 자식과 바꾸기']],c:['최소 힙','부모 ≤ 자식','O(log n)','PriorityQueue'],good:3},
 {note:['r','검색은 BST, 순위는 힙'],t:'정리',tag:'정리',cap:'정리',b:'<pre>             이진 탐색 트리     힙\n규칙         왼 &lt; 부모 &lt; 오     부모 ≤ 자식\n찾기         O(log n)          최솟값만 O(1)\n넣기·빼기    O(log n)          O(log n)\n정렬 순회    가능               불가\n자바         TreeMap           PriorityQueue</pre>',i:'"이 값이 있나? 범위는?"이면 트리, "지금 가장 급한 건?"이면 힙이에요. 둘 다 균형이 깨지지 않게 높이를 log n으로 유지하는 게 핵심이에요.',show:['r','a','b','a1','a2','b1','b2'],
  flow:[['r','b','ok',''],['b','b1','ok','']],c:['트리 · 힙','규칙이 다름','O(log n)','검색 vs 우선순위'],good:2}
];
const LEARN=[['트리의 용어',0],['이진 탐색 트리의 규칙',1],['O(log n) 탐색',2],['균형이 깨질 때',3],['최소 힙의 규칙',4],['힙에 넣기',5],['힙에서 꺼내기와 PriorityQueue',6]];
