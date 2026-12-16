package shop.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import shop.domain.Member;
import shop.domain.Role;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// 레슨: JWT — 헤더.페이로드.서명. 서명은 서버만 아는 비밀 키로 만든 HMAC-SHA256이에요.
// 원리를 보이려고 직접 만들었어요. 실제 서비스에서는 검증된 라이브러리
// (spring-boot-starter-oauth2-resource-server, jjwt 등)를 쓰세요.
@Component
public class TokenService {
    private static final Base64.Encoder ENC = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder DEC = Base64.getUrlDecoder();
    private static final String HEADER = ENC.encodeToString(
            "{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
    private static final Pattern CLAIMS = Pattern.compile(
            "\\{\"sub\":\"(\\d+)\",\"email\":\"([^\"]+)\",\"role\":\"(\\w+)\",\"exp\":(\\d+)}");

    private final byte[] secret;
    private final Duration ttl;
    private final Clock clock;

    public TokenService(@Value("${shop.jwt.secret}") String secret,
                        @Value("${shop.jwt.ttl:30m}") Duration ttl,
                        Clock clock) {
        if (secret.length() < 32)
            throw new IllegalArgumentException("shop.jwt.secret은 32자 이상이어야 해요");
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.ttl = ttl;
        this.clock = clock;
    }

    public String issue(Member m) {
        long exp = clock.instant().plus(ttl).getEpochSecond();
        String claims = "{\"sub\":\"" + m.getId() + "\",\"email\":\"" + m.getEmail()
                + "\",\"role\":\"" + m.getRole() + "\",\"exp\":" + exp + "}";
        String body = HEADER + "." + ENC.encodeToString(claims.getBytes(StandardCharsets.UTF_8));
        return body + "." + ENC.encodeToString(sign(body));
    }

    // 서명이 맞고, 만료 전일 때만 사용자를 돌려줘요.
    public Optional<AuthUser> verify(String token) {
        String[] p = token.split("\\.");
        if (p.length != 3) return Optional.empty();
        byte[] given;
        try {
            given = DEC.decode(p[2]);
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
        // 시간 차로 정답을 알아내지 못하게 비교 시간이 일정한 함수로 비교해요.
        if (!MessageDigest.isEqual(sign(p[0] + "." + p[1]), given)) return Optional.empty();

        Matcher m = CLAIMS.matcher(new String(DEC.decode(p[1]), StandardCharsets.UTF_8));
        if (!m.matches()) return Optional.empty();
        if (Long.parseLong(m.group(4)) <= clock.instant().getEpochSecond()) return Optional.empty();
        return Optional.of(new AuthUser(Long.parseLong(m.group(1)), m.group(2), Role.valueOf(m.group(3))));
    }

    private byte[] sign(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
