// 레슨: 예외 처리 (java-exception)
// 실행: java -Dfile.encoding=UTF-8 JavaException.java   (Java 17 이상)
import java.io.*;
import java.util.*;

public class JavaException {
    // 업무 규칙 위반: 언체크 예외 + 오류 코드
    enum ErrorCode { OUT_OF_STOCK, PAYMENT_FAILED }

    static class BusinessException extends RuntimeException {
        final ErrorCode code;
        BusinessException(ErrorCode code, String message, Throwable cause) {
            super(message, cause);
            this.code = code;
        }
    }

    // 외부 결제 API 흉내: 가끔 타임아웃(체크 예외)
    static String payApi(long orderId) throws IOException {
        if (orderId == 13) throw new IOException("결제 API 응답 없음 (3초 타임아웃)");
        return "승인-" + orderId;
    }

    // 감싸서 다시 던지기: 업무 예외로 바꾸되 원인(cause)은 지켜요
    static String pay(long orderId) {
        try {
            return payApi(orderId);
        } catch (IOException e) {
            throw new BusinessException(ErrorCode.PAYMENT_FAILED, "결제 실패 orderId=" + orderId, e);
        }
    }

    // 자원: close()가 불렸는지 기록
    static final List<String> log = new ArrayList<>();
    static class Conn implements AutoCloseable {
        final String name;
        Conn(String name) { this.name = name; log.add(name + " 열기"); }
        void query(boolean fail) { if (fail) throw new IllegalStateException(name + " 쿼리 실패"); }
        @Override public void close() { log.add(name + " 닫기"); }
    }

    public static void main(String[] args) {
        // 1) 감싸기: Caused by로 진짜 원인을 추적할 수 있어요
        check(pay(7).equals("승인-7"), "정상 결제");
        try {
            pay(13);
            check(false, "예외가 나야 해요");
        } catch (BusinessException e) {
            System.out.println(e.code + ": " + e.getMessage() + "\n  Caused by: " + e.getCause().getMessage());
            check(e.code == ErrorCode.PAYMENT_FAILED && e.getCause() instanceof IOException, "cause 유지");
        }

        // 2) 삼키기: 실패했는데 "완료"가 되어 버려요
        String status = "결제 대기";
        try {
            payApi(13);
        } catch (IOException e) {
            // 아무것도 안 함 (하면 안 되는 코드)
        }
        status = "주문 완료";
        System.out.println("예외를 삼키면: 결제는 실패했는데 상태는 '" + status + "'");
        check(status.equals("주문 완료"), "삼키면 실패가 성공처럼 보여요");

        // 3) try-with-resources: 예외가 나도 연 순서의 반대로 모두 닫혀요
        try (Conn a = new Conn("DB"); Conn b = new Conn("파일")) {
            b.query(true);
        } catch (IllegalStateException e) {
            log.add("처리: " + e.getMessage());
        }
        System.out.println("자원 기록: " + log);
        check(log.equals(List.of("DB 열기", "파일 열기", "파일 닫기", "DB 닫기", "처리: 파일 쿼리 실패")),
                "블록을 나갈 때 자동 close, catch보다 먼저");

        // 4) 체크 vs 언체크: RuntimeException 계열인지
        Exception io = new IOException(), biz = new BusinessException(ErrorCode.OUT_OF_STOCK, "", null);
        check(!(io instanceof RuntimeException), "IOException은 체크 예외");
        check(biz instanceof RuntimeException, "업무 예외는 언체크");

        System.out.println("통과");
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
