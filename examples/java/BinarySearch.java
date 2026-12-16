// 레슨: 이분 탐색 (binary-search)
// 실행: java BinarySearch.java   (Java 17 이상)
import java.util.Arrays;

public class BinarySearch {
    public static void main(String[] args) {
        int[] prices = {3, 8, 15, 21, 34, 42, 55};
        check(search(prices, 34) == 4 && search(prices, 35) == -1, "값 찾기");
        check(Arrays.binarySearch(prices, 34) == 4, "라이브러리와 같음");

        // 경계 찾기: x 이상인 첫 위치
        check(lowerBound(prices, 34) == 4, "34 이상 첫 위치");
        check(lowerBound(prices, 35) == 5, "35 이상 첫 위치");
        check(lowerBound(prices, 100) == prices.length, "없으면 n");
        int[] dup = {1, 2, 2, 2, 5};
        System.out.println("2의 개수: " + (upperBound(dup, 2) - lowerBound(dup, 2)));
        check(upperBound(dup, 2) - lowerBound(dup, 2) == 3, "개수 세기");

        // 답을 이분 탐색: 요청 1,000건을 1초 안에 처리하려면 서버가 최소 몇 대?
        // 서버 한 대는 초당 37건 처리 (대수가 늘면 처리량도 늘어나는 단조 조건)
        int need = minServers(1_000, 37);
        System.out.println("필요한 서버 수: " + need);
        check(need == 28 && 27 * 37 < 1_000 && 28 * 37 >= 1_000, "파라메트릭 서치");
        System.out.println("통과");
    }

    static int search(int[] a, int x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;        // (lo + hi) / 2는 넘칠 수 있어요
            if (a[mid] == x) return mid;
            if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }

    static int lowerBound(int[] a, int x) {     // x 이상인 첫 위치
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    static int upperBound(int[] a, int x) {     // x 초과인 첫 위치
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] <= x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    static int minServers(int requests, int perServer) {
        int lo = 1, hi = requests;              // 답의 범위
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if ((long) mid * perServer >= requests) hi = mid;   // 충분하면 더 적게
            else lo = mid + 1;
        }
        return lo;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
