-- Local-only staged mutation schema. No production migration registration.
CREATE TABLE IF NOT EXISTS hh_v2_uploads (
 owner TEXT NOT NULL, generation TEXT NOT NULL, mutation_id TEXT NOT NULL,
 epoch TEXT NOT NULL, base_revision INTEGER NOT NULL, request_digest TEXT NOT NULL,
 bytes INTEGER NOT NULL CHECK(bytes BETWEEN 1 AND 16777216),
 part_count INTEGER NOT NULL CHECK(part_count BETWEEN 1 AND 64),
 op_count INTEGER NOT NULL CHECK(op_count BETWEEN 1 AND 512),
 next_op INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(owner,generation),
 UNIQUE(owner,generation,mutation_id),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_accounts(owner,generation) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_upload_parts (
 owner TEXT NOT NULL, generation TEXT NOT NULL, mutation_id TEXT NOT NULL,
 ordinal INTEGER NOT NULL CHECK(ordinal BETWEEN 0 AND 63),
 data_base64 TEXT NOT NULL CHECK(length(data_base64)<=349528),
 PRIMARY KEY(owner,generation,mutation_id,ordinal),
 FOREIGN KEY(owner,generation,mutation_id) REFERENCES hh_v2_uploads(owner,generation,mutation_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_upload_ops (
 owner TEXT NOT NULL,generation TEXT NOT NULL,mutation_id TEXT NOT NULL,ordinal INTEGER NOT NULL,
 record_id TEXT NOT NULL,path_json TEXT NOT NULL,operation TEXT NOT NULL CHECK(operation IN ('put','delete')),
 kind TEXT,card_id TEXT,skill TEXT,due_at INTEGER,lesson_id TEXT,event_id TEXT,
 bytes INTEGER,digest TEXT,parts INTEGER,inline_json TEXT,
 PRIMARY KEY(owner,generation,mutation_id,ordinal),
 UNIQUE(owner,generation,mutation_id,record_id),
 FOREIGN KEY(owner,generation,mutation_id) REFERENCES hh_v2_uploads(owner,generation,mutation_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_upload_chunks (
 owner TEXT NOT NULL,generation TEXT NOT NULL,mutation_id TEXT NOT NULL,ordinal INTEGER NOT NULL,
 part INTEGER NOT NULL CHECK(part BETWEEN 0 AND 63),data_base64 TEXT NOT NULL CHECK(length(data_base64)<=349528),
 PRIMARY KEY(owner,generation,mutation_id,ordinal,part),
 FOREIGN KEY(owner,generation,mutation_id,ordinal) REFERENCES hh_v2_upload_ops(owner,generation,mutation_id,ordinal) ON DELETE CASCADE
);
