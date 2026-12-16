// 레슨: BFS와 DFS (bfs-dfs), 최단 경로: 다익스트라 (dijkstra), 유니온 파인드와 위상 정렬 (union-find)
// 실행: java Graphs.java   (Java 17 이상)
import java.util.*;

public class Graphs {
    public static void main(String[] args) {
        // ---------- BFS / DFS: 친구 관계 ----------
        Map<String, List<String>> g = new HashMap<>();
        edge(g, "성준", "지우"); edge(g, "성준", "민호"); edge(g, "지우", "하늘");
        edge(g, "민호", "하늘"); edge(g, "하늘", "도윤");
        Map<String, Integer> dist = bfs(g, "성준");
        System.out.println("성준에서 몇 다리: " + new TreeMap<>(dist));
        check(dist.get("하늘") == 2 && dist.get("도윤") == 3, "BFS 최단 거리");
        Set<String> seen = new LinkedHashSet<>();
        dfs(g, "성준", seen);
        System.out.println("DFS 방문 순서: " + seen);
        check(seen.size() == 5, "DFS로 모두 방문");

        // ---------- 다익스트라: 배송 비용 ----------
        int n = 5;
        List<List<int[]>> w = new ArrayList<>();
        for (int i = 0; i < n; i++) w.add(new ArrayList<>());
        int[][] roads = {{0, 1, 4}, {0, 2, 1}, {2, 1, 2}, {1, 3, 1}, {2, 3, 5}, {3, 4, 3}};
        for (int[] r : roads) { w.get(r[0]).add(new int[]{r[1], r[2]}); w.get(r[1]).add(new int[]{r[0], r[2]}); }
        long[] d = dijkstra(w, 0);
        System.out.println("창고(0)에서 최소 비용: " + Arrays.toString(d));
        check(Arrays.equals(d, new long[]{0, 3, 1, 4, 7}), "다익스트라");

        // ---------- 유니온 파인드: 같은 사람 계정 묶기 ----------
        int[] parent = new int[6];
        for (int i = 0; i < 6; i++) parent[i] = i;
        union(parent, 1, 2);   // 전화번호 같음
        union(parent, 2, 3);   // 이메일 같음
        union(parent, 4, 5);
        check(find(parent, 3) == find(parent, 1), "1, 2, 3은 같은 사람");
        check(find(parent, 4) != find(parent, 1), "4는 다른 사람");
        Set<Integer> groups = new HashSet<>();
        for (int i = 0; i < 6; i++) groups.add(find(parent, i));
        System.out.println("사람 수(그룹 수): " + groups.size());
        check(groups.size() == 3, "{0}, {1,2,3}, {4,5}");

        // ---------- 위상 정렬: 마이그레이션 순서 ----------
        String[] names = {"회원", "주문", "쿠폰", "결제", "통계"};
        int[][] deps = {{0, 1}, {0, 2}, {1, 3}, {1, 4}, {2, 4}};   // 앞이 먼저
        List<Integer> order = topo(5, deps);
        List<String> named = new ArrayList<>();
        for (int v : order) named.add(names[v]);
        System.out.println("실행 순서: " + named);
        check(order.size() == 5 && order.get(0) == 0, "회원부터");
        check(topo(3, new int[][]{{0, 1}, {1, 2}, {2, 0}}).size() < 3, "사이클이면 다 못 꺼냄");
        System.out.println("통과");
    }

    static void edge(Map<String, List<String>> g, String a, String b) {
        g.computeIfAbsent(a, k -> new ArrayList<>()).add(b);
        g.computeIfAbsent(b, k -> new ArrayList<>()).add(a);
    }

    static Map<String, Integer> bfs(Map<String, List<String>> g, String start) {
        Deque<String> q = new ArrayDeque<>();
        Map<String, Integer> dist = new HashMap<>();
        q.offer(start); dist.put(start, 0);
        while (!q.isEmpty()) {
            String v = q.poll();
            for (String nx : g.getOrDefault(v, List.of()))
                if (!dist.containsKey(nx)) { dist.put(nx, dist.get(v) + 1); q.offer(nx); }
        }
        return dist;
    }

    static void dfs(Map<String, List<String>> g, String v, Set<String> visited) {
        visited.add(v);
        for (String nx : g.getOrDefault(v, List.of()))
            if (!visited.contains(nx)) dfs(g, nx, visited);
    }

    static long[] dijkstra(List<List<int[]>> g, int s) {
        long[] dist = new long[g.size()];
        Arrays.fill(dist, Long.MAX_VALUE);
        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[1]));
        dist[s] = 0; pq.add(new long[]{s, 0});
        while (!pq.isEmpty()) {
            long[] c = pq.poll();
            int v = (int) c[0];
            if (c[1] > dist[v]) continue;                  // 이미 더 짧은 길을 찾은 옛 항목
            for (int[] e : g.get(v)) {
                long nd = dist[v] + e[1];
                if (nd < dist[e[0]]) { dist[e[0]] = nd; pq.add(new long[]{e[0], nd}); }
            }
        }
        return dist;
    }

    static int find(int[] parent, int x) {
        if (parent[x] != x) parent[x] = find(parent, parent[x]);   // 경로 압축
        return parent[x];
    }

    static void union(int[] parent, int a, int b) {
        int ra = find(parent, a), rb = find(parent, b);
        if (ra != rb) parent[rb] = ra;
    }

    static List<Integer> topo(int n, int[][] deps) {
        List<List<Integer>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int[] d : deps) { g.get(d[0]).add(d[1]); indeg[d[1]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int v = 0; v < n; v++) if (indeg[v] == 0) q.add(v);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int v = q.poll(); order.add(v);
            for (int x : g.get(v)) if (--indeg[x] == 0) q.add(x);
        }
        return order;                                      // n개보다 적으면 사이클
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
