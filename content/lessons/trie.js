const N={
  web:{x:60,y:410,label:'검색창',sub:'"사" 입력',k:'laptop'},
  db:{x:255,y:520,label:'상품 DB',sub:'100만 개',k:'db'},
  root:{x:60,y:190,label:'root',sub:'빈 시작점',k:'store',tone:'cream',icon:'split'},
  sa:{x:255,y:80,label:'사',sub:'',k:'store',tone:'blue',icon:'chat'},
  su:{x:255,y:300,label:'수',sub:'',k:'store',tone:'blue',icon:'chat'},
  gwa:{x:450,y:-30,label:'과',sub:'end ✓ 사과',k:'store',tone:'green',icon:'chat'},
  tang:{x:450,y:190,label:'탕',sub:'end ✓ 사탕',k:'store',tone:'green',icon:'chat'},
  bak:{x:450,y:410,label:'박',sub:'end ✓ 수박',k:'store',tone:'green',icon:'chat'},
  jeup:{x:645,y:80,label:'즙',sub:'end ✓ 사과즙',k:'store',tone:'amber',icon:'chat'}
};
const LINKS=[['web','db'],['root','sa'],['root','su'],['sa','gwa'],['sa','tang'],['su','bak'],['gwa','jeup']];
const TRIE=['root','sa','su','gwa','tang','bak'], TRIE5=TRIE.concat(['jeup']);
const S=[
 {note:['db','매 글자마다 120ms'],t:'한 글자 칠 때마다 DB를 뒤져요',tag:'문제',cap:'LIKE 검색',b:'검색창에 "사"를 치면 "사과", "사과즙", "사탕"을 바로 추천하고 싶어요. 지금은 글자를 칠 때마다 DB에 <code>LIKE \'사%\'</code>를 보내요. 사용자가 많아지자 <b>타이핑 한 번마다 쿼리</b>가 쏟아져요.',i:'자동 완성은 "<b>이 글자들로 시작하는 단어</b>"를 아주 빨리, 아주 자주 찾는 일이에요. 이 모양에 딱 맞는 자료구조가 있어요.',show:['web','db'],
  flow:[['web','db','q',"LIKE '사%'"],['db','web','ok','120ms']],c:['사','–','DB 조회','느림'],w:3},
 {note:['sa','"사"로 시작하는 단어는 모두 이 아래'],t:'글자를 한 칸씩 내려가는 나무: 트라이',tag:'구조',cap:'트라이',b:'<b>트라이</b>(Trie)는 단어를 글자 단위로 쪼개 나무에 담아요. 같은 글자로 시작하는 단어는 <b>앞부분 길을 함께</b> 써요. 단어가 끝나는 노드에는 <b>end 표시</b>를 해요.<pre>root ─ 사 ─ 과(end)\n     │    └ 탕(end)\n     └ 수 ─ 박(end)</pre>',i:'"사"로 시작하는 단어를 찾으려면 root에서 "사"로 한 칸만 내려가면 돼요. 그 아래가 전부 후보예요.',show:TRIE,
  flow:[['root','sa','q','사'],['sa','gwa','q','과'],['sa','tang','q','탕'],['root','su','q','수'],['su','bak','q','박']],c:['–','6개 노드','3단어','앞부분 공유']},
 {note:['jeup','새 노드 + end ✓'],t:'넣기: 사과즙',tag:'insert',cap:'넣기',b:'"사과즙"을 넣어요. root에서 "사"가 있으니 내려가고, "과"도 있으니 내려가고, "즙"은 없으니 <b>새 노드를 만들고</b> end 표시를 해요.',i:'이미 있는 길은 그대로 쓰고 <b>없는 글자만</b> 새로 만들어요. 그래서 비슷한 단어가 많을수록 공간을 아껴요.',show:TRIE5,
  flow:[['root','sa','q','사 있음'],['sa','gwa','q','과 있음'],['gwa','jeup','ok','즙 새로']],c:['사과즙','root → 사 → 과','+1 노드','end 표시'],good:3},
 {note:['tang','end ✓ → 있음'],t:'찾기: 사탕이 있나요?',tag:'search',cap:'찾기',b:'"사탕"을 찾아요. root → 사 → 탕까지 내려갔고, 탕에 end 표시가 있으니 <b>있어요</b>. "사과주"를 찾으면 "과" 다음에 "주"가 없으니 바로 <b>없어요</b>.',i:'"사"를 찾으면 길은 있지만 end 표시가 없어서 단어로는 <b>없음</b>이에요. 길이 있는 것과 단어가 끝나는 것은 달라요.',show:TRIE5,
  flow:[['root','sa','q','사'],['sa','tang','ok','탕: end ✓'],['sa','gwa','q','사과주?'],['gwa','sa','bad','주 없음']],c:['사탕','root → 사 → 탕','–','있음'],good:3},
 {note:['sa','여기서 아래로 DFS'],t:'자동 완성: 접두어 아래를 모두 모아요',tag:'prefix',cap:'자동 완성',b:'"사"를 쳤을 때의 추천은, "사" 노드까지 내려간 다음 <b>그 아래를 깊이 우선으로 돌며</b> end인 노드를 모으면 돼요. 사과, 사과즙, 사탕이 나와요.',i:'후보가 수천 개면 다 모으면 느려요. 실무에서는 노드마다 <b>인기 상위 5개</b>를 미리 저장해 두고 바로 꺼내요.',show:TRIE5,
  flow:[['root','sa','q','사'],['sa','gwa','ok','사과'],['gwa','jeup','ok','사과즙'],['sa','tang','ok','사탕']],c:['사','root → 사','사과 · 사과즙 · 사탕','3개 추천'],good:2},
 {note:['root','단어 수와 상관없이 글자 수만큼'],t:'얼마나 빠를까요',tag:'복잡도',cap:'복잡도',b:'찾기와 넣기 모두 <b>단어 길이 L만큼</b> 내려가면 끝이라 O(L)이에요. 사전에 단어가 100개든 1억 개든 "사과즙"을 찾는 데는 세 칸이에요.<pre>              찾기     접두어 검색\n정렬 배열      O(L log n) O(L log n + k)\n해시 집합      O(L)     못 함 (순서 없음)\n트라이         O(L)     O(L + k)</pre>',i:'대신 노드마다 자식 표를 들고 있어서 <b>메모리를 많이</b> 써요. 자식이 하나뿐인 길을 한 노드로 합친 압축 트라이(래딕스 트리)로 줄이기도 해요.',show:TRIE5,
  flow:[['root','sa','q','1'],['sa','gwa','q','2'],['gwa','jeup','q','3']],c:['사과즙','3칸','O(L)','메모리 많음']},
 {note:['web','실무: 검색 엔진 · Redis'],t:'실무에서는',tag:'실무',cap:'실무',b:'직접 트라이를 짜기보다 이미 있는 도구를 많이 써요.<pre>Elasticsearch  edge n-gram으로 접두어 색인\n               (사, 사과, 사과즙 …)\nRedis          ZRANGEBYLEX key [사 [사\\xff\n               (사전순 범위로 접두어 찾기)\n코딩 테스트     접두어 판별, 전화번호 목록</pre>',i:'한글은 "ㅅ"만 쳐도 추천하려면 초성으로 쪼갠 키도 함께 색인해요. 자료구조는 같고, <b>무엇을 글자 하나로 볼지</b>만 달라져요.',show:['web','db'],
  flow:[['web','db','q','사'],['db','web','ok','미리 색인: 5ms']],c:['사','색인','상위 5개','빠름'],good:3},
 {note:['root','앞부분 공유 · O(L)'],t:'정리',tag:'정리',cap:'정리',b:'<pre>트라이     글자 단위 나무, 앞부분 공유\nend 표시   단어가 끝나는 노드\n넣기·찾기  O(L)\n자동 완성  접두어 노드 아래 DFS\n대가       메모리 (압축 트라이로 절약)</pre>',i:'"접두어"라는 말이 나오면 트라이를 떠올리세요. 자동 완성, 금칙어 검사, IP 라우팅 테이블(비트 단위 트라이)도 같은 생각이에요.',show:TRIE5,
  flow:[['root','sa','ok',''],['root','su','ok','']],c:['–','글자 수만큼','접두어','O(L)'],good:3}
];
const LEARN=[['자동 완성의 비용',0],['트라이 구조',1],['넣기',2],['찾기와 end 표시',3],['접두어 아래 모으기',4],['시간과 공간 복잡도',5],['실무 도구',6]];
const CODE={lines:["insert(word):","  node = root","  for ch in word:","    if ch not in node.children:","      node.children[ch] = 새 노드","    node = node.children[ch]","  node.end = true","","search(word):","  node = root","  for ch in word:","    if ch not in node.children: return false","    node = node.children[ch]","  return node.end","","startsWith(prefix):","  node = prefix 끝까지 내려가기","  node 아래를 DFS, end인 단어 모으기"],
 at:[[], [1, 2, 3, 6, 7], [3, 4, 5, 6, 7], [10, 11, 13, 14], [16, 17, 18], [3, 11], [], []],
 cnt:{"지금 노드": ["–", "root", "즙 (새로 만듦)", "탕 (end ✓)", "사 → DFS", "–", "–", "–"], "단어 수": ["–", "3", "4", "4", "4", "4", "–", "–"]}};
