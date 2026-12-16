package shop.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import shop.domain.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    // 레슨: 선착순·락 — "남아 있을 때만 줄이기"를 DB가 한 번에 판단해요.
    // 동시에 100명이 와도 재고가 음수가 되지 않아요. 바뀐 행 수(0 또는 1)로 성공을 알아요.
    @Modifying
    @Query("update Product p set p.stock = p.stock - :qty where p.id = :id and p.stock >= :qty")
    int decreaseStock(@Param("id") Long id, @Param("qty") int qty);

    @Modifying
    @Query("update Product p set p.stock = p.stock + :qty where p.id = :id")
    int increaseStock(@Param("id") Long id, @Param("qty") int qty);
}
