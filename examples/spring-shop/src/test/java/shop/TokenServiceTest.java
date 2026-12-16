package shop;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import shop.domain.Member;
import shop.domain.Role;
import shop.security.TokenService;

import java.time.*;

import static org.assertj.core.api.Assertions.assertThat;

// 레슨: JWT — 서명이 맞고 만료 전이어야 통과. 시계(Clock)를 바꿔 "31분 뒤"를 흉내 내요.
class TokenServiceTest {
    static final String SECRET = "test-secret-test-secret-test-secret-123";
    final Instant now = Instant.parse("2026-01-01T00:00:00Z");
    final Member sungjun = new Member("sungjun@example.com", "h", Role.USER);

    TokenServiceTest() {
        ReflectionTestUtils.setField(sungjun, "id", 7L);
    }

    TokenService at(Instant t) {
        return new TokenService(SECRET, Duration.ofMinutes(30), Clock.fixed(t, ZoneOffset.UTC));
    }

    @Test
    void 발급한_토큰은_검증을_통과한다() {
        String token = at(now).issue(sungjun);

        assertThat(token.split("\\.")).hasSize(3);
        assertThat(at(now).verify(token)).hasValueSatisfying(u -> {
            assertThat(u.id()).isEqualTo(7L);
            assertThat(u.role()).isEqualTo(Role.USER);
        });
    }

    @Test
    void 페이로드를_바꾸면_서명이_맞지_않는다() {
        String[] p = at(now).issue(sungjun).split("\\.");
        String admin = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(
                new String(java.util.Base64.getUrlDecoder().decode(p[1])).replace("USER", "ADMIN").getBytes());

        assertThat(at(now).verify(p[0] + "." + admin + "." + p[2])).isEmpty();
    }

    @Test
    void 만료된_토큰은_통과하지_못한다() {
        String token = at(now).issue(sungjun);

        assertThat(at(now.plus(Duration.ofMinutes(31))).verify(token)).isEmpty();
    }
}
