// 레슨: 함수와 호출 스택 (functions-stack)
// 실행: java FunctionsStack.java   (Java 17 이상)
public class FunctionsStack {
    public static void main(String[] args) {
        int t = calcTotal(3000, 2);
        System.out.println("할인 후 합계: " + t);
        check(t == 5400, "6000원의 90% = 5400");

        // 할인율을 0으로 나누면 discount에서 오류가 나고, 호출 스택이 보여요
        try {
            calcTotalByRate(3000, 2, 0);
            throw new AssertionError("예외가 나야 해요");
        } catch (ArithmeticException e) {
            System.out.println("오류: " + e);
            StackTraceElement[] st = e.getStackTrace();
            for (int i = 0; i < 3; i++) System.out.println("  at " + st[i].getMethodName());
            // 맨 윗줄이 실제 오류가 난 곳, 아래로 갈수록 부른 순서
            check(st[0].getMethodName().equals("discountByRate"), "맨 위는 discountByRate");
            check(st[1].getMethodName().equals("calcTotalByRate"), "그다음은 calcTotalByRate");
            check(st[2].getMethodName().equals("main"), "맨 아래는 main");
        }

        // 멈추는 조건이 없는 재귀 → StackOverflowError
        try {
            countDown(10);
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError: 스택이 넘쳤어요");
        }
        System.out.println("통과");
    }

    static int calcTotal(int price, int count) {
        int total = price * count;
        return discount(total);
    }

    static int discount(int amount) {
        return amount * 90 / 100;
    }

    static int calcTotalByRate(int price, int count, int rate) {
        return discountByRate(price * count, rate);
    }

    static int discountByRate(int amount, int rate) {
        return amount * 90 / rate;   // rate가 0이면 ArithmeticException
    }

    static int countDown(int n) {
        return countDown(n - 1);     // 멈추는 조건 없음
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
