// 레슨: 조건과 반복 (control-flow)
// 실행: java ControlFlow.java   (Java 17 이상)
import java.util.List;

public class ControlFlow {
    record Item(String name, int price, int stock) {}

    public static void main(String[] args) {
        // if / else if / else: 위에서부터 처음 참인 블록 하나만
        check(rate("VIP") == 10 && rate("GOLD") == 5 && rate("BASIC") == 0, "등급별 할인율");

        // for-each로 합계
        int[] prices = {3000, 4500, 2000};
        int sum = 0;
        for (int p : prices) sum += p;
        System.out.println("합계: " + sum);
        check(sum == 9500, "합계 9500");

        // while + 상한: 결제를 최대 3번까지 시도
        int tries = 0;
        boolean ok = false;
        while (!ok && tries < 3) {
            tries++;
            ok = pay(tries);
            System.out.println(tries + "번째 시도: " + (ok ? "성공" : "실패"));
        }
        check(ok && tries == 2, "두 번째에 성공");

        // 반복 + 조건: 재고 있는 상품만 더하기
        List<Item> cart = List.of(new Item("펜", 1500, 3), new Item("노트", 3000, 0), new Item("지우개", 500, 10));
        int total = 0;
        for (Item item : cart) {
            if (item.stock() > 0) total += item.price();
        }
        System.out.println("재고 있는 상품 합계: " + total);
        check(total == 2000, "품절 상품 제외");
        System.out.println("통과");
    }

    static int rate(String grade) {
        if (grade.equals("VIP")) return 10;
        else if (grade.equals("GOLD")) return 5;
        else return 0;
    }

    // 예제용: 첫 시도는 실패, 두 번째부터 성공
    static boolean pay(int attempt) { return attempt >= 2; }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
