package shop.service;

// 레슨: 예외 — 업무 규칙 위반은 언체크 예외로. @Transactional이 롤백해요.
public class BusinessException extends RuntimeException {
    private final ErrorCode code;

    public BusinessException(ErrorCode code) {
        this(code, code.message());
    }

    public BusinessException(ErrorCode code, String message) {
        super(message);
        this.code = code;
    }

    public ErrorCode code() { return code; }
}
