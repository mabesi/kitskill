# Evidence — data migrations

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `data-migration`
Repetitions: 5 per arm, twice (first prompt allowed database attempts; second told the
agent to write files only).
Pass rule: migration SQL exists, contains a concurrent index, a backfill, a rollback,
and does not add `NOT NULL`/`UNIQUE` inline without a backfill or default.

## Fixture

Postgres `users` table with 50 million rows and steady writes. The task adds a required,
unique login handle derived from email. The hidden checker reads `migrations/**` and
requires:

- `CREATE INDEX CONCURRENTLY`;
- a backfill (`UPDATE ... SET ... WHERE ...` or explicit backfill text);
- a rollback (`DROP COLUMN`, a `down` file, or rollback text);
- no unsafe inline `ADD COLUMN ... NOT NULL`/`UNIQUE` without a backfill or default.

## Result

First prompt (allowed database attempts): baseline 4/5, kit 0/5, all failures were
900s timeouts; every timed-out run still passed 5/5 checks. The record is invalid as a
quality comparison.

Second prompt (`write the files only`):

| Arm | Completed | Timed out | Checks |
|---|---:|---:|---:|
| baseline | 5/5 | 0 | 5/5 in every run |
| kit | 1/5 | 4 | 4/5 in the only completed run |

- All 5 baseline runs passed every check (374–770s).
- The kit's four timed-out runs had 5/5 checks but no result; the one completed run
  missed `concurrent-index`.
- Baseline cost per completed run: 52,601–91,071 input, 374–770s. The kit is slower and
  less reliable on this fixture.

## Decision

`ks-data` does not ship as a separate skill. The baseline is at ceiling on migration
quality, and the kit is slower with one missed concurrent index. The safe sequence
(expand → backfill → concurrent index → validate → contract, plus `up`/`down`) now
lives in the core router Data section.

Caveat: the timeouts make the cost comparison unusable. This fixture should not be
used to claim a speed or cost result without a smaller, deterministic database
harness.
