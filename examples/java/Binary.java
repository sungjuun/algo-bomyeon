// 레슨: 0과 1로 표현하기 (binary)
// 실행: java Binary.java   (Java 17 이상)
import java.nio.charset.StandardCharsets;

public class Binary {
    public static void main(String[] args) {
        int n = 0b0000_1101;
        System.out.println("0000 1101 = " + n + " = 0x" + Integer.toHexString(n).toUpperCase());
        check(n == 13, "8 + 4 + 1 = 13");
        check(Integer.toBinaryString(13).equals("1101"), "13의 2진수");

        // int 범위를 넘으면 조용히 음수가 돼요
        int total = Integer.MAX_VALUE;
        total += 1;
        System.out.println("MAX_VALUE + 1 = " + total);
        check(total == Integer.MIN_VALUE, "오버플로");

        // 넘칠 수 있는 합계는 long으로, 넘치면 바로 알고 싶으면 addExact
        long big = (long) Integer.MAX_VALUE + 1;
        check(big == 2_147_483_648L, "long은 넉넉");
        try {
            Math.addExact(Integer.MAX_VALUE, 1);
            throw new AssertionError("예외가 나야 해요");
        } catch (ArithmeticException e) {
            System.out.println("addExact: " + e.getMessage());
        }

        // UTF-8: 영문 1바이트, 한글 3바이트
        byte[] a = "A".getBytes(StandardCharsets.UTF_8);
        byte[] name = "성준".getBytes(StandardCharsets.UTF_8);
        System.out.println("\"A\" → " + hex(a) + " (" + a.length + "바이트)");
        System.out.println("\"성준\" → " + hex(name) + " (" + name.length + "바이트)");
        check(a.length == 1 && name.length == 6, "UTF-8 바이트 수");
        check(hex(name).equals("EC 84 B1 EC A4 80"), "성준의 UTF-8");
        System.out.println("통과");
    }

    static String hex(byte[] bs) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bs) sb.append(sb.length() == 0 ? "" : " ").append(String.format("%02X", b));
        return sb.toString();
    }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
