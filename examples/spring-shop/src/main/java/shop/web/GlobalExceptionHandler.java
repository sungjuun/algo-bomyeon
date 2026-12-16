package shop.web;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import shop.service.BusinessException;
import shop.service.ErrorCode;

import java.util.List;

// 레슨: 예외 처리와 에러 응답 — 서비스는 예외만 던지고, 응답으로 바꾸는 일은 여기 한 곳에서.
@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    public record FieldError(String field, String reason) {}

    public record ErrorBody(String code, String message, List<FieldError> errors) {
        static ErrorBody of(ErrorCode c, String message, List<FieldError> errors) {
            return new ErrorBody(c.name(), message, errors);
        }
    }

    @ExceptionHandler(BusinessException.class)
    ResponseEntity<ErrorBody> business(BusinessException e) {
        return ResponseEntity.status(e.code().status()).body(ErrorBody.of(e.code(), e.getMessage(), List.of()));
    }

    // 어느 필드가 왜 틀렸는지 알려 주면 클라이언트가 입력칸 옆에 보여 줄 수 있어요.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErrorBody> invalid(MethodArgumentNotValidException e) {
        List<FieldError> errors = e.getBindingResult().getFieldErrors().stream()
                .map(f -> new FieldError(f.getField(), f.getDefaultMessage())).toList();
        return bad(errors);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<ErrorBody> unreadable(Exception e) {
        return bad(List.of());
    }

    // 예상하지 못한 오류: 사용자에게는 짧게, 로그에는 자세히(스택 트레이스).
    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorBody> unknown(Exception e) {
        log.error("처리하지 못한 예외", e);
        ErrorCode c = ErrorCode.INTERNAL;
        return ResponseEntity.status(c.status()).body(ErrorBody.of(c, c.message(), List.of()));
    }

    private static ResponseEntity<ErrorBody> bad(List<FieldError> errors) {
        ErrorCode c = ErrorCode.INVALID_INPUT;
        return ResponseEntity.status(c.status()).body(ErrorBody.of(c, c.message(), errors));
    }
}
