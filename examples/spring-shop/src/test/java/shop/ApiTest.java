package shop;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import shop.domain.Product;
import shop.repository.ProductRepository;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// 레슨: 통합 테스트 — 진짜 스프링을 띄우고 HTTP 요청부터 DB까지 한 번에 확인해요.
@SpringBootTest
@AutoConfigureMockMvc
class ApiTest {
    @Autowired MockMvc mvc;
    @Autowired ProductRepository products;

    String login(String email, String password) throws Exception {
        String body = mvc.perform(post("/api/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        Matcher m = Pattern.compile("\"token\":\"([^\"]+)\"").matcher(body);
        assertThat(m.find()).isTrue();
        return "Bearer " + m.group(1);
    }

    ResultActions order(String auth, String json) throws Exception {
        return mvc.perform(post("/api/orders").header("Authorization", auth)
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void 상품_목록은_로그인_없이_볼_수_있다() throws Exception {
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").exists());
    }

    @Test
    void 토큰_없이_주문하면_401과_오류_코드() throws Exception {
        order("", "{\"items\":[{\"productId\":1,\"quantity\":1}]}")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void 비밀번호가_틀리면_401_LOGIN_FAILED() throws Exception {
        mvc.perform(post("/api/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"sungjun@example.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("LOGIN_FAILED"));
    }

    @Test
    void 주문하면_201과_Location_그리고_재고가_줄어든다() throws Exception {
        Product p = products.save(new Product("테스트 키보드", 45000, 5));

        order(login("sungjun@example.com", "password1"),
                "{\"items\":[{\"productId\":" + p.getId() + ",\"quantity\":2}]}")
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", org.hamcrest.Matchers.startsWith("/api/orders/")));

        assertThat(products.findById(p.getId()).orElseThrow().getStock()).isEqualTo(3);
    }

    @Test
    void 잘못된_입력은_400과_틀린_필드() throws Exception {
        order(login("sungjun@example.com", "password1"),
                "{\"items\":[{\"productId\":1,\"quantity\":0}]}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_INPUT"))
                .andExpect(jsonPath("$.errors[0].field").value("items[0].quantity"));
    }

    @Test
    void 두_상품_중_하나라도_재고가_없으면_409이고_둘_다_그대로() throws Exception {
        Product a = products.save(new Product("테스트 마우스", 12000, 5));
        Product b = products.save(new Product("테스트 모니터", 230000, 1));

        order(login("sungjun@example.com", "password1"),
                "{\"items\":[{\"productId\":" + a.getId() + ",\"quantity\":1},"
                        + "{\"productId\":" + b.getId() + ",\"quantity\":2}]}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OUT_OF_STOCK"));

        // @Transactional 롤백: 먼저 줄였던 마우스 재고도 되돌아왔어요.
        assertThat(products.findById(a.getId()).orElseThrow().getStock()).isEqualTo(5);
        assertThat(products.findById(b.getId()).orElseThrow().getStock()).isEqualTo(1);
    }

    @Test
    void 일반_회원이_관리자_API를_부르면_403() throws Exception {
        mvc.perform(post("/api/admin/products").header("Authorization", login("sungjun@example.com", "password1"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"새 상품\",\"price\":1000,\"stock\":1}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void 관리자는_상품을_만들_수_있다() throws Exception {
        mvc.perform(post("/api/admin/products").header("Authorization", login("admin@example.com", "admin1234"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"새 상품\",\"price\":1000,\"stock\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("새 상품"));
    }

    @Test
    void 다른_사람의_주문은_취소할_수_없다() throws Exception {
        Product p = products.save(new Product("테스트 키캡", 30000, 5));
        String location = order(login("sungjun@example.com", "password1"),
                "{\"items\":[{\"productId\":" + p.getId() + ",\"quantity\":1}]}")
                .andReturn().getResponse().getHeader("Location");

        // 지우가 성준의 주문 번호를 넣어 봐요(IDOR). 있는지조차 알려 주지 않아요.
        mvc.perform(post(location + "/cancel").header("Authorization", login("jiwoo@example.com", "password2")))
                .andExpect(status().isNotFound());

        // 본인은 취소할 수 있고, 재고가 돌아와요.
        mvc.perform(post(location + "/cancel").header("Authorization", login("sungjun@example.com", "password1")))
                .andExpect(status().isNoContent());
        assertThat(products.findById(p.getId()).orElseThrow().getStock()).isEqualTo(5);
    }

    @Test
    void 내_주문_목록에는_항목과_금액이_있다() throws Exception {
        Product p = products.save(new Product("테스트 헤드셋", 50000, 5));
        String auth = login("jiwoo@example.com", "password2");
        order(auth, "{\"items\":[{\"productId\":" + p.getId() + ",\"quantity\":2}]}").andExpect(status().isCreated());

        mvc.perform(get("/api/orders/mine").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].totalPrice").value(100000))
                .andExpect(jsonPath("$[0].items[0].product").value("테스트 헤드셋"));
    }

    @Test
    void 헬스_체크는_열려_있다() throws Exception {
        mvc.perform(get("/actuator/health/readiness")).andExpect(status().isOk());
    }
}
