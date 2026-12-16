// 레슨: 투 포인터와 슬라이딩 윈도우 (two-pointer), 누적 합 (prefix-sum)
// 실행: java TwoPointerPrefixSum.java   (Java 17 이상)
public class TwoPointerPrefixSum {
    public static void main(String[] args) {
        // 투 포인터: 정렬된 가격에서 합이 55인 두 상품
        int[] p = {3, 8, 15, 21, 29, 34, 42};   // 레슨의 가격(천 원)
        int[] pair = pairSum(p, 55);
        System.out.println("55원 조합: " + p[pair[0]] + " + " + p[pair[1]]);
        check(p[pair[0]] + p[pair[1]] == 55, "투 포인터");
        check(pairSum(p, 1000) == null, "없는 경우");

        // 슬라이딩 윈도우: 연속 3초 요청 수 중 최댓값, 3초 15건 제한을 넘은 구간
        int[] perSec = {3, 5, 2, 7, 4, 6};     // 10:00:01 ~ 10:00:06 초당 요청 수
        int best = maxWindow(perSec, 3);
        System.out.println("연속 3초 최대 요청 수: " + best);
        check(best == 17, "4~6초 구간 7+4+6");
        check(firstOver(perSec, 3, 15) == 5, "3초 15건 제한을 처음 넘는 건 6초째(인덱스 5)");

        // 누적 합: 1일~5일 매출, 구간 합을 O(1)에
        int[] d = {0, 3, 4, 3, 7, 4};          // d[1]~d[5], d[0]은 비움
        long[] ps = prefix(d);
        System.out.println("2~4일 매출: " + (ps[4] - ps[1]));
        check(ps[4] - ps[1] == 14 && ps[5] == 21, "누적 합");

        // 브루트 포스와 같은 답인지 무작위로 확인
        java.util.Random rnd = new java.util.Random(3);
        int[] r = new int[1001];
        for (int i = 1; i <= 1000; i++) r[i] = rnd.nextInt(100);
        long[] rp = prefix(r);
        for (int t = 0; t < 100; t++) {
            int l = 1 + rnd.nextInt(1000), h = l + rnd.nextInt(1001 - l);
            long brute = 0;
            for (int i = l; i <= h; i++) brute += r[i];
            check(rp[h] - rp[l - 1] == brute, "구간 [" + l + ", " + h + "]");
        }
        System.out.println("통과");
    }

    static int[] pairSum(int[] a, int x) {
        int l = 0, r = a.length - 1;
        while (l < r) {
            int s = a[l] + a[r];
            if (s == x) return new int[]{l, r};
            if (s < x) l++; else r--;
        }
        return null;
    }

    static int maxWindow(int[] a, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += a[i];
        int best = sum;
        for (int i = k; i < a.length; i++) {
            sum += a[i] - a[i - k];            // 들어온 것 더하고 나간 것 빼기
            best = Math.max(best, sum);
        }
        return best;
    }

    // 합이 limit를 넘는 첫 창문의 마지막 인덱스 (없으면 -1)
    static int firstOver(int[] a, int k, int limit) {
        int sum = 0;
        for (int i = 0; i < a.length; i++) {
            sum += a[i];
            if (i >= k) sum -= a[i - k];
            if (i >= k - 1 && sum > limit) return i;
        }
        return -1;
    }

    static long[] prefix(int[] d) {
        long[] p = new long[d.length];
        for (int i = 1; i < d.length; i++) p[i] = p[i - 1] + d[i];
        return p;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
