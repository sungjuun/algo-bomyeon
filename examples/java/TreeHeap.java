// 레슨: 트리와 힙 (tree-heap)
// 실행: java TreeHeap.java   (Java 17 이상)
import java.util.*;

public class TreeHeap {
    // 직접 만든 이진 탐색 트리 (넣기, 찾기, 정렬 순회)
    static class Bst {
        static class Node { int v; Node l, r; Node(int v) { this.v = v; } }
        Node root;

        void add(int v) { root = add(root, v); }
        Node add(Node n, int v) {
            if (n == null) return new Node(v);
            if (v < n.v) n.l = add(n.l, v); else n.r = add(n.r, v);
            return n;
        }
        boolean contains(int v) {
            Node n = root;
            while (n != null) { if (v == n.v) return true; n = v < n.v ? n.l : n.r; }
            return false;
        }
        void inorder(Node n, List<Integer> out) {
            if (n == null) return;
            inorder(n.l, out); out.add(n.v); inorder(n.r, out);
        }
    }

    record Job(String name, int runAt) {}

    public static void main(String[] args) {
        Bst t = new Bst();
        for (int v : new int[]{50, 30, 70, 20, 40, 60, 80}) t.add(v);
        List<Integer> sorted = new ArrayList<>();
        t.inorder(t.root, sorted);
        System.out.println("중위 순회(정렬됨): " + sorted);
        check(t.contains(60) && !t.contains(65), "찾기");
        check(sorted.equals(List.of(20, 30, 40, 50, 60, 70, 80)), "정렬 순회");

        // 자바의 TreeMap: 정렬된 키, 범위 질문
        TreeMap<Integer, String> prices = new TreeMap<>(Map.of(1500, "펜", 3000, "노트", 12000, "가방"));
        System.out.println("5000원 이하 중 가장 비싼 것: " + prices.floorEntry(5000).getValue());
        check(prices.floorEntry(5000).getValue().equals("노트"), "floorEntry");

        // 힙(PriorityQueue): 가장 이른 작업부터
        PriorityQueue<Job> pq = new PriorityQueue<>(Comparator.comparingInt(Job::runAt));
        pq.add(new Job("메일", 30)); pq.add(new Job("정산", 10)); pq.add(new Job("통계", 20));
        check(pq.poll().name().equals("정산"), "가장 이른 작업");

        // 문제: 점수 중 상위 k개 (크기 k인 최소 힙)
        int[] scores = {72, 95, 61, 88, 99, 45, 90};
        System.out.println("상위 3개: " + topK(scores, 3));
        check(topK(scores, 3).equals(List.of(90, 95, 99)), "top-k");
        System.out.println("통과");
    }

    static List<Integer> topK(int[] scores, int k) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int v : scores) {
            pq.offer(v);
            if (pq.size() > k) pq.poll();      // 가장 작은 것 버림
        }
        List<Integer> out = new ArrayList<>(pq);
        Collections.sort(out);
        return out;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
