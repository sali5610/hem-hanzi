-- Local only, after 0001; not in production migration journal.
ALTER TABLE hh_v2_migrations ADD COLUMN verified_index INTEGER NOT NULL DEFAULT 0;
ALTER TABLE hh_v2_migrations ADD COLUMN source_receipts_json TEXT NOT NULL DEFAULT '{}';
