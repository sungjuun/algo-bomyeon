const N={
  web:{x:60,y:220,label:'코드',k:'laptop'},
  u1:{x:60,y:220,label:'계정 1',sub:'010-1234',k:'store',tone:'blue',icon:'user'},
  u2:{x:255,y:110,label:'계정 2',sub:'010-1234 · a@x',k:'store',tone:'cream',icon:'user'},
  u3:{x:450,y:0,label:'계정 3',sub:'a@x',k:'store',tone:'cream',icon:'user'},
  u4:{x:255,y:330,label:'계정 4',sub:'010-9999',k:'store',tone:'lav',icon:'user'},
  u5:{x:450,y:440,label:'계정 5',sub:'010-9999',k:'store',tone:'cream',icon:'user'},
  u6:{x:645,y:220,label:'계정 6',sub:'혼자',k:'store',tone:'amber',icon:'user'},
  tu:{x:60,y:220,label:'회원',sub:'V1__member',k:'db'},
  to:{x:255,y:110,label:'주문',sub:'회원 필요',k:'db'},
  tc:{x:255,y:330,label:'쿠폰',sub:'회원 필요',k:'db'},
  tp:{x:450,y:0,label:'결제',sub:'주문 필요',k:'db'},
  tr:{x:450,y:220,label:'통계',sub:'주문·쿠폰 필요',k:'db'}
};
const LINKS=[['u2','u1'],['u3','u2'],['u5','u4'],['tu','to'],['tu','tc'],['to','tp'],['to','tr'],['tc','tr']];
const U=['u1','u2','u3','u4','u5','u6'], TP=['tu','to','tc','tp','tr'];
const S=[
 {note:['u2','전화번호도 이메일도 겹침'],t:'같은 사람의 계정 묶기',tag:'문제',cap:'문제',b:'한 사람이 여러 계정을 만들어 이벤트에 중복 참여했어요. <b>전화번호나 이메일이 하나라도 같으면 같은 사람</b>으로 보려고 해요. 계정 1과 2는 전화번호가, 2와 3은 이메일이 같아요. 그러면 1, 2, 3은 모두 한 사람이에요.',i:'"같은 그룹인가?"를 계속 묻고, 그룹을 계속 합치는 문제예요. 이걸 빠르게 해 주는 자료구조가 <b>유니온 파인드</b>(서로소 집합)예요.',show:U,
  flow:[],c:['–','–','6그룹','?']},
 {note:['u1','parent[1] = 1'],t:'처음엔 모두 자기 자신이 대표',tag:'유니온 파인드',cap:'시작',b:'계정마다 <code>parent</code> 값을 두고, 처음엔 <b>자기 자신</b>을 가리켜요. 대표가 같으면 같은 그룹이에요. 지금은 6명 모두 각자 그룹이에요.',i:'그룹을 리스트로 들고 다니지 않고, "내 대표가 누구냐"만 기억해요.',show:U,
  flow:[],c:['parent[i] = i','–','6그룹','–']},
 {note:['u1','계정 1이 대표'],t:'union: 두 그룹 합치기',tag:'union',cap:'union',b:'계정 2와 3은 이메일이 같으니 <code>union(2, 3)</code>. 3의 대표를 2로 바꿔요. 1과 2는 전화번호가 같으니 <code>union(1, 2)</code>, 2의 대표를 1로 이어요. 그러면 3 → 2 → 1로 이어진 한 그룹이 돼요. 4와 5도 합쳐요.<pre>int[] parent = new int[n];\nfor (int i = 0; i &lt; n; i++) parent[i] = i;\n\nvoid union(int a, int b) {\n  int ra = find(a), rb = find(b);\n  if (ra != rb) parent[rb] = ra;\n}</pre>',i:'합칠 땐 각 그룹의 <b>대표끼리</b> 이어요. 대표가 아닌 원소끼리 이으면 그룹이 엉켜요.',show:U,
  flow:[['u3','u2','ok','union(2, 3)'],['u2','u1','ok','union(1, 2)'],['u5','u4','ok','union(4, 5)']],c:['union','–','3그룹','대표끼리'],good:2},
 {note:['u3','find(3) = 1'],t:'find: 대표 찾기',tag:'find',cap:'find',b:'계정 3이 누구랑 같은 사람인지 알려면 <code>find(3)</code>. parent를 따라 올라가요. 3 → 2 → 1, 1은 자기 자신을 가리키니 대표는 <b>1</b>. find(1) == find(3)이니 같은 사람이에요.',i:'계정 6의 대표는 6이라 아무와도 같은 그룹이 아니에요.',show:U,
  flow:[['u3','u2','q','부모는 2'],['u2','u1','ok','대표는 1']],c:['find(3)','3 → 2 → 1','3그룹','같은 사람']},
 {note:['u3','이제 바로 1을 가리킴'],t:'경로 압축: 다음엔 한 번에',tag:'최적화',cap:'경로 압축',b:'find로 올라가면서 만난 계정들을 <b>대표에 바로 연결</b>해 둬요(경로 압축). 다음 find(3)은 한 번에 1을 찾아요. 합칠 때 작은 그룹을 큰 그룹 밑에 붙이는(랭크) 방법까지 쓰면 거의 O(1)이에요.<pre>int find(int x) {\n  if (parent[x] != x)\n    parent[x] = find(parent[x]);\n  return parent[x];\n}</pre>',i:'경로 압축이 없으면 한 줄로 길게 이어진 그룹에서 find가 O(n)까지 느려질 수 있어요.',show:U,
  flow:[['u3','u1','ok','바로 대표로']],c:['find(3)','3 → 1','3그룹','거의 O(1)'],good:3},
 {note:['u6','이미 같은 그룹이면 사이클'],t:'어디에 쓰나',tag:'활용',cap:'활용',b:'중복 계정 묶기, 친구 그룹 세기 외에도 <b>사이클 판별</b>에 써요. 간선 (a, b)를 추가하려는데 find(a) == find(b)면 이미 이어져 있으니 사이클이 생겨요. 이걸로 비용이 가장 적게 모든 지점을 잇는 <b>최소 신장 트리</b>(크루스칼)를 만들어요.',i:'"합치기"와 "같은 그룹인가?"만 필요하면 유니온 파인드, 경로나 거리가 필요하면 BFS/DFS예요.',show:U,
  flow:[['u5','u4','q','find(5) = 4'],['u2','u1','q','find(2) = 1']],c:['find','–','3그룹','사이클 판별']},
 {note:['tr','주문·쿠폰 둘 다 먼저'],t:'위상 정렬: 순서가 정해진 작업들',tag:'위상 정렬',cap:'위상 정렬',b:'이번엔 DB 마이그레이션이에요. 주문 테이블은 회원 테이블이 있어야 만들 수 있고(외래 키), 통계는 주문과 쿠폰이 모두 있어야 해요. 이렇게 <b>"A가 먼저"</b> 관계가 있는 작업들의 실행 순서를 정하는 게 <b>위상 정렬</b>이에요.',i:'방법(칸 알고리즘): 먼저 해야 할 일이 남지 않은(진입 차수 0) 작업을 큐에 넣고, 하나씩 꺼내 실행하면서 그 뒤 작업들의 남은 개수를 줄여요.',show:TP,
  flow:[['tu','to','q','회원 → 주문'],['tu','tc','q','회원 → 쿠폰'],['tc','tr','q','쿠폰 → 통계']],c:['회원','진입 차수','–','큐'],good:3},
 {note:['tp','회원 → 주문 → 쿠폰 → 결제 → 통계'],t:'순서가 나오고, 사이클이면 불가능',tag:'정리',cap:'정리',b:'회원(0) → 주문·쿠폰 → 결제·통계 순으로 꺼내져요. 하나의 가능한 순서는 <b>회원 → 주문 → 쿠폰 → 결제 → 통계</b>. O(V + E)예요.<pre>유니온 파인드  합치기 · 같은 그룹?\n               거의 O(1), 사이클 판별\n위상 정렬      먼저 할 일이 0인 것부터\n               O(V + E), 빌드·마이그레이션</pre><pre>// 들어오는 선 수(indeg)가 0인 것부터\nDeque&lt;Integer&gt; q = new ArrayDeque&lt;&gt;();\nfor (int v = 0; v &lt; n; v++)\n  if (indeg[v] == 0) q.add(v);\nList&lt;Integer&gt; order = new ArrayList&lt;&gt;();\nwhile (!q.isEmpty()) {\n  int v = q.poll(); order.add(v);\n  for (int w : g.get(v))\n    if (--indeg[w] == 0) q.add(w);\n}\n// order.size() &lt; n 이면 사이클</pre>',i:'끝까지 꺼낸 작업 수가 전체보다 적다면 <b>순환 의존</b>(A는 B 먼저, B는 A 먼저)이 있다는 뜻이에요. Gradle 모듈, Spring 빈 순환 참조 오류가 이런 경우예요.',show:TP,
  flow:[['tu','to','ok','주문 가능'],['tu','tc','ok','쿠폰 가능'],['to','tp','ok','결제 가능'],['tc','tr','ok','통계 가능']],c:['회원 → … → 통계','진입 차수','O(V + E)','사이클이면 불가'],good:2}
];
const LEARN=[['같은 그룹 묻기',0],['parent와 대표',1],['union',2],['find',3],['경로 압축',4],['사이클 판별과 최소 신장 트리',5],['위상 정렬',6]];
const CODE={lines:["find(x):    // 경로 압축", "  if parent[x] != x:", "    parent[x] = find(parent[x])", "  return parent[x]", "", "union(a, b):", "  ra, rb = find(a), find(b)", "  if ra != rb: parent[rb] = ra", "", "topo():     // 위상 정렬", "  q = 먼저 할 게 없는 작업들", "  while q: v = q.pop(); 결과 += v", "    for w in next[v]:", "      if --indeg[w] == 0: q.push(w)"],
 at:[[], [], [6, 7, 8], [1, 2, 4], [3], [6, 7, 8], [10, 11], [11, 12, 13, 14]],
 cnt:{"그룹 수": ["–", "6개", "3개", "3개", "3개", "–", "–", "–"]}};
