// 레슨: 배열과 연결 리스트 (array-list)
// 실행: java ArrayListDemo.java   (Java 17 이상)
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

public class ArrayListDemo {
    // 직접 만든 연결 리스트 노드
    static class Node {
        String value; Node next;
        Node(String v) { value = v; }
    }

    public static void main(String[] args) {
        List<String> items = new ArrayList<>(List.of("펜", "노트", "지우개"));
        check(items.get(2).equals("지우개"), "인덱스 접근 O(1)");
        items.add(1, "연필");                  // 중간 삽입: 뒤의 칸을 밀어요
        System.out.println("ArrayList: " + items);
        check(items.equals(List.of("펜", "연필", "노트", "지우개")), "중간 삽입");

        // 연결 리스트: next 두 개만 바꾸면 끼워 넣기 끝
        Node pen = new Node("펜"), note = new Node("노트");
        pen.next = note;
        Node pencil = new Node("연필");
        pencil.next = note.next;               // 노트 뒤에 연필
        note.next = pencil;
        StringBuilder sb = new StringBuilder();
        for (Node n = pen; n != null; n = n.next) sb.append(n.value).append(' ');
        System.out.println("직접 만든 연결 리스트: " + sb.toString().trim());
        check(sb.toString().trim().equals("펜 노트 연필"), "연결만 바꾸기");

        // 맨 앞에 10만 번 넣기: ArrayList는 매번 전부 밀고, LinkedList는 연결만
        int n = 100_000;
        long t1 = time(() -> { List<Integer> l = new ArrayList<>(); for (int i = 0; i < n; i++) l.add(0, i); });
        long t2 = time(() -> { List<Integer> l = new LinkedList<>(); for (int i = 0; i < n; i++) l.add(0, i); });
        System.out.printf("맨 앞 삽입 %d번: ArrayList %dms, LinkedList %dms%n", n, t1, t2);

        // 반대로 k번째 읽기는 ArrayList가 압도적
        List<Integer> al = new ArrayList<>(), ll = new LinkedList<>();
        for (int i = 0; i < 20_000; i++) { al.add(i); ll.add(i); }
        long t3 = time(() -> { long s = 0; for (int i = 0; i < al.size(); i++) s += al.get(i); });
        long t4 = time(() -> { long s = 0; for (int i = 0; i < ll.size(); i++) s += ll.get(i); });
        System.out.printf("get(i)로 2만 개 읽기: ArrayList %dms, LinkedList %dms%n", t3, t4);
        System.out.println("통과");
    }

    static long time(Runnable r) {
        long s = System.nanoTime(); r.run(); return (System.nanoTime() - s) / 1_000_000;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
