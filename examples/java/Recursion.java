// 레슨: 재귀와 분할 정복 (recursion)
// 실행: java Recursion.java   (Java 17 이상)
import java.util.*;

public class Recursion {
    record Category(String name, int items, List<Category> children) {
        Category(String name, int items, Category... kids) { this(name, items, List.of(kids)); }
    }

    public static void main(String[] args) {
        // 카테고리 안의 상품 수 모두 세기 (레슨의 예)
        Category all = new Category("전체", 3,
                new Category("의류", 5, new Category("상의", 12), new Category("하의", 8)),
                new Category("전자", 4, new Category("노트북", 9), new Category("휴대폰", 20)));
        System.out.println("전체 상품 수: " + count(all));
        check(count(all) == 61, "3 + 25 + 33 = 61");

        // 분할 정복: 거듭제곱 O(log n)
        check(pow(2, 10) == 1024 && pow(3, 13) == 1_594_323, "pow");

        // 같은 계산 반복: 단순 피보나치 vs 메모이제이션
        long t1 = System.nanoTime(); long slow = fib(35); long t2 = System.nanoTime();
        long fast = fibMemo(35, new HashMap<>()); long t3 = System.nanoTime();
        System.out.printf("fib(35)=%d  단순 재귀 %dms, 메모 %dms%n", slow, (t2 - t1) / 1_000_000, (t3 - t2) / 1_000_000);
        check(slow == fast && fast == 9_227_465, "fib(35)");
        check(fibMemo(90, new HashMap<>()) == 2_880_067_194_370_816_120L, "메모는 fib(90)도 즉시");
        System.out.println("통과");
    }

    static int count(Category c) {
        int sum = c.items();                    // 기저: 자식이 없으면 이 값만
        for (Category k : c.children()) sum += count(k);
        return sum;
    }

    static long pow(long a, int n) {
        if (n == 0) return 1;
        long half = pow(a, n / 2);
        return n % 2 == 0 ? half * half : half * half * a;
    }

    static long fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }

    static long fibMemo(int n, Map<Integer, Long> memo) {
        if (n < 2) return n;
        Long v = memo.get(n);
        if (v != null) return v;
        long r = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
        memo.put(n, r);
        return r;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
