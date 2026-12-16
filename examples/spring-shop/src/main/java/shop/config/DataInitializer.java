package shop.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import shop.domain.Member;
import shop.domain.Product;
import shop.domain.Role;
import shop.repository.MemberRepository;
import shop.repository.ProductRepository;

// 처음 실행하면 연습용 회원과 상품을 넣어요. (비밀번호는 예제용이에요)
@Component
public class DataInitializer implements CommandLineRunner {
    private final MemberRepository members;
    private final ProductRepository products;
    private final PasswordEncoder encoder;

    public DataInitializer(MemberRepository members, ProductRepository products, PasswordEncoder encoder) {
        this.members = members;
        this.products = products;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (members.count() > 0) return;
        members.save(new Member("sungjun@example.com", encoder.encode("password1"), Role.USER));
        members.save(new Member("jiwoo@example.com", encoder.encode("password2"), Role.USER));
        members.save(new Member("admin@example.com", encoder.encode("admin1234"), Role.ADMIN));
        products.save(new Product("키보드", 45000, 10));
        products.save(new Product("마우스", 12000, 50));
        products.save(new Product("모니터", 230000, 3));
        products.save(new Product("한정판 키캡", 30000, 10));
    }
}
