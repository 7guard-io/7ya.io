-- Apply only to an authorized private D1 database; never to an unrelated database.
CREATE TABLE IF NOT EXISTS telegram_update_receipts (update_id INTEGER PRIMARY KEY, received_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS telegram_update_receipts_received_at ON telegram_update_receipts(received_at);
