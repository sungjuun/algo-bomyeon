package shop.security;

import shop.domain.Role;

// SecurityContext에 들어가는 "지금 로그인한 사람". 컨트롤러는 @AuthenticationPrincipal로 받아요.
public record AuthUser(Long id, String email, Role role) {}
