package shop.web;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import shop.service.AuthService;
import shop.web.Dtos.LoginRequest;
import shop.web.Dtos.TokenResponse;

@RestController
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/api/login")
    public TokenResponse login(@Valid @RequestBody LoginRequest req) {
        return new TokenResponse(auth.login(req.email(), req.password()));
    }
}
