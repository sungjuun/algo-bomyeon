// 레슨: 제네릭 (java-generics)
// 실행: java -Dfile.encoding=UTF-8 JavaGenerics.java   (Java 17 이상)
import java.util.*;

public class JavaGenerics {
    record Order(long id, int price) implements Comparable<Order> {
        public int compareTo(Order o) { return Integer.compare(price, o.price); }
    }

    // 제네릭 클래스: 타입 자리 T를 비워 두고 쓰는 쪽에서 정해요
    record Page<T>(List<T> items, int page, long total) {
        T first() { return items.isEmpty() ? null : items.get(0); }
    }

    // 제네릭 메서드 + 제한: 비교할 수 있는 타입만
    static <T extends Comparable<T>> T max(List<T> xs) {
        T best = xs.get(0);
        for (T x : xs) if (x.compareTo(best) > 0) best = x;
        return best;
    }

    // 와일드카드: 꺼내 쓰면 extends
    static double sum(List<? extends Number> xs) {
        double s = 0;
        for (Number n : xs) s += n.doubleValue();
        return s;
    }

    // 와일드카드: 넣으면 super
    static void addDefaults(List<? super Integer> out) {
        out.add(1);
        out.add(2);
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    public static void main(String[] args) {
        // raw 타입: 넣을 때는 막지 않고, 꺼낼 때 실행 중에 터져요
        List raw = new ArrayList();
        raw.add(new Order(7, 45000));
        raw.add("8번 주문");
        boolean crashed = false;
        try {
            Order o = (Order) raw.get(1);
        } catch (ClassCastException e) {
            crashed = true;
        }
        System.out.println("raw List에서 꺼내기: " + (crashed ? "ClassCastException (실행 중)" : "정상"));
        check(crashed, "raw 타입은 실행 중에야 오류");

        // 타입을 정하면 캐스팅 없이 꺼내요. orders.add("문자열")은 컴파일이 안 돼요.
        List<Order> orders = List.of(new Order(7, 45000), new Order(8, 230000), new Order(9, 12000));
        Order top = max(orders);
        System.out.println("가장 비싼 주문: " + top);
        check(top.id() == 8, "T extends Comparable<T>");

        Page<Order> p1 = new Page<>(orders, 0, 3);
        Page<String> p2 = new Page<>(List.of("성준", "지우"), 0, 2);
        System.out.println("Page<Order>.first = " + p1.first().id() + ", Page<String>.first = " + p2.first());
        check(p1.first().id() == 7 && p2.first().equals("성준"), "한 클래스로 여러 타입");

        System.out.println("합계: " + sum(List.of(1, 2, 3)) + ", " + sum(List.of(1.5, 2.5)));
        check(sum(List.of(1, 2, 3)) == 6 && sum(List.of(1.5, 2.5)) == 4, "? extends Number");

        List<Number> nums = new ArrayList<>();
        addDefaults(nums);
        check(nums.size() == 2, "? super Integer");

        // 타입 소거: 실행 중에는 List<String>과 List<Integer>가 같은 클래스
        boolean same = new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass();
        System.out.println("ArrayList<String>과 ArrayList<Integer>의 클래스가 같나요? " + same);
        check(same, "타입 소거");

        System.out.println("통과");
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
