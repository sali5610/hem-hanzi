-- Local only; not in the production journal.
CREATE TABLE IF NOT EXISTS hh_v2_reset_receipts (
 owner TEXT NOT NULL, generation TEXT NOT NULL, reset_id TEXT NOT NULL,
 old_epoch TEXT NOT NULL, base_revision INTEGER NOT NULL, new_epoch TEXT NOT NULL,
 revision INTEGER NOT NULL, PRIMARY KEY(owner,generation,reset_id),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_accounts(owner,generation) ON DELETE CASCADE
);
