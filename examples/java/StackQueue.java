// 레슨: 스택과 큐 (stack-queue)
// 실행: java StackQueue.java   (Java 17 이상)
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Queue;

public class StackQueue {
    public static void main(String[] args) {
        // 스택: 나중에 넣은 것이 먼저 (LIFO)
        Deque<String> stack = new ArrayDeque<>();
        stack.push("main"); stack.push("placeOrder"); stack.push("pay");
        check(stack.pop().equals("pay"), "스택은 나중 것부터");

        // 큐: 먼저 넣은 것이 먼저 (FIFO)
        Queue<String> queue = new ArrayDeque<>();
        queue.offer("주문 101"); queue.offer("주문 102");
        check(queue.poll().equals("주문 101"), "큐는 먼저 온 것부터");

        // 스택 문제의 단골: 괄호 짝 맞추기
        String[] tests = {"(())()", "(()", "())(", ""};
        boolean[] expect = {true, false, false, true};
        for (int i = 0; i < tests.length; i++) {
            System.out.printf("\"%s\" → %s%n", tests[i], valid(tests[i]));
            check(valid(tests[i]) == expect[i], "괄호 " + tests[i]);
        }

        // 여러 종류의 괄호
        check(validAll("{[()]}") && !validAll("{[(])}"), "여러 괄호");
        System.out.println("통과");
    }

    static boolean valid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') st.push(c);
            else if (st.isEmpty()) return false;   // 닫을 짝이 없음
            else st.pop();
        }
        return st.isEmpty();                       // 남은 여는 괄호가 없어야
    }

    static boolean validAll(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            switch (c) {
                case '(', '[', '{' -> st.push(c);
                case ')' -> { if (st.isEmpty() || st.pop() != '(') return false; }
                case ']' -> { if (st.isEmpty() || st.pop() != '[') return false; }
                case '}' -> { if (st.isEmpty() || st.pop() != '{') return false; }
                default -> { }
            }
        }
        return st.isEmpty();
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
