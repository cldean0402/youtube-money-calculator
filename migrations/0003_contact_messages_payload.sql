-- Contact messages are stored as (id "msg_"+16hex, path, payload JSON, created_at);
-- carry the old column-shaped rows over so no message is lost.
CREATE TABLE shipsite_contact_messages_new (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
INSERT INTO shipsite_contact_messages_new (id, path, payload, created_at)
SELECT 'msg_' || substr(hex(randomblob(8)), 1, 16),
       '/',
       json_object('name', name, 'email', email, 'message', message),
       created_at
FROM shipsite_contact_messages;
DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_new RENAME TO shipsite_contact_messages;
