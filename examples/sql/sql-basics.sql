-- 레슨: SQL 기초 (sql-basics), JOIN과 실행 계획 (join-plan)
-- 실행: docker compose -f examples/sql/compose.yml exec db sh -c "mysql -uroot -palgo shop < /examples/sql-basics.sql"
-- 각 쿼리 위 주석이 기대하는 결과예요.

-- 2단계: 결제된 2만 원 이상 주문  → 1(30000), 4(45000), 6은 CREATED라 빠짐
SELECT id, amount FROM orders
WHERE status = 'PAID' AND amount >= 20000
ORDER BY id;

-- 3단계: 최신 주문 3개  → 6, 5, 4
SELECT id, amount, status FROM orders
ORDER BY id DESC
LIMIT 3;

-- 5단계: JOIN으로 이름 붙이기  → 결제된 주문 4건과 회원 이름
SELECT o.id, m.name, o.amount
FROM orders o
JOIN members m ON m.id = o.member_id
WHERE o.status = 'PAID'
ORDER BY o.id;

-- 6단계: 회원별 결제 건수와 합계  → 1: 2건 45000, 2: 1건 12000, 3: 1건 45000
SELECT member_id, COUNT(*) AS cnt, SUM(amount) AS total
FROM orders
WHERE status = 'PAID'
GROUP BY member_id
ORDER BY member_id;

-- 7단계: 묶은 뒤 거르기(HAVING)  → 1(45000), 3(45000)
SELECT member_id, SUM(amount) AS total
FROM orders
WHERE status = 'PAID'
GROUP BY member_id
HAVING SUM(amount) >= 40000
ORDER BY member_id;

-- 4단계: 바꾸기는 트랜잭션 안에서 해 보고 되돌려요
START TRANSACTION;
INSERT INTO orders (member_id, amount, status) VALUES (3, 9000, 'CREATED');
UPDATE orders SET status = 'PAID' WHERE id = 6;
SELECT COUNT(*) AS paid_now FROM orders WHERE status = 'PAID';   -- 5
ROLLBACK;
SELECT COUNT(*) AS paid_after_rollback FROM orders WHERE status = 'PAID';   -- 4

-- join-plan: 실행 계획 보기
EXPLAIN SELECT o.id, m.name FROM orders o JOIN members m ON m.id = o.member_id WHERE m.grade = 'VIP';
