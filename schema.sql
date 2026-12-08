CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
);

INSERT INTO tickets (title, status)
VALUES ('Unable to access dashboard', 'open');