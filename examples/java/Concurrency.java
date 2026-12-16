// 레슨: 프로세스와 스레드 (process-thread), 동기화: 뮤텍스와 세마포어 (sync), 선착순과 Lost Update (seonchaksun)
// 실행: java Concurrency.java   (Java 17 이상)
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;

public class Concurrency {
    static int capacity = 100;

    // 1) 아무 보호 없이: 확인과 증가 사이에 다른 스레드가 끼어들어요
    static class Naive { int count; boolean apply() { if (count < capacity) { sleepTiny(); count++; return true; } return false; } }

    // 2) synchronized: 한 번에 한 스레드만
    static class Sync { int count; synchronized boolean apply() { if (count < capacity) { count++; return true; } return false; } }

    // 3) ReentrantLock: unlock은 반드시 finally에서
    static class Locked {
        int count; final ReentrantLock lock = new ReentrantLock();
        boolean apply() { lock.lock(); try { if (count < capacity) { count++; return true; } return false; } finally { lock.unlock(); } }
    }

    // 4) AtomicInteger: 비교하고 바꾸기(CAS)를 하드웨어가 한 번에
    static class Atomic {
        final AtomicInteger count = new AtomicInteger();
        boolean apply() {
            while (true) {
                int c = count.get();
                if (c >= capacity) return false;
                if (count.compareAndSet(c, c + 1)) return true;   // 그 사이 바뀌었으면 다시
            }
        }
    }

    interface Strategy { boolean apply(); }

    public static void main(String[] args) throws Exception {
        int users = 300;    // 정원 100명에 300명이 동시에
        Naive n = new Naive(); Sync s = new Sync(); Locked l = new Locked(); Atomic a = new Atomic();
        int ok1 = run(users, n::apply), ok2 = run(users, s::apply), ok3 = run(users, l::apply), ok4 = run(users, a::apply);
        System.out.printf("보호 없음      성공 %d명, count %d%n", ok1, n.count);
        System.out.printf("synchronized   성공 %d명, count %d%n", ok2, s.count);
        System.out.printf("ReentrantLock  성공 %d명, count %d%n", ok3, l.count);
        System.out.printf("AtomicInteger  성공 %d명, count %d%n", ok4, a.count.get());
        check(ok2 == 100 && ok3 == 100 && ok4 == 100, "보호하면 정확히 100명");
        // 보호가 없으면 대개 정원을 넘거나 숫자가 어긋나요. 실행마다 결과가 달라서 검사하지 않고 보여 주기만 해요.
        if (ok1 > 100 || n.count != ok1) System.out.println("→ 보호 없음: 정원 초과 또는 숫자 불일치가 일어났어요");

        // 세마포어: 외부 API를 동시에 최대 3개만 호출
        Semaphore sem = new Semaphore(3);
        AtomicInteger now = new AtomicInteger(), peak = new AtomicInteger();
        ExecutorService pool = Executors.newFixedThreadPool(20);
        for (int i = 0; i < 40; i++) pool.submit(() -> {
            sem.acquire();
            try {
                int c = now.incrementAndGet();
                peak.accumulateAndGet(c, Math::max);
                Thread.sleep(5);
                now.decrementAndGet();
            } finally { sem.release(); }
            return null;
        });
        pool.shutdown(); pool.awaitTermination(10, TimeUnit.SECONDS);
        System.out.println("동시에 호출된 최대 수: " + peak.get());
        check(peak.get() <= 3, "세마포어 3");
        System.out.println("통과");
    }

    // users개의 요청을 동시에 출발시켜 성공 수를 셉니다
    static int run(int users, Strategy st) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(64);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger ok = new AtomicInteger();
        for (int i = 0; i < users; i++) pool.submit(() -> { start.await(); if (st.apply()) ok.incrementAndGet(); return null; });
        start.countDown();
        pool.shutdown(); pool.awaitTermination(30, TimeUnit.SECONDS);
        return ok.get();
    }

    static void sleepTiny() { try { Thread.sleep(0, 50_000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError("실패: " + what);
    }
}
