"""examples/ 의 실행 예제를 검사해요.

  python tools/tests/check_examples.py            # Java 예제 전부 (java 17+ 필요)
  python tools/tests/check_examples.py Sorting    # 특정 예제만
  python tools/tests/check_examples.py --sql      # SQL 예제도 (MySQL 8.0 필요)

Java: 각 파일을 `java 파일.java`로 실행해 마지막 줄이 "통과"인지 봐요.
SQL : MYSQL_HOST/MYSQL_PORT/MYSQL_PWD 환경 변수의 MySQL에 shop DB를 새로 만들고
      01-schema.sql → 나머지 .sql을 차례로 실행한 뒤, 결과 값을 확인해요.
      (로컬에서는 examples/sql/compose.yml로 띄운 MySQL: 포트 3307, 비밀번호 algo)
실패가 하나라도 있으면 exit 1.
"""
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
JAVA = ROOT / 'examples' / 'java'
SQL = ROOT / 'examples' / 'sql'


def run_java(names):
    fails = 0
    files = sorted(JAVA.glob('*.java'))
    if names:
        files = [f for f in files if f.stem in names]
    for f in files:
        p = subprocess.run(['java', '-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', f.name],
                           cwd=JAVA, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=180)
        out = (p.stdout or '').strip().splitlines()
        ok = p.returncode == 0 and out and out[-1].strip() == '통과'
        print(('  ✓ ' if ok else '  ✗ ') + f.name)
        if not ok:
            fails += 1
            print('    ' + '\n    '.join(((p.stdout or '') + (p.stderr or '')).strip().splitlines()[-12:]))
    print(f'Java 예제 {len(files)}개')
    return fails


def mysql(sql, db='shop'):
    cmd = ['mysql', '-h', os.environ.get('MYSQL_HOST', '127.0.0.1'), '-P', os.environ.get('MYSQL_PORT', '3307'),
           '-uroot', '--default-character-set=utf8mb4', '-N', '-B']
    if db:
        cmd.append(db)
    env = dict(os.environ, MYSQL_PWD=os.environ.get('MYSQL_PWD', 'algo'))
    p = subprocess.run(cmd, input=sql, capture_output=True, text=True, encoding='utf-8', env=env, timeout=300)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.strip())
    return p.stdout


def run_sql():
    fails = 0
    mysql('DROP DATABASE IF EXISTS shop; CREATE DATABASE shop CHARACTER SET utf8mb4;', db=None)
    files = [SQL / '01-schema.sql'] + sorted(f for f in SQL.glob('*.sql') if f.name != '01-schema.sql')
    outputs = {}
    for f in files:
        try:
            outputs[f.stem] = mysql(f.read_text(encoding='utf-8'))
            print('  ✓ ' + f.name)
        except RuntimeError as e:
            fails += 1
            print('  ✗ ' + f.name + '\n    ' + str(e))
    if fails:
        return fails
    # 파일에 적어 둔 기대 결과 중 핵심만 확인
    b = outputs.get('sql-basics', '')
    expect = {
        'sql-basics: 결제된 2만 원 이상': '1\t30000\n4\t45000\n' in b,
        'sql-basics: 회원별 합계': '1\t2\t45000\n2\t1\t12000\n3\t1\t45000\n' in b,
        'sql-basics: ROLLBACK 전 5건, 후 4건': '\n5\n4\n' in b,
        'index: 복합 인덱스로 filesort 사라짐': 'Backward index scan' in outputs.get('index', ''),
        'index: 커버링 인덱스': 'Using index' in outputs.get('index', ''),
        'transactions: 조건부 UPDATE 1 → 0, 잔액 20000': '\n1\n0\n20000\n' in outputs.get('transactions', ''),
        'transactions: 정원 마감 1 → 0, count 100': '\n1\n0\n100\n' in outputs.get('transactions', ''),
        'transactions: 중복 신청 1건': outputs.get('transactions', '').rstrip().endswith('1'),
    }
    for name, ok in expect.items():
        print(('  ✓ ' if ok else '  ✗ ') + name)
        fails += 0 if ok else 1
    return fails


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    fails = run_java(args)
    if '--sql' in sys.argv:
        fails += run_sql()
    print('통과' if not fails else f'실패 {fails}개')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
