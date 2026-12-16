package shop.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import shop.domain.Member;
import shop.domain.Order;
import shop.domain.OrderItem;
import shop.domain.Product;
import shop.repository.MemberRepository;
import shop.repository.OrderRepository;
import shop.repository.ProductRepository;

import java.util.List;

// 레슨: Spring DI — 필요한 것을 생성자로 받아요. 테스트에서는 가짜(Mock)를 넣을 수 있어요.
@Service
public class OrderService {
    private final MemberRepository members;
    private final ProductRepository products;
    private final OrderRepository orders;

    public OrderService(MemberRepository members, ProductRepository products, OrderRepository orders) {
        this.members = members;
        this.products = products;
        this.orders = orders;
    }

    // 레슨: @Transactional — 상품 두 개 중 하나라도 재고가 없으면 앞에서 줄인 재고도 함께 되돌려요.
    @Transactional
    public Long place(Long memberId, List<OrderLine> lines) {
        Member member = members.findById(memberId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        Order order = Order.place(member);
        for (OrderLine line : lines) {
            Product product = products.findById(line.productId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.PRODUCT_NOT_FOUND));
            if (products.decreaseStock(product.getId(), line.quantity()) == 0)
                throw new BusinessException(ErrorCode.OUT_OF_STOCK, product.getName() + " 재고가 부족해요");
            order.addItem(product, line.quantity());
        }
        return orders.save(order).getId();
    }

    @Transactional
    public void cancel(Long memberId, Long orderId) {
        Order order = orders.findById(orderId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));
        // 다른 사람 주문이면 "없다"고 답해요. 있다는 사실도 알려 주지 않으려고요.
        if (!order.isOwnedBy(memberId))
            throw new BusinessException(ErrorCode.ORDER_NOT_FOUND);
        order.cancel();  // 상태만 바꾸면 변경 감지가 UPDATE를 보내요
        for (OrderItem item : order.getItems())
            products.increaseStock(item.getProduct().getId(), item.getQuantity());
    }

    @Transactional(readOnly = true)
    public List<Order> findMine(Long memberId) {
        return orders.findMineWithItems(memberId);
    }
}
