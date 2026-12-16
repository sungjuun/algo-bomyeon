package shop.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import shop.domain.Order;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    // N+1이 생기는 방법: 주문만 가져오고, 항목·상품은 쓸 때마다 따로 조회해요.
    List<Order> findByMemberIdOrderByIdDesc(Long memberId);

    // 레슨: N+1 문제 — fetch join으로 주문, 항목, 상품을 쿼리 한 번에 가져와요.
    @Query("""
            select distinct o from Order o
              join fetch o.items i
              join fetch i.product
             where o.member.id = :memberId
             order by o.id desc""")
    List<Order> findMineWithItems(@Param("memberId") Long memberId);
}
