const N={
  web:{x:255,y:360,label:'상품 API',k:'laptop'},
  app:{x:255,y:360,label:'상품 API',sub:'상세 조회',k:'server',tone:'blue',icon:'api'},
  map:{x:450,y:250,label:'해시 맵',sub:'키 → 노드',k:'store',tone:'amber',icon:'key'},
  db:{x:600,y:360,label:'상품 DB',k:'db'},
  hd:{x:150,y:140,label:'head',sub:'가장 최근 쪽',k:'store',tone:'cream',icon:'queue'},
  p9:{x:300,y:55,label:'상품 9',sub:'최근',k:'store',tone:'green',icon:'store'},
  p3:{x:450,y:-30,label:'상품 3',sub:'',k:'store',tone:'green',icon:'store'},
  p7:{x:600,y:-115,label:'상품 7',sub:'가장 오래됨',k:'store',tone:'coral',icon:'store'},
  tl:{x:750,y:-200,label:'tail',sub:'오래된 쪽',k:'store',tone:'cream',icon:'queue'},
  p5:{x:60,y:250,label:'상품 5',sub:'새로 들어옴',k:'store',tone:'blue',icon:'store'}
};
const LINKS=[['app','map'],['app','db'],['map','p9'],['map','p3'],['map','p7'],['hd','p9'],['p9','p3'],['p3','p7'],['p7','tl'],['p5','hd'],['map','p5']];
const L=['hd','p9','p3','p7','tl'], ALL=['app','map','db'].concat(L);
const S=[
 {note:['map','3칸 중 3칸 사용'],t:'캐시가 가득 찼어요',tag:'문제',cap:'가득 참',b:'상품 상세를 메모리 캐시에 담아요. 자리는 <b>3개</b>뿐인데 이미 상품 9, 3, 7이 들어 있어요. 상품 5를 조회했더니 캐시에 없어서 DB에서 읽었어요. 이제 이걸 넣으려면 <b>누군가 하나를 빼야</b> 해요.',i:'누구를 뺄지 정하는 규칙을 <b>교체 정책</b>(eviction policy)이라고 해요.',show:['app','map','db'],
  flow:[['app','map','q','상품 5?'],['map','app','bad','없음 (miss)'],['app','db','q','DB 조회'],['db','app','ok','상품 5']],c:['3 / 3','miss','상품 5','누구를 빼지?'],w:3},
 {note:['p7','가장 오래 안 쓴 것'],t:'가장 오래 안 쓴 것을 빼요: LRU',tag:'정책',cap:'LRU',b:'먼저 들어온 것을 빼는 <b>FIFO</b>, 가장 적게 쓴 것을 빼는 <b>LFU</b>도 있지만, 가장 흔한 건 <b>가장 오래전에 쓴 것</b>을 빼는 <b>LRU</b>(Least Recently Used)예요. 최근에 쓴 건 곧 또 쓸 가능성이 높다는 생각이에요.',i:'사용 순서로 줄을 세워 두면 맨 뒤(tail 쪽)가 버릴 대상이에요. 지금 순서는 9(최근) → 3 → 7(오래됨).',show:L,
  flow:[['hd','p9','q','최근'],['p3','p7','q','오래됨']],c:['3 / 3','LRU','상품 7','버릴 후보']},
 {note:['map','조회는 맵, 순서는 리스트'],t:'세 가지를 모두 O(1)로',tag:'설계',cap:'요구 사항',b:'캐시는 요청마다 쓰이니 빨라야 해요. ① 키로 찾기 ② 방금 쓴 것을 맨 앞으로 옮기기 ③ 맨 뒤를 빼기. 해시 맵만 쓰면 ①은 빠르지만 <b>순서를 모르고</b>, 리스트만 쓰면 순서는 알지만 <b>찾는 데 O(n)</b>이에요.',i:'그래서 둘을 합쳐요. 해시 맵은 "키 → 리스트의 노드"를 가리키고, 리스트는 사용 순서를 들고 있어요.',show:ALL,
  flow:[['map','p9','q','키 → 노드'],['map','p3','q',''],['map','p7','q','']],c:['맵 + 리스트','O(1)','–','둘을 합침'],good:1},
 {note:['hd','앞뒤를 모두 아는 노드'],t:'이중 연결 리스트로 이어요',tag:'설계',cap:'이중 연결',b:'노드가 <b>앞(prev)과 뒤(next)</b>를 모두 알면, 중간의 노드를 떼어 낼 때 앞뒤를 바로 이어 붙일 수 있어 O(1)이에요. 맨 앞과 맨 뒤에 빈 노드(head, tail)를 두면 경계 처리가 쉬워져요.<pre>class Node {\n  int key; Product value;\n  Node prev, next;\n}</pre>',i:'한쪽만 아는 단일 연결 리스트면 떼어 낼 때 앞 노드를 찾으려고 처음부터 훑어야 해요.',show:ALL,
  flow:[['hd','p9','ok','next'],['p9','p3','ok','next'],['p3','p7','ok','next'],['p7','tl','ok','next']],c:['맵 + 이중 리스트','O(1)','–','head · tail'],good:1},
 {note:['p3','떼어 내서 맨 앞으로'],t:'get: 쓴 것은 맨 앞으로',tag:'get',cap:'get',b:'상품 3을 조회하면 해시 맵으로 노드를 바로 찾고(O(1)), 리스트에서 <b>떼어 내</b> head 바로 뒤에 붙여요(O(1)). 순서는 3 → 9 → 7이 돼요.<pre>Product get(int key) {\n  Node n = map.get(key);\n  if (n == null) return null;\n  unlink(n); addFront(n);\n  return n.value;\n}</pre>',i:'조회할 때도 순서가 바뀌는 게 LRU의 핵심이에요. 이제 가장 오래된 건 여전히 상품 7이에요.',show:ALL,
  flow:[['app','map','q','get(3)'],['map','p3','ok','노드 찾기'],['p3','hd','ok','맨 앞으로']],c:['3 / 3','hit','상품 3','O(1)'],good:3},
 {note:['p7','tail 앞 = 가장 오래됨'],t:'put: 가득 차면 맨 뒤를 빼요',tag:'put',cap:'put',b:'상품 5를 넣으려는데 가득 찼어요. tail 바로 앞의 <b>상품 7</b>을 리스트에서 떼고 해시 맵에서도 지워요. 그리고 상품 5를 head 바로 뒤에 넣고 맵에 등록해요. 모두 O(1).',i:'리스트와 맵 둘 다에서 지워야 해요. 한쪽만 지우면 맵이 없는 노드를 가리키거나, 리스트에 유령 노드가 남아요.',show:ALL.concat(['p5']),
  flow:[['p7','tl','bad','리스트에서 제거'],['map','p7','bad','맵에서 제거'],['p5','hd','ok','맨 앞에 추가'],['map','p5','ok','맵에 등록']],c:['3 / 3','evict','상품 7 → 5','O(1)'],good:3},
 {note:['app','직접 만들 일은 드묾'],t:'실무에서는',tag:'실무',cap:'실무',b:'자바는 <code>LinkedHashMap</code>이 이 구조를 이미 갖고 있어요.<pre>new LinkedHashMap&lt;K, V&gt;(16, 0.75f, true) {\n  protected boolean removeEldestEntry(\n      Map.Entry&lt;K, V&gt; e) {\n    return size() &gt; 3;\n  }\n};</pre>세 번째 인자 <code>true</code>가 "조회 순서로 정렬"이에요.',i:'서버 캐시는 보통 Caffeine 같은 라이브러리를 써요. Redis는 <code>maxmemory-policy allkeys-lru</code>로 LRU를 쓰는데, 모든 키를 정확히 줄 세우지 않고 몇 개를 <b>샘플링해서</b> 가장 오래된 걸 빼는 근사 방식이에요.',show:['app','map','db'],
  flow:[['app','map','ok','hit'],['app','db','q','miss일 때만']],c:['LinkedHashMap','accessOrder','Caffeine · Redis','근사 LRU'],good:3},
 {note:['map','맵 = 찾기, 리스트 = 순서'],t:'정리',tag:'정리',cap:'정리',b:'<pre>해시 맵        키 → 노드, O(1) 찾기\n이중 연결 리스트 사용 순서, O(1) 이동\nget            찾고 → 맨 앞으로\nput            가득 차면 맨 뒤 제거\n               → 맨 앞에 추가</pre>',i:'면접 단골 문제지만, 핵심은 "필요한 연산마다 알맞은 자료구조를 붙인다"는 설계 감각이에요. 두 구조가 서로를 가리키게 해서 약점을 메웠어요.',show:ALL,
  flow:[['map','p9','ok',''],['hd','p9','ok','']],c:['맵 + 리스트','O(1)','LRU','설계 감각'],good:1}
];
const LEARN=[['캐시가 가득 찼을 때',0],['LRU 정책',1],['맵과 리스트를 합치는 이유',2],['이중 연결 리스트',3],['get: 맨 앞으로',4],['put: 맨 뒤 제거',5],['LinkedHashMap과 Redis',6]];
const CODE={lines:["get(key):", "  node = map.get(key)            // O(1)", "  if node 없음: return 없음", "  list.remove(node)              // O(1)", "  list.add_front(node)", "  return node.value", "", "put(key, value):", "  if map.size == capacity:", "    old = list.remove_last()     // 가장 오래 안 쓴 것", "    map.delete(old.key)", "  node = list.add_front(key, value)", "  map.set(key, node)"],
 at:[[8, 9], [10], [2, 4, 5, 10], [4, 5], [1, 2, 4, 5, 6], [8, 9, 10, 11, 12, 13], [], []],
 cnt:{"캐시 (앞 → 뒤)": ["9 → 3 → 7", "9 → 3 → 7", "9 → 3 → 7", "9 → 3 → 7", "3 → 9 → 7", "5 → 3 → 9", "–", "–"]}};
