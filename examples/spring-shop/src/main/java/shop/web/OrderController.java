package shop.web;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import shop.security.AuthUser;
import shop.service.OrderLine;
import shop.service.OrderService;
import shop.web.Dtos.CreatedResponse;
import shop.web.Dtos.OrderRequest;
import shop.web.Dtos.OrderResponse;

import java.net.URI;
import java.util.List;

@RestController
public class OrderController {
    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    // 누가 주문하는지는 요청 본문이 아니라 토큰(로그인한 사용자)에서 가져와요.
    @PostMapping("/api/orders")
    public ResponseEntity<CreatedResponse> place(@AuthenticationPrincipal AuthUser me,
                                                 @Valid @RequestBody OrderRequest req) {
        List<OrderLine> lines = req.items().stream()
                .map(i -> new OrderLine(i.productId(), i.quantity())).toList();
        Long id = orders.place(me.id(), lines);
        return ResponseEntity.created(URI.create("/api/orders/" + id)).body(new CreatedResponse(id));
    }

    @GetMapping("/api/orders/mine")
    public List<OrderResponse> mine(@AuthenticationPrincipal AuthUser me) {
        return orders.findMine(me.id()).stream().map(OrderResponse::of).toList();
    }

    @PostMapping("/api/orders/{id}/cancel")
    public ResponseEntity<Void> cancel(@AuthenticationPrincipal AuthUser me, @PathVariable Long id) {
        orders.cancel(me.id(), id);
        return ResponseEntity.noContent().build();
    }
}
