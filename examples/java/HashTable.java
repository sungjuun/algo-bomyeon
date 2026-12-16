// 레슨: 해시 테이블 (hash-table)
// 실행: java HashTable.java   (Java 17 이상)
import java.util.*;

public class HashTable {
    // equals만 있고 hashCode가 없는 잘못된 키
    static class BadKey {
        final long userId; final String code;
        BadKey(long u, String c) { userId = u; code = c; }
        @Override public boolean equals(Object o) {
            return o instanceof BadKey k && k.userId == userId && k.code.equals(code);
        }
    }

    // record는 equals와 hashCode를 함께 만들어 줘요
    record CouponKey(long userId, String code) {}

    public static void main(String[] args) {
        // 합이 x인 두 수: 해시로 한 번 훑기 O(n)
        int[] a = {3, 8, 15, 21, 34, 42};
        int[] r = twoSum(a, 55);
        System.out.println("합이 55인 두 수의 위치: " + Arrays.toString(r));
        check(a[r[0]] + a[r[1]] == 55, "two sum");

        // 키의 약속: equals와 hashCode를 함께
        Map<BadKey, String> bad = new HashMap<>();
        bad.put(new BadKey(1, "WELCOME"), "사용함");
        System.out.println("hashCode 없는 키로 찾기: " + bad.get(new BadKey(1, "WELCOME")));
        check(bad.get(new BadKey(1, "WELCOME")) == null, "hashCode가 없으면 못 찾을 수 있음");

        Map<CouponKey, String> good = new HashMap<>();
        good.put(new CouponKey(1, "WELCOME"), "사용함");
        check("사용함".equals(good.get(new CouponKey(1, "WELCOME"))), "record 키는 찾음");

        // 순서가 필요하면 다른 Map
        Map<String, Integer> linked = new LinkedHashMap<>(), tree = new TreeMap<>();
        for (String k : List.of("노트", "펜", "가방")) { linked.put(k, 1); tree.put(k, 1); }
        System.out.println("LinkedHashMap(넣은 순): " + linked.keySet() + ", TreeMap(정렬): " + tree.keySet());
        check(linked.keySet().iterator().next().equals("노트"), "넣은 순서");
        check(tree.keySet().iterator().next().equals("가방"), "정렬 순서");

        // 단어 빈도 세기: merge
        Map<String, Integer> freq = new HashMap<>();
        for (String w : "펜 노트 펜 가방 펜".split(" ")) freq.merge(w, 1, Integer::sum);
        check(freq.get("펜") == 3, "빈도 세기");
        System.out.println("빈도: " + freq);
        System.out.println("통과");
    }

    static int[] twoSum(int[] a, int x) {
        Map<Integer, Integer> idx = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer j = idx.get(x - a[i]);
            if (j != null) return new int[]{j, i};
            idx.put(a[i], i);
        }
        return null;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
