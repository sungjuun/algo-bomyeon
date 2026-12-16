package shop.config;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import shop.security.JwtFilter;
import shop.security.TokenService;
import shop.service.ErrorCode;

import java.io.IOException;
import java.time.Clock;

@Configuration
public class SecurityConfig {

    // 규칙은 위에서부터 맞는 첫 줄이 적용돼요. 구체적인 경로를 먼저, anyRequest()는 마지막에.
    @Bean
    SecurityFilterChain api(HttpSecurity http, TokenService tokens) throws Exception {
        return http
                .csrf(c -> c.disable())  // 쿠키가 아니라 Authorization 헤더로 인증하니 CSRF 대상이 아니에요
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers(HttpMethod.POST, "/api/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
                        .requestMatchers("/actuator/health/**", "/error").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) -> write(res, ErrorCode.UNAUTHORIZED))
                        .accessDeniedHandler((req, res, ex) -> write(res, ErrorCode.FORBIDDEN)))
                .addFilterBefore(new JwtFilter(tokens), UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    // 레슨: 비밀번호 저장 — bcrypt는 솔트를 자동으로 붙이고 일부러 느리게 계산해요.
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 레슨: 단위 테스트 — 시간을 주입받으면 테스트에서 "30분 뒤"를 흉내 낼 수 있어요.
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }

    // 필터 단계의 401·403도 GlobalExceptionHandler와 같은 JSON 모양으로 응답해요.
    private static void write(HttpServletResponse res, ErrorCode code) throws IOException {
        res.setStatus(code.status().value());
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"code\":\"" + code.name() + "\",\"message\":\"" + code.message() + "\",\"errors\":[]}");
    }
}
