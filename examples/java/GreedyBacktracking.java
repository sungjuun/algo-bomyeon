// 레슨: 그리디와 구간 스케줄링 (greedy), 백트래킹 (backtracking)
// 실행: java GreedyBacktracking.java   (Java 17 이상)
import java.util.*;

public class GreedyBacktracking {
    record Meeting(String name, int start, int end) {}

    public static void main(String[] args) {
        // 회의실: 일찍 끝나는 순서로 고르기
        List<Meeting> ms = new ArrayList<>(List.of(
                new Meeting("A", 9, 15), new Meeting("B", 10, 11), new Meeting("C", 11, 13),
                new Meeting("D", 12, 14), new Meeting("E", 13, 15)));
        List<String> picked = schedule(ms);
        System.out.println("고른 회의: " + picked);
        check(picked.equals(List.of("B", "C", "E")), "일찍 끝나는 순");

        // 그리디가 틀리는 예: 1천·4천·5천원으로 8천원
        int[] coins = {1, 4, 5};
        System.out.println("8천원: 그리디 " + greedyCoins(coins, 8) + "장, 최적 " + minCoins(coins, 8) + "장");
        check(greedyCoins(coins, 8) == 4 && minCoins(coins, 8) == 2, "그리디 반례");

        // 백트래킹: 합이 10이 되는 상품 조합
        int[] prices = {2, 3, 5, 7};
        List<List<Integer>> out = new ArrayList<>();
        subsetSum(prices, 0, 0, 10, new ArrayList<>(), out);
        System.out.println("합이 10인 조합: " + out);
        check(out.size() == 2 && out.contains(List.of(2, 3, 5)) && out.contains(List.of(3, 7)), "부분집합");

        // 순열: 3명의 발표 순서
        List<List<String>> perms = new ArrayList<>();
        permute(new String[]{"성준", "지우", "민호"}, new boolean[3], new ArrayList<>(), perms);
        System.out.println("발표 순서 " + perms.size() + "가지: " + perms);
        check(perms.size() == 6, "3! = 6");
        System.out.println("통과");
    }

    static List<String> schedule(List<Meeting> ms) {
        ms.sort(Comparator.comparingInt(Meeting::end));
        List<String> out = new ArrayList<>();
        int last = 0;
        for (Meeting m : ms)
            if (m.start() >= last) { out.add(m.name()); last = m.end(); }
        return out;
    }

    static int greedyCoins(int[] coins, int x) {
        int count = 0;
        for (int i = coins.length - 1; i >= 0; i--) { count += x / coins[i]; x %= coins[i]; }
        return count;
    }

    static int minCoins(int[] coins, int x) {            // 동적 계획법으로 확인
        int[] dp = new int[x + 1];
        Arrays.fill(dp, Integer.MAX_VALUE / 2); dp[0] = 0;
        for (int v = 1; v <= x; v++)
            for (int c : coins) if (c <= v) dp[v] = Math.min(dp[v], dp[v - c] + 1);
        return dp[x];
    }

    static void subsetSum(int[] c, int i, int sum, int target, List<Integer> picked, List<List<Integer>> out) {
        if (sum == target) { out.add(new ArrayList<>(picked)); return; }
        if (i == c.length || sum > target) return;       // 끝 또는 가지치기
        picked.add(c[i]);                                // 고르기
        subsetSum(c, i + 1, sum + c[i], target, picked, out);
        picked.remove(picked.size() - 1);                // 취소
        subsetSum(c, i + 1, sum, target, picked, out);   // 안 고르기
    }

    static void permute(String[] s, boolean[] used, List<String> path, List<List<String>> out) {
        if (path.size() == s.length) { out.add(new ArrayList<>(path)); return; }
        for (int i = 0; i < s.length; i++) {
            if (used[i]) continue;
            used[i] = true; path.add(s[i]);
            permute(s, used, path, out);
            path.remove(path.size() - 1); used[i] = false;
        }
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
