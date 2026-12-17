const N={
  web:{x:60,y:220,label:'코드',k:'laptop'},
  s:{x:60,y:220,label:'성준',sub:'시작',k:'store',tone:'blue',icon:'user'},
  a:{x:255,y:110,label:'지우',sub:'친구',k:'store',tone:'green',icon:'user'},
  b:{x:255,y:330,label:'민호',sub:'친구',k:'store',tone:'green',icon:'user'},
  c:{x:450,y:0,label:'서연',sub:'친구의 친구',k:'store',tone:'amber',icon:'user'},
  d:{x:450,y:220,label:'하준',sub:'친구의 친구',k:'store',tone:'amber',icon:'user'},
  e:{x:450,y:440,label:'유나',sub:'친구의 친구',k:'store',tone:'amber',icon:'user'},
  f:{x:645,y:110,label:'도윤',sub:'3단계',k:'store',tone:'lav',icon:'user'}
};
const LINKS=[['s','a'],['s','b'],['a','c'],['a','d'],['b','d'],['b','e'],['d','f']];
const S=[
 {note:['s','정점 7개 · 간선 7개'],t:'관계는 그래프예요',tag:'그래프',cap:'그래프',b:'"알 수도 있는 친구"를 추천하려고 해요. 사람은 <b>정점</b>, 친구 관계는 <b>간선</b>이에요. 이렇게 이어진 구조를 <b>그래프</b>라고 해요. 지하철 노선, 서비스 간 호출, 상품 카테고리도 그래프예요.<pre>Map&lt;String, List&lt;String&gt;&gt; g;\ng.get("성준") → [지우, 민호]</pre>',i:'정점마다 이웃 목록을 들고 있는 <b>인접 리스트</b>로 저장하는 게 가장 흔해요.',show:['s','a','b','c','d','e','f'],
  flow:[],c:['–','인접 리스트','–','–']},
 {note:['s','큐: [지우, 민호]'],t:'BFS: 가까운 사람부터 넓게',tag:'BFS',cap:'BFS 1단계',b:'<b>BFS</b>(너비 우선 탐색)는 시작점에서 <b>가까운 것부터</b> 차례로 봐요. 성준을 방문하고, 바로 이어진 지우와 민호를 <b>큐</b>에 넣어요.',i:'큐는 먼저 넣은 것부터 꺼내니까(스택과 큐 레슨), 거리 1인 사람을 다 본 뒤에 거리 2로 넘어가요.',show:['s','a','b','c','d','e','f'],
  flow:[['s','a','q','거리 1'],['s','b','q','거리 1']],c:['BFS','큐','성준 → 지우, 민호','거리 1: 2명']},
 {note:['d','하준은 이미 방문 → 건너뜀'],t:'다음 단계로 넓혀요',tag:'BFS',cap:'BFS 2단계',b:'큐에서 지우를 꺼내 서연, 하준을 넣고, 민호를 꺼내 유나를 넣어요. 하준은 민호와도 친구지만 <b>이미 방문</b>했으니 다시 넣지 않아요.',i:'<b>방문 표시</b>(visited)가 없으면 같은 사람을 계속 다시 넣어서 끝나지 않을 수 있어요. 그래프 탐색의 필수 준비물이에요.',show:['s','a','b','c','d','e','f'],
  flow:[['a','c','q','거리 2'],['a','d','q','거리 2'],['b','e','q','거리 2'],['b','d','wait','이미 봄']],c:['BFS','큐','→ 서연, 하준, 유나','거리 2: 3명']},
 {note:['f','거리 3'],t:'BFS는 최단 거리를 알려 줘요',tag:'BFS',cap:'최단 거리',b:'하준을 꺼내 도윤을 찾아요. 도윤은 거리 3이에요. BFS는 거리 순서로 퍼지니까 <b>처음 도착한 순간의 거리가 최단 거리</b>예요(간선 길이가 모두 같을 때).',i:'"친구의 친구"(거리 2)를 추천하거나, 미로의 최소 이동 횟수를 구할 때 BFS를 써요.',show:['s','a','b','c','d','e','f'],
  flow:[['d','f','ok','거리 3']],c:['BFS','큐','→ 도윤','추천: 거리 2인 3명'],good:3},
 {note:['c','막다른 길 → 되돌아감'],t:'DFS: 한 길로 끝까지',tag:'DFS',cap:'DFS',b:'<b>DFS</b>(깊이 우선 탐색)는 한 방향으로 <b>갈 수 있는 데까지</b> 먼저 가요. 성준 → 지우 → 서연까지 갔는데 더 갈 곳이 없으면 지우로 <b>되돌아와</b> 다음 길(하준)로 가요.',i:'되돌아갈 자리를 기억해야 하니 <b>스택</b>을 써요. 보통 재귀 함수로 쓰면 호출 스택이 그 역할을 해요.',show:['s','a','b','c','d','e','f'],
  flow:[['s','a','q','깊게'],['a','c','q','더 깊게'],['c','a','wait','되돌아감']],c:['DFS','스택 · 재귀','성준 → 지우 → 서연','–']},
 {note:['e','모든 길을 한 번씩'],t:'되돌아가며 나머지를 봐요',tag:'DFS',cap:'DFS 계속',b:'지우 → 하준 → 도윤까지 가고, 되돌아와 하준 → 민호 → 유나 순서로 방문해요. 방문 순서는 <b>성준, 지우, 서연, 하준, 도윤, 민호, 유나</b>.<pre>void dfs(String v) {\n  visited.add(v);\n  for (String n : g.get(v))\n    if (!visited.contains(n)) dfs(n);\n}</pre>',i:'DFS는 "끝까지 가 봐야 아는" 문제에 잘 맞아요. 모든 경로 찾기, 연결됐는지 확인, 사이클 찾기, 작업 순서 정하기(위상 정렬).',show:['s','a','b','c','d','e','f'],
  flow:[['a','d','q',''],['d','f','q',''],['d','b','q',''],['b','e','ok','끝']],c:['DFS','스택 · 재귀','… → 도윤 → 민호 → 유나','전부 방문'],good:3},
 {note:['s','BFS는 큐, DFS는 스택'],t:'언제 무엇을 쓸까',tag:'비교',cap:'비교',b:'<pre>        BFS              DFS\n구조    큐               스택·재귀\n순서    가까운 것부터     한 길 끝까지\n강점    최단 거리·레벨    경로·사이클·순서\n시간    O(V + E)         O(V + E)</pre>',i:'둘 다 정점과 간선을 한 번씩 봐서 <b>O(V + E)</b>예요. 아주 깊은 그래프를 재귀 DFS로 돌면 <b>StackOverflowError</b>가 날 수 있으니, 그땐 직접 만든 스택으로 바꿔요.',show:['s','a','b','c','d','e','f'],
  flow:[['s','a','ok','BFS: 넓게'],['s','b','ok',''],['a','c','q','DFS: 깊게']],c:['BFS · DFS','큐 · 스택','넓게 · 깊게','O(V+E)']},
 {note:['s','큐 + 방문 표시'],t:'BFS 코드 틀',tag:'정리',cap:'코드',b:'<pre>Deque&lt;String&gt; q = new ArrayDeque&lt;&gt;();\nMap&lt;String,Integer&gt; dist = new HashMap&lt;&gt;();\nq.offer(start); dist.put(start, 0);\nwhile (!q.isEmpty()) {\n  String v = q.poll();\n  for (String n : g.get(v))\n    if (!dist.containsKey(n)) {\n      dist.put(n, dist.get(v) + 1);\n      q.offer(n);\n    }\n}</pre>',i:'<code>dist</code>가 방문 표시와 거리 기록을 함께 해요. 큐에 <b>넣을 때</b> 방문 처리해야 같은 정점이 두 번 들어가지 않아요.',show:['s','a','b','c','d','e','f'],
  flow:[['s','a','q',''],['s','b','q',''],['a','c','q',''],['a','d','q',''],['b','e','q',''],['d','f','ok','']],c:['BFS','큐','거리 순서','최단 거리'],good:3}
];
const LEARN=[['그래프와 인접 리스트',0],['BFS와 큐',1],['방문 표시',2],['BFS의 최단 거리',3],['DFS와 스택·재귀',4],['DFS가 맞는 문제',5],['BFS와 DFS 비교',6]];
const CODE={lines:["bfs(start):", "  queue = [start]; visited = {start}", "  while queue:", "    v = queue.pop_front()", "    for w in adj[v]:", "      if w not in visited:", "        visited.add(w); queue.push(w)", "", "dfs(v):", "  visited.add(v)", "  for w in adj[v]:", "    if w not in visited: dfs(w)"],
 at:[[], [1, 2, 4, 5, 6, 7], [3, 4, 5, 6, 7], [3, 4, 5, 6, 7], [9, 10, 11, 12], [11, 12], [], [1, 2, 3, 4, 5, 6, 7]],
 cnt:{"큐": ["–", "지우 민호", "서연 하준 유나", "유나 도윤", "–", "–", "–", "–"], "방문": ["–", "3명", "6명", "7명", "3명", "7명", "–", "–"]}};
