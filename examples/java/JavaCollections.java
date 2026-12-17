// 레슨: 컬렉션 (java-collections)
// 실행: java -Dfile.encoding=UTF-8 JavaCollections.java   (Java 17 이상)
import java.util.*;
import java.util.concurrent.*;

public class JavaCollections {
    record Item(String name, int price, boolean soldOut) {}

    public static void main(String[] args) throws Exception {
        // List: 순서대로, 같은 것도 여러 번
        List<String> cart = new ArrayList<>(List.of("펜", "노트", "펜"));
        System.out.println("장바구니: " + cart);
        check(cart.size() == 3 && cart.get(0).equals("펜"), "List는 순서와 중복을 지켜요");

        // Set: 같은 값은 한 번만
        Set<String> used = new HashSet<>();
        boolean first = used.add("WELCOME"), second = used.add("WELCOME");
        System.out.println("쿠폰 처음 사용: " + first + ", 두 번째: " + second);
        check(first && !second, "Set은 중복을 거절해요");
        check(new HashSet<>(cart).size() == 2, "List → Set으로 중복 제거");

        // Map: 키로 찾기, merge로 세기
        Map<String, Integer> sold = new TreeMap<>();
        for (String s : List.of("펜", "노트", "펜", "펜")) sold.merge(s, 1, Integer::sum);
        System.out.println("상품별 판매 수: " + sold);
        check(sold.get("펜") == 3 && sold.getOrDefault("지우개", 0) == 0, "merge와 getOrDefault");

        // 순회 중 삭제: for-each 안 remove는 예외, removeIf는 안전
        // (뒤에서 두 번째를 지우면 예외 없이 마지막 원소를 건너뛰기도 해요. 그래서 더 위험해요.)
        List<Item> items = new ArrayList<>(List.of(new Item("키보드", 45000, false), new Item("마우스", 12000, true),
                new Item("모니터", 230000, true), new Item("헤드셋", 50000, false)));
        boolean thrown = false;
        try {
            for (Item it : items) if (it.soldOut()) items.remove(it);
        } catch (ConcurrentModificationException e) {
            thrown = true;
        }
        System.out.println("for-each 안에서 remove: " + (thrown ? "ConcurrentModificationException" : "예외 없음"));
        check(thrown, "순회 중 구조가 바뀌면 예외");
        items = new ArrayList<>(List.of(new Item("키보드", 45000, false), new Item("마우스", 12000, true),
                new Item("모니터", 230000, true), new Item("헤드셋", 50000, false)));
        items.removeIf(Item::soldOut);
        System.out.println("removeIf 뒤: " + items.stream().map(Item::name).toList());
        check(items.size() == 2, "removeIf로 안전하게 삭제");

        // 불변 컬렉션
        List<String> grades = List.of("VIP", "GOLD", "BASIC");
        boolean blocked = false;
        try {
            grades.add("NEW");
        } catch (UnsupportedOperationException e) {
            blocked = true;
        }
        check(blocked, "List.of는 바꿀 수 없어요");

        // 여러 스레드: HashMap에 get → put은 값을 잃을 수 있고, ConcurrentHashMap.merge는 정확해요
        int threads = 8, each = 10_000;
        Map<String, Integer> views = new ConcurrentHashMap<>();
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        for (int t = 0; t < threads; t++)
            pool.submit(() -> { for (int i = 0; i < each; i++) views.merge("product:42", 1, Integer::sum); });
        pool.shutdown();
        pool.awaitTermination(30, TimeUnit.SECONDS);
        System.out.println("조회수(ConcurrentHashMap.merge): " + views.get("product:42") + " / " + threads * each);
        check(views.get("product:42") == threads * each, "merge는 한 번에 읽고 더하고 써요");

        // Stream으로 거르고 바꾸고 모으기
        List<String> names = List.of(new Item("펜", 800, false), new Item("노트", 1500, false), new Item("가방", 30000, false))
                .stream().filter(it -> it.price() >= 1000).map(Item::name).toList();
        System.out.println("1000원 이상: " + names);
        check(names.equals(List.of("노트", "가방")), "filter → map → toList");

        System.out.println("통과");
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
