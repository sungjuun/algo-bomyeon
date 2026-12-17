# 따라 해 보는 예제

레슨에 나오는 코드를 **그대로 붙여 넣어 실행할 수 있는** 전체 예제예요. 각 예제는 결과를 스스로 확인하고, 모두 맞으면 마지막 줄에 `통과`를 출력해요.

## Spring Boot 쇼핑몰 (`spring-shop/`)

2·3단계 레슨(컨트롤러, 검증, 에러 응답, JPA, @Transactional, N+1, 선착순, JWT, Spring Security, 테스트, Docker)을
한 프로젝트로 모은 쇼핑몰이에요. JDK 17만 있으면 설치 없이 실행돼요(메모리 DB).

```bash
cd examples/spring-shop
./gradlew test       # 테스트 21개 (Windows: gradlew.bat test)
./gradlew bootRun    # http://localhost:8080/api/products
```

레슨과 코드의 연결, 직접 바꿔 보는 실험은 [spring-shop/README.md](spring-shop/README.md)에 있어요.

## Java (`java/`)

JDK 17 이상만 있으면 돼요. 빌드 도구 없이 파일 하나를 바로 실행해요.

```bash
cd examples/java
java -Dfile.encoding=UTF-8 Sorting.java
```

`-Dfile.encoding=UTF-8`은 Windows에서 JDK 17을 쓸 때 한글이 깨지지 않게 해요(JDK 18부터는 없어도 돼요).

| 파일 | 레슨 |
|---|---|
| `VariablesTypes.java` | 변수와 자료형 |
| `ControlFlow.java` | 조건과 반복 |
| `FunctionsStack.java` | 함수와 호출 스택 |
| `Binary.java` | 0과 1로 표현하기 |
| `JavaOop.java` | 객체지향 |
| `JavaCollections.java` | 컬렉션 (List·Set·Map, 순회 중 삭제, ConcurrentHashMap) |
| `JavaGenerics.java` | 제네릭 (raw 타입, 제네릭 클래스·메서드, 와일드카드, 타입 소거) |
| `JavaException.java` | 예외 처리 (감싸기와 cause, 삼키기, try-with-resources) |
| `ArrayListDemo.java` | 배열과 연결 리스트 |
| `StackQueue.java` | 스택과 큐 (괄호 짝 맞추기) |
| `HashTable.java` | 해시 테이블 (two sum, equals·hashCode) |
| `TreeHeap.java` | 트리와 힙 (이진 탐색 트리, 상위 k개) |
| `BigO.java` | Big-O (O(n²)과 O(n) 시간 비교) |
| `Recursion.java` | 재귀와 분할 정복 |
| `Sorting.java` | 정렬 (삽입·병합 정렬, Comparator) |
| `BinarySearch.java` | 이분 탐색 (lower bound, 답을 이분 탐색) |
| `TwoPointerPrefixSum.java` | 투 포인터·슬라이딩 윈도우, 누적 합 |
| `Graphs.java` | BFS·DFS, 다익스트라, 유니온 파인드·위상 정렬 |
| `GreedyBacktracking.java` | 그리디, 백트래킹 |
| `DynamicProgramming.java` | 동적 계획법 기초·응용 |
| `LruCache.java` | LRU 캐시 직접 만들기 |
| `Concurrency.java` | 스레드, 동기화, 선착순 Lost Update |

## SQL (`sql/`)

Docker로 MySQL 8.0을 띄워서 실행해요.

```bash
docker compose -f examples/sql/compose.yml up -d          # 처음 뜰 때 01-schema.sql로 표와 데이터를 만들어요
docker compose -f examples/sql/compose.yml exec db sh -c "mysql -uroot -palgo --table shop < /examples/sql-basics.sql"
docker compose -f examples/sql/compose.yml exec db mysql -uroot -palgo shop   # 직접 쿼리 써 보기
docker compose -f examples/sql/compose.yml down -v        # 정리
```

| 파일 | 레슨 |
|---|---|
| `01-schema.sql` | 정규화와 테이블 설계 (표와 예제 데이터) |
| `sql-basics.sql` | SQL 기초, JOIN과 실행 계획 |
| `index.sql` | 인덱스 (30만 행으로 EXPLAIN 전후 비교) |
| `transactions.sql` | 트랜잭션과 격리 수준, Atomic Update, 중복 요청 막기 (두 세션 실습 안내 포함) |

비밀번호 `algo`는 로컬 실습용 예제 값이에요.

## 검사

```bash
python tools/tests/check_examples.py          # Java 전부
python tools/tests/check_examples.py --sql    # SQL도 (MySQL 3307 포트, compose.yml 기준)
```

GitHub Actions가 push마다 Java 예제와 SQL 예제(MySQL 8.0)를 모두 돌려요.
