package shop;

import org.junit.jupiter.api.Test;
import shop.domain.Member;
import shop.domain.Product;
import shop.domain.Role;
import shop.repository.MemberRepository;
import shop.repository.OrderRepository;
import shop.repository.ProductRepository;
import shop.service.BusinessException;
import shop.service.ErrorCode;
import shop.service.OrderLine;
import shop.service.OrderService;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// 레슨: 단위 테스트 — 저장소를 가짜(Mock)로 바꿔 DB 없이 서비스 규칙만 확인해요.
class OrderServiceTest {
    MemberRepository members = mock(MemberRepository.class);
    ProductRepository products = mock(ProductRepository.class);
    OrderRepository orders = mock(OrderRepository.class);
    OrderService service = new OrderService(members, products, orders);  // 생성자 주입이라 쉽게 조립

    @Test
    void 재고가_없으면_OUT_OF_STOCK이고_주문을_저장하지_않는다() {
        when(members.findById(7L)).thenReturn(Optional.of(new Member("a@b.c", "h", Role.USER)));
        when(products.findById(1L)).thenReturn(Optional.of(new Product("모니터", 230000, 0)));
        when(products.decreaseStock(any(), anyInt())).thenReturn(0);  // 조건부 UPDATE가 0행

        assertThatThrownBy(() -> service.place(7L, List.of(new OrderLine(1L, 1))))
                .isInstanceOf(BusinessException.class)
                .extracting(e -> ((BusinessException) e).code())
                .isEqualTo(ErrorCode.OUT_OF_STOCK);
        verify(orders, never()).save(any());
    }

    @Test
    void 없는_상품이면_PRODUCT_NOT_FOUND() {
        when(members.findById(7L)).thenReturn(Optional.of(new Member("a@b.c", "h", Role.USER)));
        when(products.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.place(7L, List.of(new OrderLine(99L, 1))))
                .extracting(e -> ((BusinessException) e).code())
                .isEqualTo(ErrorCode.PRODUCT_NOT_FOUND);
    }
}
