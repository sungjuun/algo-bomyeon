package shop.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import shop.domain.Member;
import shop.repository.MemberRepository;
import shop.security.TokenService;

@Service
public class AuthService {
    private final MemberRepository members;
    private final PasswordEncoder encoder;
    private final TokenService tokens;

    public AuthService(MemberRepository members, PasswordEncoder encoder, TokenService tokens) {
        this.members = members;
        this.encoder = encoder;
        this.tokens = tokens;
    }

    // 이메일이 없을 때와 비밀번호가 틀릴 때 같은 오류를 줘요. 어느 쪽이 틀렸는지 알려 주지 않으려고요.
    @Transactional(readOnly = true)
    public String login(String email, String password) {
        Member m = members.findByEmail(email)
                .filter(x -> encoder.matches(password, x.getPasswordHash()))
                .orElseThrow(() -> new BusinessException(ErrorCode.LOGIN_FAILED));
        return tokens.issue(m);
    }
}
