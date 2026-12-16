-- 레슨: 트랜잭션과 격리 수준 (isolation), Atomic Update와 MVCC (atomic-mvcc), 중복 요청 막기 (dedupe)
-- 실행: docker compose -f examples/sql/compose.yml exec db sh -c "mysql -uroot -palgo shop < /examples/transactions.sql"

SELECT @@transaction_isolation;   -- REPEATABLE-READ (MySQL 기본)

-- isolation 2단계: 중간에 실패하면 모두 취소
START TRANSACTION;
UPDATE account SET bal = bal - 10000 WHERE id = 1;
UPDATE account SET bal = bal + 10000 WHERE id = 2;
ROLLBACK;
SELECT id, bal FROM account ORDER BY id;   -- 1: 50000, 2: 0 그대로

-- isolation 8단계: 조건부 UPDATE, 잔액이 있을 때만 차감
UPDATE account SET bal = bal - 30000 WHERE id = 1 AND bal >= 30000;
SELECT ROW_COUNT() AS changed;             -- 1
UPDATE account SET bal = bal - 30000 WHERE id = 1 AND bal >= 30000;
SELECT ROW_COUNT() AS changed;             -- 0 → 잔액 부족
SELECT bal FROM account WHERE id = 1;      -- 20000

-- atomic-mvcc: 확인과 증가를 한 문장으로 (정원 100)
UPDATE events SET current_count = 99 WHERE id = 1;
UPDATE events SET current_count = current_count + 1
 WHERE id = 1 AND current_count < capacity;
SELECT ROW_COUNT() AS changed;             -- 1 (100번째 자리)
UPDATE events SET current_count = current_count + 1
 WHERE id = 1 AND current_count < capacity;
SELECT ROW_COUNT() AS changed;             -- 0 → 정원 마감
SELECT current_count FROM events WHERE id = 1;   -- 100

-- dedupe: UNIQUE (event_id, user_id)가 중복 신청을 막아요
INSERT INTO applications (event_id, user_id) VALUES (1, 42);
INSERT IGNORE INTO applications (event_id, user_id) VALUES (1, 42);   -- 경고만, 들어가지 않음
SELECT COUNT(*) AS applied FROM applications WHERE event_id = 1 AND user_id = 42;   -- 1

-- 두 세션으로 직접 해 보기 (터미널 두 개에서 mysql 접속)
--  세션 A: START TRANSACTION; SELECT bal FROM account WHERE id = 1 FOR UPDATE;
--  세션 B: UPDATE account SET bal = bal + 1 WHERE id = 1;    ← A가 끝날 때까지 기다려요
--  세션 A: COMMIT;                                          ← 이제 B가 진행돼요
--
--  세션 A: START TRANSACTION; SELECT bal FROM account WHERE id = 2;   (값 x)
--  세션 B: UPDATE account SET bal = bal + 500 WHERE id = 2;          (자동 커밋)
--  세션 A: SELECT bal FROM account WHERE id = 2;   ← REPEATABLE READ라 여전히 x (스냅샷)
--  세션 A: SELECT bal FROM account WHERE id = 2 FOR UPDATE;   ← 잠금 읽기는 최신 값 x + 500
--  세션 A: COMMIT;
