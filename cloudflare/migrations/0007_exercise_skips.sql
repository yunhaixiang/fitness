-- One whole-session skip per date and exercise type. Private records only.
CREATE TABLE IF NOT EXISTS exercise_skips (
  date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date >= '2020-01-01' AND date(date, '+0 days') IS NOT NULL AND date(date, '+0 days') = date),
  kind TEXT NOT NULL CHECK (kind IN ('strength', 'cardio')),
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 300),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (date, kind)
);
