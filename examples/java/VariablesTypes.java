// 레슨: 변수와 자료형 (variables-types)
// 실행: java VariablesTypes.java   (Java 17 이상)
public class VariablesTypes {
    public static void main(String[] args) {
        int price = 3000;
        int count = 2;
        int total = price * count;
        String name = "성준";
        System.out.println("주문자: " + name + ", 합계: " + total + "원");
        check(total == 6000, "3000 × 2 = 6000");

        // 정수끼리 나누면 소수점 아래를 버려요
        int avg = 7 / 2;
        double avg2 = 7 / 2.0;
        System.out.println("7 / 2 = " + avg + ", 7 / 2.0 = " + avg2);
        check(avg == 3 && avg2 == 3.5, "정수 나눗셈");

        // 소수는 2진수로 정확히 표현되지 않아요
        double sum = 0.1 + 0.2;
        System.out.println("0.1 + 0.2 = " + sum);
        check(sum != 0.3, "0.1 + 0.2는 0.3과 다름");

        // 돈은 정수(원 단위)나 BigDecimal로
        var a = new java.math.BigDecimal("0.1");
        var b = new java.math.BigDecimal("0.2");
        System.out.println("BigDecimal: " + a.add(b));
        check(a.add(b).compareTo(new java.math.BigDecimal("0.3")) == 0, "BigDecimal은 정확");

        final int MAX_COUNT = 10;   // 바꿀 수 없는 상수
        // MAX_COUNT = 11;          // 주석을 풀면 컴파일 에러
        System.out.println("최대 수량: " + MAX_COUNT);
        System.out.println("통과");
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
