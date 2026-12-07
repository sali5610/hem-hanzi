-- Local/Miniflare only; do not register in production migration journal until release approval.
CREATE TABLE IF NOT EXISTS hh_v2_accounts (
 owner TEXT PRIMARY KEY NOT NULL, generation TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('staging','verified','active')),
 revision INTEGER NOT NULL CHECK(revision>=0), reset_epoch TEXT NOT NULL,
 change_cursor INTEGER NOT NULL DEFAULT 0 CHECK(change_cursor>=0), UNIQUE(owner,generation)
);
CREATE TABLE IF NOT EXISTS hh_v2_records (
 owner TEXT NOT NULL, generation TEXT NOT NULL, record_id TEXT NOT NULL CHECK(length(record_id)=64),
 path_json TEXT NOT NULL CHECK(json_valid(path_json)), kind TEXT NOT NULL, card_id TEXT,
 skill TEXT, due_at INTEGER, lesson_id TEXT, event_id TEXT,
 bytes INTEGER NOT NULL CHECK(bytes>0 AND bytes<=12000000),
 digest TEXT NOT NULL CHECK(length(digest)=64), parts INTEGER NOT NULL CHECK(parts>=0 AND parts<=64),
 inline_json TEXT,
 CHECK((parts=0 AND inline_json IS NOT NULL) OR (parts>0 AND inline_json IS NULL)),
 CHECK(inline_json IS NULL OR length(CAST(inline_json AS BLOB))<=98304),
 PRIMARY KEY(owner,generation,record_id), UNIQUE(owner,generation,path_json),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_accounts(owner,generation) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS hh_v2_card ON hh_v2_records(owner,generation,card_id,skill,kind);
CREATE INDEX IF NOT EXISTS hh_v2_due ON hh_v2_records(owner,generation,skill,due_at) WHERE due_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS hh_v2_lesson ON hh_v2_records(owner,generation,lesson_id,kind);
CREATE INDEX IF NOT EXISTS hh_v2_event ON hh_v2_records(owner,generation,event_id) WHERE event_id IS NOT NULL;
CREATE TABLE IF NOT EXISTS hh_v2_chunks (
 owner TEXT NOT NULL, generation TEXT NOT NULL, record_id TEXT NOT NULL,
 part INTEGER NOT NULL CHECK(part>=0 AND part<64), data_base64 TEXT NOT NULL CHECK(length(data_base64)<=349528),
 PRIMARY KEY(owner,generation,record_id,part),
 FOREIGN KEY(owner,generation,record_id) REFERENCES hh_v2_records(owner,generation,record_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_receipts (
 owner TEXT NOT NULL, generation TEXT NOT NULL, mutation_id TEXT NOT NULL, epoch TEXT NOT NULL,
 revision INTEGER NOT NULL, response_json TEXT NOT NULL,
 PRIMARY KEY(owner,generation,mutation_id),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_accounts(owner,generation) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_changes (
 owner TEXT NOT NULL, generation TEXT NOT NULL, cursor INTEGER NOT NULL CHECK(cursor>=0),
 record_id TEXT NOT NULL, operation TEXT NOT NULL CHECK(operation IN ('put','delete')), revision INTEGER NOT NULL,
 PRIMARY KEY(owner,generation,cursor),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_accounts(owner,generation) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_migrations (
 owner TEXT NOT NULL, generation TEXT NOT NULL, source_revision INTEGER NOT NULL, source_epoch TEXT NOT NULL,
 source_digest TEXT NOT NULL, expected_records INTEGER NOT NULL, next_index INTEGER NOT NULL DEFAULT 0,
 status TEXT NOT NULL CHECK(status IN ('staging','verified','failed')),
 PRIMARY KEY(owner,generation),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_accounts(owner,generation) ON DELETE CASCADE
);
