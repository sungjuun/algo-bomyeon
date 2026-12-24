const N={
  web:{x:60,y:420,label:'34를 찾아요',k:'laptop'},
  c0:{x:255,y:310,label:'3',sub:'[0]',k:'store',tone:'cream',icon:'store'},
  c1:{x:405,y:225,label:'8',sub:'[1]',k:'store',tone:'cream',icon:'store'},
  c2:{x:555,y:140,label:'15',sub:'[2]',k:'store',tone:'cream',icon:'store'},
  c3:{x:705,y:55,label:'21',sub:'[3] 가운데',k:'store',tone:'amber',icon:'store'},
  c4:{x:855,y:-30,label:'34',sub:'[4]',k:'store',tone:'green',icon:'store'},
  c5:{x:1005,y:-115,label:'42',sub:'[5]',k:'store',tone:'cream',icon:'store'},
  c6:{x:1155,y:-200,label:'57',sub:'[6]',k:'store',tone:'cream',icon:'store'}
};
const LINKS=[['web','c0'],['c0','c1'],['c1','c2'],['c2','c3'],['c3','c4'],['c4','c5'],['c5','c6']];
const S=[
 {note:['web','앞에서부터면 5번'],t:'정렬된 목록에서 값 찾기',tag:'시작',cap:'목록',b:'가격이 <b>오름차순으로 정렬된</b> 상품 7개에서 34원을 찾아요. 앞에서부터 보면 3, 8, 15, 21, 34… 다섯 번째에 찾아요. 100만 개라면 최악 100만 번이에요.',i:'정렬돼 있다는 정보를 쓰면 훨씬 적게 볼 수 있어요. 업다운 숫자 맞히기처럼요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c0','q','3?']],c:['0 ~ 6','–','1','–']},
 {note:['c3','21 < 34 → 오른쪽'],t:'가운데부터 봐요',tag:'1번째',cap:'1번째 비교',b:'범위 0~6의 <b>가운데</b>, 3번 칸을 봐요. 21이에요. 찾는 34가 더 크니까 <b>21과 그 왼쪽은 볼 필요가 없어요</b>. 범위를 4~6으로 줄여요.',i:'한 번 비교로 후보가 7개에서 3개로 줄었어요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c3','q','mid=3 → 21']],c:['0 ~ 6 → 4 ~ 6','[3] 21','1','오른쪽으로']},
 {note:['c5','42 > 34 → 왼쪽'],t:'남은 범위의 가운데',tag:'2번째',cap:'2번째 비교',b:'범위 4~6의 가운데, 5번 칸은 42예요. 34가 더 작으니 <b>42와 그 오른쪽</b>을 버려요. 범위는 4~4.',i:'또 절반이 줄었어요. 남은 후보는 하나예요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c5','q','mid=5 → 42']],c:['4 ~ 6 → 4 ~ 4','[5] 42','2','왼쪽으로']},
 {note:['c4','찾았다!'],t:'세 번 만에 찾았어요',tag:'찾음',cap:'찾음',b:'범위 4~4의 가운데, 4번 칸이 34예요. <b>세 번</b> 만에 찾았어요. 앞에서부터 찾았다면 다섯 번이었어요.',i:'끝까지 없으면 범위가 비게 되고(lo &gt; hi), 그때 "없음"을 돌려줘요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c4','ok','mid=4 → 34 ✓']],c:['4 ~ 4','[4] 34','3','찾음'],good:3},
 {note:['web','100만 개도 약 20번'],t:'왜 이렇게 빠를까',tag:'O(log n)',cap:'O(log n)',b:'비교할 때마다 후보가 <b>절반</b>이 돼요. 7 → 3 → 1. n개면 log₂ n번이면 끝나요. 100만 개면 약 20번, 10억 개도 약 30번이에요.',i:'조건은 하나, <b>정렬돼 있어야</b> 해요. 정렬이 안 된 데이터에 한 번만 찾을 거라면 정렬(O(n log n))보다 그냥 훑기(O(n))가 나아요. 여러 번 찾을 때 이득이에요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c3','q','절반'],['web','c5','q','절반'],['web','c4','ok','끝']],c:['절반씩','–','log₂ n','O(log n)'],good:3},
 {note:['web','lo + (hi - lo) / 2'],t:'코드와 흔한 실수',tag:'코드',cap:'코드',b:'<pre>int lo = 0, hi = a.length - 1;\nwhile (lo &lt;= hi) {\n  int mid = lo + (hi - lo) / 2;\n  if (a[mid] == x) return mid;\n  if (a[mid] &lt; x) lo = mid + 1;\n  else hi = mid - 1;\n}\nreturn -1;</pre>',i:'<code>(lo + hi) / 2</code>는 아주 큰 배열에서 int가 넘칠 수 있어서 <code>lo + (hi - lo) / 2</code>로 써요. <code>mid + 1</code>, <code>mid - 1</code>을 빼먹으면 <b>무한 반복</b>에 빠져요. 자바엔 <code>Arrays.binarySearch</code>가 있어요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c3','q','mid'],['web','c5','q','mid'],['web','c4','ok','mid']],c:['lo ~ hi','mid','log₂ n','경계 주의']},
 {note:['web','"처음으로 ≥ x"도 찾기'],t:'값 말고 경계도 찾아요',tag:'응용',cap:'응용',b:'"30 이상인 첫 상품"처럼 <b>조건이 바뀌는 경계</b>를 찾을 때도 써요(lower bound). 더 나아가 "서버 몇 대면 1초 안에 처리될까?"처럼 <b>답 자체를 이분 탐색</b>하기도 해요. 답이 커질수록 조건이 한 번만 바뀌면 돼요.<pre>// x 이상인 첫 위치 (없으면 n)\nint lowerBound(int[] a, int x) {\n  int lo = 0, hi = a.length;\n  while (lo &lt; hi) {\n    int mid = (lo + hi) &gt;&gt;&gt; 1;\n    if (a[mid] &lt; x) lo = mid + 1;\n    else hi = mid;\n  }\n  return lo;\n}</pre><code>hi = a.length</code>, <code>lo &lt; hi</code>, <code>hi = mid</code> 세 가지를 한 벌로 외워 두면 경계 실수가 줄어요. <code>(lo + hi) &gt;&gt;&gt; 1</code>은 부호 없이 오른쪽으로 한 칸 미는 연산이라, 합이 int를 넘어도 올바른 가운데가 나와요.',i:'DB 인덱스(B-Tree)도, 어느 커밋에서 버그가 생겼는지 찾는 <code>git bisect</code>도 같은 원리예요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c3','q','21 ≥ 30? 아니오'],['web','c5','q','42 ≥ 30? 예'],['web','c4','ok','34 ≥ 30 → 경계']],c:['경계 찾기','mid','log₂ n','lower bound'],good:3},
 {note:['web','정렬 + 절반씩'],t:'정리',tag:'정리',cap:'정리',b:'<pre>조건      정렬된 데이터\n방법      가운데와 비교, 절반 버리기\n시간      O(log n)\n주의      mid 계산, 경계 +1/-1\n응용      경계 찾기, 답을 이분 탐색</pre>',i:'코딩 테스트에서 n이 크고 "최솟값의 최대", "가능한 최소 크기" 같은 표현이 보이면 이분 탐색을 떠올려 보세요.',show:['web','c0','c1','c2','c3','c4','c5','c6'],
  flow:[['web','c3','q',''],['web','c5','q',''],['web','c4','ok','']],c:['절반씩','가운데','log₂ n','정렬이 전제'],good:2}
];
const LEARN=[['앞에서부터 찾기의 한계',0],['가운데와 비교하기',1],['범위 좁히기',3],['O(log n)과 정렬 조건',4],['구현과 흔한 실수',5],['경계 찾기와 답 이분 탐색',6]];
const CODE={lines:["search(a, x):", "  lo, hi = 0, n - 1", "  while lo <= hi:", "    mid = (lo + hi) / 2", "    if a[mid] == x: return mid", "    if a[mid] < x: lo = mid + 1", "    else: hi = mid - 1", "  return -1          // 없음"],
 at:[[1, 2], [3, 4, 6], [3, 4, 7], [3, 4, 5], [3], [1, 2, 3, 4, 5, 6, 7, 8], [], []],
 cnt:{"비교": ["0번", "1번", "2번", "3번", "–", "–", "–", "–"], "범위": ["0~6", "4~6", "4~4", "찾음 (4번 칸)", "–", "–", "–", "–"]}};
