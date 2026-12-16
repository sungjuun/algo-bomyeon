// 레슨: 정렬 (sorting)
// 실행: java Sorting.java   (Java 17 이상)
import java.util.*;

public class Sorting {
    record Order(long id, int price, String status) {}

    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1, 7, 3};
        int[] b = a.clone(), c = a.clone();
        insertionSort(b);
        mergeSort(c, 0, c.length, new int[c.length]);
        System.out.println("삽입 정렬: " + Arrays.toString(b) + ", 병합 정렬: " + Arrays.toString(c));
        check(Arrays.equals(b, new int[]{1, 2, 3, 5, 7, 9}) && Arrays.equals(b, c), "정렬 결과");

        // 무작위 10만 개를 병합 정렬해서 Arrays.sort와 비교
        int[] big = new Random(7).ints(100_000, 0, 1_000_000).toArray();
        int[] mine = big.clone(), lib = big.clone();
        mergeSort(mine, 0, mine.length, new int[mine.length]);
        Arrays.sort(lib);
        check(Arrays.equals(mine, lib), "10만 개 병합 정렬");

        // 실무: Comparator로 여러 기준, 안정 정렬
        List<Order> orders = new ArrayList<>(List.of(
                new Order(1, 3000, "PAID"), new Order(2, 1000, "CREATED"),
                new Order(3, 3000, "CREATED"), new Order(4, 1000, "PAID")));
        orders.sort(Comparator.comparing(Order::price).thenComparing(Order::id));
        System.out.println("가격 → id 순: " + orders.stream().map(Order::id).toList());
        check(orders.stream().map(Order::id).toList().equals(List.of(2L, 4L, 1L, 3L)), "여러 기준");

        // List.sort(객체)는 안정 정렬: 상태로 다시 정렬해도 같은 상태 안에서는 앞의 순서 유지
        orders.sort(Comparator.comparing(Order::status));
        System.out.println("상태 순(안정): " + orders.stream().map(Order::id).toList());
        check(orders.stream().map(Order::id).toList().equals(List.of(2L, 3L, 4L, 1L)), "안정 정렬");
        System.out.println("통과");
    }

    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int x = a[i], j = i - 1;
            while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }   // 큰 것을 뒤로 밀고
            a[j + 1] = x;                                        // 빈 자리에 끼워 넣기
        }
    }

    // [lo, hi) 구간 정렬
    static void mergeSort(int[] a, int lo, int hi, int[] tmp) {
        if (hi - lo < 2) return;                 // 원소 하나면 이미 정렬
        int mid = (lo + hi) >>> 1;
        mergeSort(a, lo, mid, tmp);
        mergeSort(a, mid, hi, tmp);
        merge(a, lo, mid, hi, tmp);
    }

    static void merge(int[] a, int lo, int mid, int hi, int[] tmp) {
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i < mid) tmp[k++] = a[i++];
        while (j < hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo);
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
