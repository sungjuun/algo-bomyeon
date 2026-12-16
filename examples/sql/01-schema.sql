-- 레슨: SQL 기초 (sql-basics), 정규화와 테이블 설계 (normalize)
-- 컨테이너가 처음 뜰 때 자동으로 실행돼요 (compose.yml 참고)
SET NAMES utf8mb4;
USE shop;

CREATE TABLE members (
  id    BIGINT PRIMARY KEY,
  name  VARCHAR(30) NOT NULL,
  grade VARCHAR(10) NOT NULL DEFAULT 'BASIC'
);

CREATE TABLE products (
  id    BIGINT PRIMARY KEY,
  name  VARCHAR(50) NOT NULL,
  price INT NOT NULL
);

-- 레슨 sql-basics 1단계의 orders 표
CREATE TABLE orders (
  id         BIGINT PRIMARY KEY AUTO_INCREMENT,
  member_id  BIGINT NOT NULL,
  amount     INT NOT NULL,
  status     VARCHAR(10) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_member FOREIGN KEY (member_id) REFERENCES members (id)
);

-- 다대다(주문-상품)는 가운데 연결 테이블로 (normalize 5단계)
CREATE TABLE order_items (
  order_id   BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  qty        INT NOT NULL,
  price      INT NOT NULL,          -- 주문 당시 가격 (상품 가격이 바뀌어도 그대로)
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders (id),
  FOREIGN KEY (product_id) REFERENCES products (id)
);

-- 선착순 이벤트 (seonchaksun, atomic-mvcc, dedupe)
CREATE TABLE events (
  id            BIGINT PRIMARY KEY,
  capacity      INT NOT NULL,
  current_count INT NOT NULL DEFAULT 0
);

CREATE TABLE applications (
  id       BIGINT PRIMARY KEY AUTO_INCREMENT,
  event_id BIGINT NOT NULL,
  user_id  BIGINT NOT NULL,
  CONSTRAINT uk_event_user UNIQUE (event_id, user_id)
);

-- 계좌 이체 (isolation)
CREATE TABLE account (
  id  BIGINT PRIMARY KEY,
  bal BIGINT NOT NULL
);

INSERT INTO members VALUES (1, '성준', 'VIP'), (2, '지우', 'GOLD'), (3, '민호', 'BASIC');
INSERT INTO products VALUES (1, '펜', 1500), (2, '노트', 3000), (3, '가방', 45000);
INSERT INTO orders (id, member_id, amount, status) VALUES
  (1, 1, 30000, 'PAID'), (2, 2, 12000, 'PAID'), (3, 1, 8000, 'CANCELED'),
  (4, 3, 45000, 'PAID'), (5, 1, 15000, 'PAID'), (6, 2, 22000, 'CREATED');
INSERT INTO order_items VALUES (1, 1, 2, 1500), (1, 2, 9, 3000), (4, 3, 1, 45000);
INSERT INTO events VALUES (1, 100, 0);
INSERT INTO account VALUES (1, 50000), (2, 0);
