const N={
  web:{x:450,y:0,label:'정렬 전',k:'laptop'},
  top:{x:450,y:0,label:'5 2 9 1',sub:'정렬 전',k:'store',tone:'cream',icon:'queue'},
  L:{x:60,y:220,label:'5 2',sub:'왼쪽 절반',k:'store',tone:'lav',icon:'split'},
  R:{x:840,y:220,label:'9 1',sub:'오른쪽 절반',k:'store',tone:'lav',icon:'split'},
  l1:{x:-135,y:330,label:'5',sub:'하나짜리',k:'store',tone:'amber',icon:'store'},
  l2:{x:255,y:330,label:'2',sub:'하나짜리',k:'store',tone:'amber',icon:'store'},
  r1:{x:645,y:330,label:'9',sub:'하나짜리',k:'store',tone:'amber',icon:'store'},
  r2:{x:1035,y:330,label:'1',sub:'하나짜리',k:'store',tone:'amber',icon:'store'},
  ML:{x:60,y:440,label:'2 5',sub:'합침',k:'store',tone:'green',icon:'queue'},
  MR:{x:840,y:440,label:'1 9',sub:'합침',k:'store',tone:'green',icon:'queue'},
  F:{x:450,y:660,label:'1 2 5 9',sub:'정렬 끝',k:'store',tone:'blue',icon:'queue'}
};
const LINKS=[['top','L'],['top','R'],['L','l1'],['L','l2'],['R','r1'],['R','r2'],['l1','ML'],['l2','ML'],['r1','MR'],['r2','MR'],['ML','F'],['MR','F']];
const S=[
 {note:['top','가격순으로 보고 싶어요'],t:'정렬이 필요한 순간',tag:'시작',cap:'정렬',b:'상품을 가격순으로 보여 주고, 이분 탐색을 하고, 중복을 찾고, 순위를 매길 때 모두 <b>정렬</b>이 먼저 필요해요. 가장 쉬운 방법은 "가장 작은 걸 찾아 맨 앞으로"를 반복하는 <b>선택 정렬</b>이에요.',i:'선택·삽입·버블 정렬은 이해하기 쉽지만 비교가 약 n²/2번이라 <b>O(n²)</b>이에요. 100만 건에는 쓸 수 없어요.',show:['top','L','R'],
  flow:[],c:['선택 정렬','–','약 n²/2','O(n²)'],w:3},
 {note:['top','거의 정렬돼 있으면 빠름'],t:'삽입 정렬: 카드를 끼워 넣듯',tag:'삽입 정렬',cap:'삽입 정렬',b:'손에 든 카드를 정리하듯, 앞쪽은 정렬된 상태로 두고 다음 값을 <b>알맞은 자리에 끼워</b> 넣어요.<pre>5 | 2 9 1   → 2 5 | 9 1\n2 5 | 9 1   → 2 5 9 | 1\n2 5 9 | 1   → 1 2 5 9</pre>',i:'최악은 O(n²)이지만 <b>거의 정렬된</b> 데이터에서는 거의 O(n)이에요. 그래서 실제 정렬 라이브러리가 작은 구간에 섞어 써요.',show:['top','L','R'],
  flow:[],c:['삽입 정렬','–','최악 n²','거의 정렬되면 빠름']},
 {note:['top','반으로 나누기'],t:'병합 정렬: 먼저 반으로 나눠요',tag:'병합 정렬',cap:'나누기',b:'빠른 정렬의 대표, <b>병합 정렬</b>은 "나눠서 정복"해요. 먼저 배열을 <b>반으로</b> 나눠요.',i:'큰 문제를 같은 모양의 작은 문제로 쪼개서 푸는 방식을 <b>분할 정복</b>이라고 해요.',show:['top','L','R'],
  flow:[['top','L','q','5 2'],['top','R','q','9 1']],c:['병합 정렬','1단계 나눔','–','–']},
 {note:['L','하나짜리는 이미 정렬됨'],t:'하나가 될 때까지 나눠요',tag:'병합 정렬',cap:'끝까지',b:'더 이상 못 나눌 때까지, 즉 <b>원소가 하나</b>가 될 때까지 계속 반으로 나눠요. 원소가 하나뿐인 배열은 그 자체로 이미 정렬된 상태예요.',i:'n개를 하나가 될 때까지 반씩 나누면 <b>log₂ n</b>단계가 걸려요. 4개면 2단계, 100만 개면 약 20단계예요.',show:['top','L','R','l1','l2','r1','r2'],
  flow:[['L','l1','q','5'],['L','l2','q','2'],['R','r1','q','9'],['R','r2','q','1']],c:['병합 정렬','log n 단계','–','–']},
 {note:['ML','앞에서부터 작은 쪽을 꺼냄'],t:'정렬된 둘을 합쳐요',tag:'병합 정렬',cap:'합치기',b:'이제 거꾸로 올라오며 <b>합쳐요</b>. 정렬된 두 목록의 <b>맨 앞끼리만</b> 비교해서 작은 쪽을 꺼내면, 합친 결과도 정렬돼요. [5]와 [2]는 [2 5]로, [9]와 [1]은 [1 9]로.<pre>void merge(int[] a, int lo, int mid,\n           int hi, int[] tmp) {\n  int i = lo, j = mid, k = lo;\n  while (i &lt; mid &amp;&amp; j &lt; hi)\n    tmp[k++] = a[i] &lt;= a[j]\n             ? a[i++] : a[j++];\n  while (i &lt; mid) tmp[k++] = a[i++];\n  while (j &lt; hi)  tmp[k++] = a[j++];\n  System.arraycopy(tmp, lo, a, lo,\n                   hi - lo);\n}</pre><code>&lt;=</code>로 왼쪽을 먼저 꺼내서 같은 값의 순서가 유지돼요(안정 정렬).',i:'합칠 때는 앞에서부터 한 번씩만 보니까 두 목록 길이의 합만큼, 즉 <b>O(n)</b>이에요.',show:['L','R','l1','l2','r1','r2','ML','MR'],
  flow:[['l2','ML','ok','2 먼저'],['l1','ML','ok','5'],['r2','MR','ok','1 먼저'],['r1','MR','ok','9']],c:['병합 정렬','합치는 중','앞끼리 비교','–']},
 {note:['F','1 2 5 9'],t:'끝까지 합치면 정렬 끝',tag:'병합 정렬',cap:'완성',b:'[2 5]와 [1 9]를 합쳐요. 1 &lt; 2 → 1, 2 &lt; 9 → 2, 5 &lt; 9 → 5, 남은 9. 결과는 <b>[1 2 5 9]</b>.',i:'단계가 log n개, 단계마다 합치는 일이 n번 → <b>O(n log n)</b>이에요. 늘 같은 속도라 믿을 만하지만, 합칠 때 <b>추가 메모리</b>가 n만큼 들어요.',show:['ML','MR','F'],
  flow:[['MR','F','ok','1'],['ML','F','ok','2'],['ML','F','ok','5'],['MR','F','ok','9']],c:['병합 정렬','완성','n × log n','O(n log n)'],good:3},
 {note:['top','피벗 기준으로 나누기'],t:'퀵 정렬과 실제 라이브러리',tag:'실무',cap:'라이브러리',b:'<b>퀵 정렬</b>은 기준값(피벗)보다 작은 것은 왼쪽, 큰 것은 오른쪽으로 나눈 뒤 각각을 다시 정렬해요. 평균 O(n log n)이고 빠르지만, 피벗을 계속 잘못 고르면 O(n²)이에요.<pre>Arrays.sort(prices);          // int[]\norders.sort(Comparator\n    .comparing(Order::price)\n    .thenComparing(Order::id));\n// 내림차순\norders.sort(Comparator\n    .comparing(Order::price).reversed());</pre>',i:'자바의 <code>Arrays.sort(int[])</code>는 듀얼 피벗 퀵 정렬, 객체 정렬 <code>List.sort</code>·<code>Collections.sort</code>는 병합과 삽입을 섞은 <b>TimSort</b>예요. 직접 구현하기보다 이걸 쓰세요.',show:['top','L','R'],
  flow:[['top','L','q','피벗보다 작음'],['top','R','q','피벗보다 큼']],c:['퀵 · TimSort','평균 log n 단계','피벗 비교','평균 O(n log n)'],good:3},
 {note:['F','같은 가격이면 먼저 온 순서 유지'],t:'정리: 안정 정렬과 실무 팁',tag:'정리',cap:'정리',b:'<pre>선택·버블      O(n²)\n삽입           O(n²), 거의 정렬되면 O(n)\n병합           O(n log n), 메모리 n, 안정\n퀵             평균 O(n log n), 최악 O(n²)\nTimSort        O(n log n), 안정 (자바 객체)</pre><code>orders.sort(Comparator.comparing(Order::price)\n  .thenComparing(Order::createdAt));</code>',i:'<b>안정 정렬</b>은 값이 같은 것들의 원래 순서를 지켜요. DB에서는 <code>ORDER BY</code> 컬럼에 맞는 인덱스가 있으면 정렬 자체를 건너뛰어요(EXPLAIN의 Using filesort가 사라져요).',show:['top','L','R','l1','l2','r1','r2','ML','MR','F'],
  flow:[['ML','F','ok',''],['MR','F','ok','']],c:['상황별','log n 단계','n log n','라이브러리 사용'],good:3}
];
const LEARN=[['O(n²) 정렬의 한계',0],['삽입 정렬',1],['분할 정복으로 나누기',3],['정렬된 두 목록 합치기',4],['병합 정렬의 O(n log n)',5],['퀵 정렬과 TimSort',6],['안정 정렬',7]];
const CODE={lines:[
 'insertion_sort(a):',
 '  for i in 1 .. n-1:',
 '    j = i',
 '    while j > 0 and a[j-1] > a[j]:',
 '      swap(a[j-1], a[j]); j -= 1',
 '',
 'merge_sort(a):',
 '  if len(a) <= 1: return a',
 '  L = merge_sort(a[0 : mid])',
 '  R = merge_sort(a[mid : n])',
 '  return merge(L, R)',
 '',
 'merge(L, R):',
 '  while L and R:',
 '    out += (L[0] <= R[0] ? L : R).pop_front()',
 '  return out + L + R'],
 at:[[],[1,2,3,4,5],[7,9,10],[8],[11,13,14,15],[13,14,15],[],[]],
 cnt:{'병합 비교':['–','–','0','0','2','5','–','–'],'남은 목록':['–','–','2개','4개','2개','1개','–','–']}};
