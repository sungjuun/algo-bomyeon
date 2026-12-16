// 레슨: 동적 계획법 기초 (dp-basics), 동적 계획법 응용: 동전과 배낭 (dp-apply)
// 실행: java DynamicProgramming.java   (Java 17 이상)
import java.util.*;

public class DynamicProgramming {
    record Item(String name, int cost, int value) {}

    public static void main(String[] args) {
        // 계단 오르기: 한 번에 1칸 또는 2칸, n칸 오르는 방법 수
        Map<Integer, Long> memo = new HashMap<>();
        check(waysTopDown(10, memo) == 89 && waysBottomUp(10) == 89, "10칸 = 89가지");
        System.out.println("계단 50칸 방법 수: " + waysBottomUp(50));
        check(waysTopDown(50, new HashMap<>()) == waysBottomUp(50), "탑다운 = 바텀업");

        // 동전: 1·4·5원으로 x원을 만드는 최소 개수
        int[] coins = {1, 4, 5};
        for (int x : new int[]{8, 13, 0}) System.out.println(x + "원 최소 동전 수: " + minCoins(coins, x));
        check(minCoins(coins, 8) == 2 && minCoins(coins, 13) == 3, "4+4, 4+4+5");
        check(minCoins(new int[]{5}, 3) == -1, "만들 수 없으면 -1");

        // 0/1 배낭: 예산 안에서 만족도 최대
        List<Item> items = List.of(new Item("키보드", 3, 4), new Item("마우스", 1, 2),
                new Item("모니터", 4, 5), new Item("헤드셋", 2, 3));
        int best = knapsack(items, 5);
        System.out.println("예산 5로 얻는 최대 만족도: " + best);
        check(best == 7, "키보드+헤드셋 또는 모니터+마우스");
        check(best == bruteForce(items, 5), "모든 조합과 같은 답");
        System.out.println("통과");
    }

    static long waysTopDown(int n, Map<Integer, Long> memo) {
        if (n <= 1) return 1;
        Long v = memo.get(n);
        if (v != null) return v;
        long r = waysTopDown(n - 1, memo) + waysTopDown(n - 2, memo);
        memo.put(n, r);
        return r;
    }

    static long waysBottomUp(int n) {
        long[] dp = new long[n + 1];
        dp[0] = 1; if (n >= 1) dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }

    static int minCoins(int[] coins, int x) {
        final int INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[x + 1];
        Arrays.fill(dp, INF); dp[0] = 0;
        for (int v = 1; v <= x; v++)
            for (int c : coins) if (c <= v) dp[v] = Math.min(dp[v], dp[v - c] + 1);
        return dp[x] >= INF ? -1 : dp[x];
    }

    static int knapsack(List<Item> items, int budget) {
        int[] dp = new int[budget + 1];                  // dp[w] = 예산 w로 얻는 최대 가치
        for (Item it : items)
            for (int w = budget; w >= it.cost(); w--)    // 큰 쪽부터: 같은 물건 두 번 방지
                dp[w] = Math.max(dp[w], dp[w - it.cost()] + it.value());
        return dp[budget];
    }

    static int bruteForce(List<Item> items, int budget) {
        int best = 0, n = items.size();
        for (int mask = 0; mask < (1 << n); mask++) {
            int cost = 0, value = 0;
            for (int i = 0; i < n; i++)
                if ((mask & (1 << i)) != 0) { cost += items.get(i).cost(); value += items.get(i).value(); }
            if (cost <= budget) best = Math.max(best, value);
        }
        return best;
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
