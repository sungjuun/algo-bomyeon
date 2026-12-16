package shop;

import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.support.TransactionTemplate;
import shop.domain.Member;
import shop.domain.Order;
import shop.domain.Product;
import shop.domain.Role;
import shop.repository.MemberRepository;
import shop.repository.OrderRepository;
import shop.repository.ProductRepository;

import static org.assertj.core.api.Assertions.assertThat;

// 레슨: N+1 문제 — 주문 5건을 가져와 항목과 상품 이름을 볼 때 쿼리가 몇 번 나가는지 세어 봐요.
@SpringBootTest(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class NPlusOneTest {
    @Autowired MemberRepository members;
    @Autowired ProductRepository products;
    @Autowired OrderRepository orders;
    @Autowired EntityManagerFactory emf;
    @Autowired TransactionTemplate tx;

    @Test
    void fetch_join은_쿼리_한_번_그냥_조회는_N_더하기_1번() {
        Member m = members.save(new Member("nplus1@example.com", "h", Role.USER));
        for (int i = 0; i < 5; i++) {
            Product p = products.save(new Product("상품" + i, 1000, 100));
            Order o = Order.place(m);
            o.addItem(p, 1);
            orders.save(o);
        }
        Statistics stats = emf.unwrap(SessionFactory.class).getStatistics();

        long naive = count(stats, () -> orders.findByMemberIdOrderByIdDesc(m.getId())
                .forEach(o -> o.getItems().forEach(i -> i.getProduct().getName())));
        long fetchJoin = count(stats, () -> orders.findMineWithItems(m.getId())
                .forEach(o -> o.getItems().forEach(i -> i.getProduct().getName())));

        System.out.printf("그냥 조회: 쿼리 %d번, fetch join: 쿼리 %d번%n", naive, fetchJoin);
        assertThat(naive).isEqualTo(1 + 5 + 5);  // 주문 1 + 주문마다 항목 5 + 항목마다 상품 5
        assertThat(fetchJoin).isEqualTo(1);
    }

    private long count(Statistics stats, Runnable work) {
        stats.clear();
        tx.executeWithoutResult(s -> work.run());  // 지연 로딩이 되도록 트랜잭션 안에서
        return stats.getPrepareStatementCount();
    }
}
