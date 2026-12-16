package shop.web;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import shop.domain.Product;
import shop.service.ProductService;
import shop.web.Dtos.ProductCreateRequest;
import shop.web.Dtos.ProductResponse;

import java.net.URI;
import java.util.List;

// 레슨: 컨트롤러와 REST — 자원은 명사(/products), 동작은 메서드(GET, POST)로.
@RestController
public class ProductController {
    private final ProductService products;

    public ProductController(ProductService products) {
        this.products = products;
    }

    @GetMapping("/api/products")
    public List<ProductResponse> list() {
        return products.list().stream().map(ProductResponse::of).toList();
    }

    @GetMapping("/api/products/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return ProductResponse.of(products.get(id));
    }

    // 관리자만. 새로 만들었으면 201 Created + Location 헤더.
    @PostMapping("/api/admin/products")
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductCreateRequest req) {
        Product p = products.create(req.name(), req.price(), req.stock());
        return ResponseEntity.created(URI.create("/api/products/" + p.getId())).body(ProductResponse.of(p));
    }
}
