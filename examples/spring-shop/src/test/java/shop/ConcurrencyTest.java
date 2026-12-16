package shop;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import shop.domain.Product;
import shop.repository.MemberRepository;
import shop.repository.ProductRepository;
import shop.service.BusinessException;
import shop.service.OrderLine;
import shop.service.OrderService;

import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;

// 레슨: 선착순 — 재고 10개에 100명이 동시에 주문해도 정확히 10명만 성공해요.
@SpringBootTest
class ConcurrencyTest {
    @Autowired OrderService orders;
    @Autowired ProductRepository products;
    @Autowired MemberRepository members;

    @Test
    void 재고_10개에_100명이_동시에_주문하면_10명만_성공한다() throws Exception {
        Product keycap = products.save(new Product("선착순 키캡", 30000, 10));
        Long memberId = members.findByEmail("sungjun@example.com").orElseThrow().getId();

        int people = 100;
        ExecutorService pool = Executors.newFixedThreadPool(32);
        CountDownLatch start = new CountDownLatch(1), done = new CountDownLatch(people);
        AtomicInteger ok = new AtomicInteger(), soldOut = new AtomicInteger();

        for (int i = 0; i < people; i++) {
            pool.submit(() -> {
                try {
                    start.await();  // 모두 준비된 뒤 한꺼번에 출발
                    orders.place(memberId, List.of(new OrderLine(keycap.getId(), 1)));
                    ok.incrementAndGet();
                } catch (BusinessException e) {
                    soldOut.incrementAndGet();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            });
        }
        start.countDown();
        done.await();
        pool.shutdown();

        assertThat(ok.get()).isEqualTo(10);
        assertThat(soldOut.get()).isEqualTo(90);
        assertThat(products.findById(keycap.getId()).orElseThrow().getStock()).isZero();
    }
}
