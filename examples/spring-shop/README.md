# spring-shop: 백엔드 레슨을 직접 돌려 보는 작은 쇼핑몰

"알고 보면" 2·3단계 레슨에서 본 코드를 한 프로젝트에 모았어요.
로그인하고, 주문하고, 재고가 부족하면 되돌리고, 동시에 100명이 와도 재고가 맞는지 테스트로 확인해요.

- Java 17, Spring Boot 4.1, Spring Data JPA, Spring Security
- DB는 설치 없이 바로 도는 메모리 DB(H2). MySQL로도 실행할 수 있어요.

## 실행

```bash
# 테스트 21개 (Windows는 gradlew.bat)
./gradlew test

# 서버 실행 → http://localhost:8080/api/products
./gradlew bootRun
```

`requests.http`에 로그인부터 주문·취소까지 요청을 순서대로 적어 두었어요. IntelliJ나 VS Code(REST Client)에서 바로 보낼 수 있어요.

연습용 계정(예제 전용 비밀번호):

| 이메일 | 비밀번호 | 역할 |
|---|---|---|
| sungjun@example.com | password1 | USER |
| jiwoo@example.com | password2 | USER |
| admin@example.com | admin1234 | ADMIN |

MySQL로 실행하려면 `examples/sql`의 MySQL을 띄운 뒤:

```bash
cd ../sql && docker compose up -d && cd ../spring-shop
./gradlew bootRun --args='--spring.profiles.active=mysql'
```

## 레슨과 코드

| 레슨 | 볼 곳 |
|---|---|
| 객체지향 | `domain/Order.java`: 상태를 바꾸는 규칙(`pay`, `cancel`)을 객체 안에 |
| 예외 처리 | `service/BusinessException.java`, `ErrorCode.java` |
| Spring DI | `service/OrderService.java`: 생성자 주입 |
| 컨트롤러와 REST, 상태 코드 | `web/*Controller.java`: 201 + Location, 204 |
| 입력값 검증 | `web/Dtos.java`: `@NotEmpty`, `@Min`, `@Valid` |
| 예외 처리와 에러 응답 | `web/GlobalExceptionHandler.java`: `{code, message, errors}` |
| JPA 기초, @Transactional | `OrderService.place`: 하나라도 실패하면 전부 롤백 |
| N+1 문제 | `repository/OrderRepository.java`: fetch join, `NPlusOneTest`가 쿼리 수를 세요 |
| 선착순, 락 | `ProductRepository.decreaseStock`: 조건부 UPDATE, `ConcurrencyTest` |
| 비밀번호 저장 | `config/SecurityConfig.java`: `BCryptPasswordEncoder` |
| JWT | `security/TokenService.java`: 서명·만료 검증 (원리 학습용 직접 구현) |
| Spring Security 필터 흐름 | `security/JwtFilter.java`, `SecurityConfig.api`: 401·403 |
| IDOR | `OrderService.cancel`: 다른 사람 주문은 404 |
| 단위 테스트 | `OrderTest`, `OrderServiceTest`(Mock), `TokenServiceTest`(Clock) |
| 통합 테스트 | `ApiTest`: MockMvc로 HTTP부터 DB까지 |
| Docker | `Dockerfile`: 빌드 단계와 실행 단계 나누기 |
| Kubernetes 기초 | `/actuator/health/readiness`, `/liveness` |

## 직접 바꿔 보기

1. `ProductRepository.decreaseStock` 대신 "조회 → 재고 확인 → 저장"으로 바꾸고 `ConcurrencyTest`를 돌려 보세요. 10명보다 많이 성공해요(Lost Update).
2. `OrderService.place`의 `@Transactional`을 지우고 `ApiTest`를 돌려 보세요. 재고가 부족한 주문에서 앞 상품의 재고만 줄어든 채로 남아요.
3. `OrderService.findMine`이 `findByMemberIdOrderByIdDesc`를 쓰게 바꾸고 `application.yml`의 SQL 로그를 보세요. 주문 수만큼 쿼리가 늘어요.
4. `SecurityConfig`의 규칙 맨 위에 `.requestMatchers("/api/**").authenticated()`를 넣고 `ApiTest`를 돌려 보세요. 관리자 규칙에 닿지 못해서, 일반 회원이 관리자 API를 부르는 테스트가 403 대신 201을 받아 깨져요(로그인 없이 상품 목록 보기도 401로 바뀌어요).

`TokenService`는 JWT의 원리를 보이려고 직접 만들었어요. 실제 서비스에서는 `spring-boot-starter-oauth2-resource-server`나 jjwt 같은 검증된 라이브러리를 쓰세요.
