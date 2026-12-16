package shop.domain;

import jakarta.persistence.*;
import shop.service.BusinessException;
import shop.service.ErrorCode;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

// 레슨: 객체지향 — 상태를 바꾸는 규칙(pay, cancel)은 객체 안에 둬요.
@Entity
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Member member;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    private Instant createdAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    protected Order() {}

    public static Order place(Member member) {
        Order o = new Order();
        o.member = member;
        o.status = OrderStatus.CREATED;
        o.createdAt = Instant.now();
        return o;
    }

    public void addItem(Product product, int quantity) {
        items.add(new OrderItem(this, product, quantity, product.getPrice()));
    }

    public void pay() {
        if (status != OrderStatus.CREATED)
            throw new BusinessException(ErrorCode.INVALID_ORDER_STATE, "결제할 수 없는 상태: " + status);
        status = OrderStatus.PAID;
    }

    public void cancel() {
        if (status == OrderStatus.CANCELED)
            throw new BusinessException(ErrorCode.INVALID_ORDER_STATE, "이미 취소된 주문");
        status = OrderStatus.CANCELED;
    }

    public long totalPrice() {
        return items.stream().mapToLong(i -> i.getPrice() * i.getQuantity()).sum();
    }

    public boolean isOwnedBy(Long memberId) {
        return member.getId().equals(memberId);
    }

    public Long getId() { return id; }
    public Member getMember() { return member; }
    public OrderStatus getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public List<OrderItem> getItems() { return items; }
}
