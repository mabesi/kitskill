---
name: ks-data
description: "Design or change a data model, schema, migration, backfill, index, or retention policy. Use when persistence, query patterns, data safety, or zero-downtime changes matter."
license: MIT
---

# ks-data

Change the data layer without losing data, locking production, or guessing at
query patterns.

## When to use

- A new data model, table, collection, relationship, or index.
- A schema migration, backfill, reshard, retention change, or restore.
- Data correctness, privacy, or query-performance work.

Skip for a read-only query with no schema or persistence change.

## Procedure

1. **Name the access patterns and constraints.** Reads, writes, volume, growth,
   consistency, latency, retention, PII, and deployment target.
2. **Choose the store.** SQL first (PostgreSQL or SQLite for small projects) when
   relations and transactions matter. Use NoSQL only for a concrete access
   pattern; do not add a second store without a measured reason.
3. **Model the data.** Conceptual → logical → physical. Use correct types
   (decimal for money, timestamptz for time), primary/foreign keys, constraints,
   and explicit ownership. Model business entities; not every API shape needs a
   table.
4. **Plan the migration.** Versioned scripts, deterministic order, no manual
   production DDL. Prefer additive changes; use expand-contract when the app must
   run old and new code at the same time. Test on empty and realistic data.
5. **Plan the backfill.** Idempotent, batched, checkpointed, throttled, and
   validated by counts/checksums. Keep it separate from the schema migration and
   resumable after failure.
6. **Index by measurement.** Use `EXPLAIN`/query plans first. Index selective
   filters, joins, and order; avoid indexing everything. Create large indexes
   concurrently or online when the engine supports it.
7. **Plan recovery.** Backup before destructive work; test restore. Prefer
   roll-forward or a compensating migration over destructive down-migrations.
   Define the abort signal and the runbook.
8. **Test the data.** Constraints, empty/representative data, migration on a
   fresh database, backfill idempotency, query plans, and restore.
9. **Protect the data.** Least privilege, TLS, encryption at rest, PII
   classification, retention, masked test data, and audit of destructive
   operations.
10. **Operate it.** Monitor locks, migration duration, replication lag, disk,
    query latency, and failed jobs. Record the owner and the recovery steps.

## Small-project defaults

- One SQL database; PostgreSQL or SQLite.
- Simple versioned migrations; expand-contract only when zero-downtime matters.
- Backfill in batches with a checkpoint; no parallel backfills on the same table.
- Indexes only for measured queries; no speculative index set.
- Daily backup + tested restore; no sharding, data lake, or streaming pipeline
  unless the product needs it.

## Data rules

- Money in minor units; calendar dates as `YYYY-MM-DD`; never parse a locale
  implicitly.
- Serialize read-modify-write; treat retries and ordering with idempotency
  together.
- One source of truth for domain rules; derive state instead of duplicating it.
- Invalidate derived state after import, restore, or delete.

## Output

- Store choice and data model.
- Migration order, backfill, indexes, and rollback/recovery.
- Tests and evidence.
- Anything `UNVERIFIED`.

## Anti-patterns

- Manual production DDL or a migration without a backup.
- Renaming/dropping a column before old code is gone.
- Offset pagination/backfill over a changing table.
- `FLOAT` for money or local time without a zone.
- Creating many indexes without query plans.
- Treating cache as the source of truth.
- Adding NoSQL, sharding, or a data lake for a small CRUD app.
- Assuming a local migration will be fast on production data.

## Reference

`references/data-migrations.md` has store selection, type rules, expand-contract,
backfill, index, backup, and review checklists.
