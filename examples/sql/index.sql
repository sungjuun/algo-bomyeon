-- 레슨: 인덱스 (index)
-- 실행: docker compose -f examples/sql/compose.yml exec db sh -c "mysql -uroot -palgo shop < /examples/index.sql"
-- 주문 30만 건을 만들고, 인덱스 전후의 EXPLAIN을 비교해요.

DROP TABLE IF EXISTS big_orders;
CREATE TABLE big_orders (
  id         BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id    BIGINT NOT NULL,
  status     VARCHAR(10) NOT NULL,
  created_at DATETIME NOT NULL
);

-- 숫자 0~999를 두 번 곱해 30만 행 만들기
SET SESSION cte_max_recursion_depth = 1000;
INSERT INTO big_orders (user_id, status, created_at)
WITH RECURSIVE n AS (SELECT 0 AS i UNION ALL SELECT i + 1 FROM n WHERE i < 999)
SELECT (a.i * 300 + b.i) % 5000 + 1,
       ELT(1 + (a.i + b.i) % 3, 'PAID', 'CREATED', 'CANCELED'),
       '2026-01-01' + INTERVAL ((a.i * 300 + b.i) % 525600) MINUTE
FROM n a JOIN n b ON b.i < 300;
ANALYZE TABLE big_orders;

-- 2단계: 인덱스 없음  → type: ALL, rows: 약 30만, Using filesort
EXPLAIN SELECT * FROM big_orders WHERE user_id = 1001 ORDER BY created_at DESC LIMIT 20;

-- 4단계: user_id 인덱스  → type: ref, rows: 약 60, 여전히 Using filesort
CREATE INDEX idx_user ON big_orders (user_id);
EXPLAIN SELECT * FROM big_orders WHERE user_id = 1001 ORDER BY created_at DESC LIMIT 20;

-- 5단계: 복합 인덱스 (user_id, created_at)  → Backward index scan, filesort 사라짐
CREATE INDEX idx_user_created ON big_orders (user_id, created_at);
EXPLAIN SELECT * FROM big_orders WHERE user_id = 1001 ORDER BY created_at DESC LIMIT 20;

-- 6단계: 컬럼에 함수를 씌우면 범위 탐색을 못 해요
CREATE INDEX idx_created ON big_orders (created_at);
EXPLAIN SELECT COUNT(*) FROM big_orders WHERE DATE(created_at) = '2026-03-01';
EXPLAIN SELECT COUNT(*) FROM big_orders
 WHERE created_at >= '2026-03-01' AND created_at < '2026-03-02';   -- type: range

-- 7단계: 커버링 인덱스  → Extra: Using index (테이블에 다녀오지 않음)
CREATE INDEX idx_user_cov ON big_orders (user_id, created_at, status);
EXPLAIN SELECT id, status, created_at FROM big_orders WHERE user_id = 1001 ORDER BY created_at DESC LIMIT 20;
