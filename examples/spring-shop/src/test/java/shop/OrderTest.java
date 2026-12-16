package shop;

import org.junit.jupiter.api.Test;
import shop.domain.*;
import shop.service.BusinessException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

// 레슨: 단위 테스트 — 스프링 없이 객체의 규칙만 빠르게 확인해요. (Given · When · Then)
class OrderTest {
    private final Member sungjun = new Member("sungjun@example.com", "hash", Role.USER);

    @Test
    void 주문_금액은_항목의_가격과_수량을_곱해_더한다() {
        Order order = Order.place(sungjun);
        order.addItem(new Product("키보드", 45000, 10), 2);
        order.addItem(new Product("마우스", 12000, 10), 1);

        assertThat(order.totalPrice()).isEqualTo(102000);
    }

    @Test
    void 결제한_주문은_다시_결제할_수_없다() {
        Order order = Order.place(sungjun);
        order.pay();

        assertThatThrownBy(order::pay).isInstanceOf(BusinessException.class);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
    }

    @Test
    void 취소한_주문은_다시_취소할_수_없다() {
        Order order = Order.place(sungjun);
        order.cancel();

        assertThatThrownBy(order::cancel)
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("이미 취소");
    }
}
