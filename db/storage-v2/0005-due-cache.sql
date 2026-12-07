-- Derived cache only. Local tests; not in production migration journal.
CREATE TABLE IF NOT EXISTS hh_v2_due_meta (
 owner TEXT NOT NULL, generation TEXT NOT NULL, epoch TEXT NOT NULL,
 algorithm TEXT NOT NULL, PRIMARY KEY(owner,generation),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_accounts(owner,generation) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_due_dirty (
 owner TEXT NOT NULL, generation TEXT NOT NULL, card_id TEXT NOT NULL,
 PRIMARY KEY(owner,generation,card_id),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_due_meta(owner,generation) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS hh_v2_due_cache (
 owner TEXT NOT NULL, generation TEXT NOT NULL, card_id TEXT NOT NULL,
 skill TEXT NOT NULL, due_at INTEGER NOT NULL, state_json TEXT NOT NULL,
 conflict INTEGER NOT NULL CHECK(conflict IN (0,1)),
 PRIMARY KEY(owner,generation,card_id,skill),
 FOREIGN KEY(owner,generation) REFERENCES hh_v2_due_meta(owner,generation) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS hh_v2_due_cache_order ON hh_v2_due_cache(owner,generation,due_at,card_id,skill);
CREATE TRIGGER IF NOT EXISTS hh_v2_due_on_insert AFTER INSERT ON hh_v2_records
WHEN NEW.card_id IS NOT NULL AND EXISTS(SELECT 1 FROM hh_v2_due_meta WHERE owner=NEW.owner AND generation=NEW.generation)
BEGIN
 INSERT OR IGNORE INTO hh_v2_due_dirty VALUES(NEW.owner,NEW.generation,NEW.card_id);
 DELETE FROM hh_v2_due_cache WHERE owner=NEW.owner AND generation=NEW.generation AND card_id=NEW.card_id;
END;
CREATE TRIGGER IF NOT EXISTS hh_v2_due_on_delete AFTER DELETE ON hh_v2_records
WHEN OLD.card_id IS NOT NULL AND EXISTS(SELECT 1 FROM hh_v2_due_meta WHERE owner=OLD.owner AND generation=OLD.generation)
BEGIN
 INSERT OR IGNORE INTO hh_v2_due_dirty VALUES(OLD.owner,OLD.generation,OLD.card_id);
 DELETE FROM hh_v2_due_cache WHERE owner=OLD.owner AND generation=OLD.generation AND card_id=OLD.card_id;
END;
CREATE TRIGGER IF NOT EXISTS hh_v2_due_on_update AFTER UPDATE ON hh_v2_records
BEGIN
 INSERT OR IGNORE INTO hh_v2_due_dirty SELECT OLD.owner,OLD.generation,OLD.card_id WHERE OLD.card_id IS NOT NULL AND EXISTS(SELECT 1 FROM hh_v2_due_meta WHERE owner=OLD.owner AND generation=OLD.generation);
 INSERT OR IGNORE INTO hh_v2_due_dirty SELECT NEW.owner,NEW.generation,NEW.card_id WHERE NEW.card_id IS NOT NULL AND EXISTS(SELECT 1 FROM hh_v2_due_meta WHERE owner=NEW.owner AND generation=NEW.generation);
 DELETE FROM hh_v2_due_cache WHERE (owner=OLD.owner AND generation=OLD.generation AND card_id=OLD.card_id) OR (owner=NEW.owner AND generation=NEW.generation AND card_id=NEW.card_id);
END;
CREATE TRIGGER IF NOT EXISTS hh_v2_due_on_epoch AFTER UPDATE OF reset_epoch ON hh_v2_accounts
WHEN OLD.reset_epoch<>NEW.reset_epoch
BEGIN
 DELETE FROM hh_v2_due_meta WHERE owner=OLD.owner AND generation=OLD.generation;
END;
