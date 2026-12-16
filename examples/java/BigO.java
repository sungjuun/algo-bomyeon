// 레슨: Big-O 시간 복잡도 (big-o)
// 실행: java BigO.java   (Java 17 이상)
import java.util.*;

public class BigO {
    public static void main(String[] args) {
        // 같은 일(중복 찾기)을 O(n²)과 O(n)으로
        for (int n : new int[]{10_000, 20_000, 40_000}) {
            long[] keys = new long[n];
            Random rnd = new Random(1);
            for (int i = 0; i < n; i++) keys[i] = rnd.nextInt(n * 10);

            long t1 = System.nanoTime();
            int d1 = dupSquare(keys);
            long t2 = System.nanoTime();
            int d2 = dupHash(keys);
            long t3 = System.nanoTime();

            System.out.printf("n=%,d  O(n²): %4dms   O(n): %3dms   (중복 %d개)%n",
                    n, (t2 - t1) / 1_000_000, (t3 - t2) / 1_000_000, d1);
            check(d1 == d2, "두 방법의 답이 같음");
        }
        System.out.println("n이 2배가 되면 O(n²)은 약 4배, O(n)은 약 2배가 돼요.");

        // O(log n): 100만 개에서 이분 탐색은 약 20번
        int[] a = new int[1_000_000];
        for (int i = 0; i < a.length; i++) a[i] = i * 2;
        int steps = binarySteps(a, 777_776);
        System.out.println("100만 개에서 이분 탐색 비교 횟수: " + steps);
        check(steps <= 20, "log₂(100만) ≈ 20");
        System.out.println("통과");
    }

    // 모든 쌍 비교: O(n²)
    static int dupSquare(long[] k) {
        int count = 0;
        for (int i = 0; i < k.length; i++)
            for (int j = i + 1; j < k.length; j++)
                if (k[i] == k[j]) { count++; break; }
        return count;
    }

    // HashSet 한 번 훑기: O(n)
    static int dupHash(long[] k) {
        Map<Long, Integer> left = new HashMap<>();
        for (long v : k) left.merge(v, 1, Integer::sum);
        int count = 0;
        for (long v : k) {                    // dupSquare와 같은 기준: 뒤에 같은 값이 있는 원소 수
            int c = left.merge(v, -1, Integer::sum);
            if (c > 0) count++;
        }
        return count;
    }

    static int binarySteps(int[] a, int x) {
        int lo = 0, hi = a.length - 1, steps = 0;
        while (lo <= hi) {
            steps++;
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == x) return steps;
            if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        return steps;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
