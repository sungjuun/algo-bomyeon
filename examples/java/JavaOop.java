// 레슨: 객체지향 (java-oop)
// 실행: java JavaOop.java   (Java 17 이상)
import java.util.Map;

public class JavaOop {
    enum Status { CREATED, PAID }

    // 캡슐화: 상태는 private, 바꾸는 규칙은 객체 안에
    static class Order {
        private final long id;
        private final int amount;
        private Status status = Status.CREATED;

        Order(long id, int amount) { this.id = id; this.amount = amount; }

        void pay() {
            if (status != Status.CREATED) throw new IllegalStateException("이미 결제된 주문");
            status = Status.PAID;
        }
        int amount() { return amount; }
        Status status() { return status; }
    }

    record PayResult(boolean ok, String by) {}

    // 다형성: 부르는 쪽은 인터페이스만 알아요
    interface PaymentMethod { PayResult pay(Order order); }

    static class CardPay implements PaymentMethod {
        public PayResult pay(Order o) { return new PayResult(true, "카드 " + o.amount() + "원"); }
    }

    static class KakaoPay implements PaymentMethod {
        public PayResult pay(Order o) { return new PayResult(true, "카카오페이 " + o.amount() + "원"); }
    }

    public static void main(String[] args) {
        Map<String, PaymentMethod> methods = Map.of("CARD", new CardPay(), "KAKAO", new KakaoPay());

        Order a = new Order(7, 30000);
        PayResult r = methods.get("KAKAO").pay(a);   // 실제 객체(KakaoPay)의 pay()가 실행
        a.pay();
        System.out.println(r.by() + " → " + a.status());
        check(r.by().startsWith("카카오페이") && a.status() == Status.PAID, "카카오페이로 결제");

        try {
            a.pay();                                  // 규칙: 두 번 결제할 수 없음
            throw new AssertionError("예외가 나야 해요");
        } catch (IllegalStateException e) {
            System.out.println("두 번째 결제: " + e.getMessage());
        }

        // 새 결제 수단은 클래스 하나 추가로 끝 (if-else 수정 없음)
        PaymentMethod naver = o -> new PayResult(true, "네이버페이 " + o.amount() + "원");
        check(naver.pay(new Order(8, 12000)).by().equals("네이버페이 12000원"), "새 수단 추가");
        System.out.println("통과");
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
