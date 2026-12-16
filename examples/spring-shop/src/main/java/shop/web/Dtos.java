package shop.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import shop.domain.Order;
import shop.domain.OrderItem;
import shop.domain.Product;

import java.util.List;

// 레슨: 입력값 검증 — 형식은 입구(DTO)에서, 업무 규칙은 서비스에서, 마지막은 DB 제약으로.
// 엔티티를 그대로 내보내지 않고 응답 전용 모양(DTO)으로 바꿔요.
public final class Dtos {
    private Dtos() {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record TokenResponse(String token) {}

    public record OrderLineRequest(@NotNull @Positive Long productId,
                                   @Min(1) @Max(10) int quantity) {}

    public record OrderRequest(@NotEmpty @Size(max = 20) List<@Valid OrderLineRequest> items) {}

    public record CreatedResponse(Long id) {}

    public record ProductCreateRequest(@NotBlank @Size(max = 50) String name,
                                       @PositiveOrZero long price,
                                       @PositiveOrZero int stock) {}

    public record ProductResponse(Long id, String name, long price, int stock) {
        public static ProductResponse of(Product p) {
            return new ProductResponse(p.getId(), p.getName(), p.getPrice(), p.getStock());
        }
    }

    public record OrderItemResponse(String product, int quantity, long price) {
        static OrderItemResponse of(OrderItem i) {
            return new OrderItemResponse(i.getProduct().getName(), i.getQuantity(), i.getPrice());
        }
    }

    public record OrderResponse(Long id, String status, long totalPrice, List<OrderItemResponse> items) {
        public static OrderResponse of(Order o) {
            return new OrderResponse(o.getId(), o.getStatus().name(), o.totalPrice(),
                    o.getItems().stream().map(OrderItemResponse::of).toList());
        }
    }
}
