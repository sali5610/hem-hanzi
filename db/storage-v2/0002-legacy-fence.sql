-- Local only. Atomic fence, including races with legacy requests.
CREATE TRIGGER IF NOT EXISTS hh_v2_block_legacy_insert BEFORE INSERT ON player_saves
WHEN EXISTS(SELECT 1 FROM hh_v2_accounts WHERE owner=NEW.owner AND state='active')
BEGIN SELECT RAISE(ABORT,'hh_v2_legacy_write_blocked'); END;
CREATE TRIGGER IF NOT EXISTS hh_v2_block_legacy_update BEFORE UPDATE ON player_saves
WHEN EXISTS(SELECT 1 FROM hh_v2_accounts WHERE owner IN (OLD.owner,NEW.owner) AND state='active')
BEGIN SELECT RAISE(ABORT,'hh_v2_legacy_write_blocked'); END;
CREATE TRIGGER IF NOT EXISTS hh_v2_block_legacy_delete BEFORE DELETE ON player_saves
WHEN EXISTS(SELECT 1 FROM hh_v2_accounts WHERE owner=OLD.owner AND state='active')
BEGIN SELECT RAISE(ABORT,'hh_v2_legacy_write_blocked'); END;
