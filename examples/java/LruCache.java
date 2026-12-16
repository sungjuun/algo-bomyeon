// 레슨: LRU 캐시 직접 만들기 (lru-cache)
// 실행: java LruCache.java   (Java 17 이상)
import java.util.*;

public class LruCache {
    // 해시 맵(키 → 노드) + 이중 연결 리스트(사용 순서). get·put 모두 O(1)
    static class Lru<K, V> {
        class Node { K key; V value; Node prev, next; Node(K k, V v) { key = k; value = v; } }
        final int capacity;
        final Map<K, Node> map = new HashMap<>();
        final Node head = new Node(null, null), tail = new Node(null, null);  // 가짜 머리·꼬리

        Lru(int capacity) { this.capacity = capacity; head.next = tail; tail.prev = head; }

        V get(K key) {
            Node n = map.get(key);
            if (n == null) return null;
            unlink(n); addFront(n);                    // 방금 썼으니 맨 앞으로
            return n.value;
        }

        void put(K key, V value) {
            Node n = map.get(key);
            if (n != null) { n.value = value; unlink(n); addFront(n); return; }
            if (map.size() == capacity) {              // 가득 차면 맨 뒤(가장 오래 안 쓴 것) 제거
                Node old = tail.prev;
                unlink(old); map.remove(old.key);
            }
            n = new Node(key, value);
            map.put(key, n); addFront(n);
        }

        void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
        void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }

        List<K> order() {
            List<K> out = new ArrayList<>();
            for (Node n = head.next; n != tail; n = n.next) out.add(n.key);
            return out;
        }
    }

    public static void main(String[] args) {
        Lru<Integer, String> c = new Lru<>(3);
        c.put(1, "펜"); c.put(2, "노트"); c.put(3, "가방");
        c.get(1);                                      // 1을 사용 → 맨 앞
        c.put(4, "필통");                              // 가득 참 → 가장 오래 안 쓴 2 제거
        System.out.println("최근 순서: " + c.order());
        check(c.get(2) == null, "2가 빠짐");
        check(c.order().equals(List.of(4, 1, 3)), "4, 1, 3");

        // 자바 표준: LinkedHashMap(접근 순서) + removeEldestEntry
        Map<Integer, String> std = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<Integer, String> e) { return size() > 3; }
        };
        std.put(1, "펜"); std.put(2, "노트"); std.put(3, "가방");
        std.get(1); std.put(4, "필통");
        System.out.println("LinkedHashMap: " + std.keySet());
        check(std.keySet().equals(new LinkedHashSet<>(List.of(3, 1, 4))), "오래된 것부터 3, 1, 4");

        // 무작위 작업으로 두 구현이 같은지 확인
        Lru<Integer, Integer> mine = new Lru<>(50);
        Map<Integer, Integer> ref = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) { return size() > 50; }
        };
        Random rnd = new Random(5);
        for (int i = 0; i < 100_000; i++) {
            int k = rnd.nextInt(120);
            if (rnd.nextBoolean()) { mine.put(k, i); ref.put(k, i); }
            else check(Objects.equals(mine.get(k), ref.get(k)), "get " + k);
        }
        System.out.println("통과");
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
