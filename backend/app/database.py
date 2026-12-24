"""SQLite storage. Tables are created and seeded on first use."""
from __future__ import annotations

import hashlib
import json
import math
import re
import sqlite3
from collections import Counter
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .schemas import Category, CategoryCount, DayCount, RecordOut, RecordPage, Stats, Verdict
from .seed_data import SEEDS

SCHEMA = """
CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fingerprint TEXT NOT NULL,
    source TEXT NOT NULL CHECK (source IN ('seed', 'scan', 'community')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    category TEXT NOT NULL,
    verdict TEXT NOT NULL CHECK (verdict IN ('SAFE', 'SUSPICIOUS', 'HIGH_RISK_SCAM')),
    risk_score INTEGER NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
    summary TEXT NOT NULL,
    indicators TEXT NOT NULL DEFAULT '[]',
    times_seen INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    UNIQUE (source, fingerprint)
);
CREATE INDEX IF NOT EXISTS idx_records_category ON records (category);
CREATE INDEX IF NOT EXISTS idx_records_created ON records (created_at);
CREATE TABLE IF NOT EXISTS scan_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    record_id INTEGER NOT NULL REFERENCES records (id) ON DELETE CASCADE,
    verdict TEXT NOT NULL,
    category TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS translations (
    language TEXT NOT NULL,
    source TEXT NOT NULL,
    text TEXT NOT NULL,
    PRIMARY KEY (language, source)
);
"""
# \w misses Indic vowel signs, so the Devanagari and Kannada blocks are listed too.
TOKEN = re.compile(r"[\w\u0900-\u097F\u0C80-\u0CFF]{2,}")
STOP_WORDS = set("the a an and or to of in is are be for on with your you we our this that it as at by from will has have if not me my".split())


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _fingerprint(text: str) -> str:
    return hashlib.sha256(" ".join(text.lower().split()).encode()).hexdigest()


def tokens(text: str) -> list[str]:
    return [word for word in TOKEN.findall(text.lower()) if word not in STOP_WORDS]


# Built-in patterns are for everyone. Everything else belongs to the visitor who made it.
MINE = "(source = 'seed' OR owner = ?)"


class Database:
    """With an owner, checks and reports of other people are never returned or used as evidence."""

    def __init__(self, path: Path, owner: str = ""):
        self.path = path
        self.owner = owner

    def for_owner(self, owner: str) -> Database:
        return Database(self.path, owner)

    def _fingerprint(self, text: str) -> str:
        return _fingerprint(f"{self.owner}\n{text}" if self.owner else text)

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        connection = sqlite3.connect(self.path, timeout=10)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        try:
            with connection:
                yield connection
        finally:
            connection.close()

    def initialise(self, reset: bool = False) -> int:
        """Create tables and add any missing seed rows. Returns how many were added."""
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.connect() as db:
            if reset:
                db.executescript("DROP TABLE IF EXISTS scan_log; DROP TABLE IF EXISTS records;")
            db.executescript(SCHEMA)
            for table in ("records", "scan_log"):  # added later, so older files may not have it
                if "owner" not in {row["name"] for row in db.execute(f"PRAGMA table_info({table})")}:
                    db.execute(f"ALTER TABLE {table} ADD COLUMN owner TEXT NOT NULL DEFAULT ''")
            before = db.execute("SELECT COUNT(*) FROM records WHERE source = 'seed'").fetchone()[0]
            db.executemany(
                """INSERT OR IGNORE INTO records
                   (fingerprint, source, title, message, category, verdict, risk_score, summary, indicators, created_at)
                   VALUES (?, 'seed', ?, ?, ?, ?, ?, ?, ?, ?)""",
                [(_fingerprint(s["message"]), s["title"], s["message"], s["category"].value, s["verdict"].value,
                  s["risk_score"], s["summary"], json.dumps(s["indicators"]), _now()) for s in SEEDS],
            )
            after = db.execute("SELECT COUNT(*) FROM records WHERE source = 'seed'").fetchone()[0]
        return after - before

    def save_scan(self, *, title: str, message: str, category: Category, verdict: Verdict,
                  risk_score: int, summary: str, indicators: list[str]) -> int:
        """Store an already anonymised scan. Repeats of the same text raise times_seen."""
        now = _now()
        with self.connect() as db:
            row = db.execute(
                """INSERT INTO records
                   (fingerprint, source, title, message, category, verdict, risk_score, summary, indicators, created_at, owner)
                   VALUES (?, 'scan', ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT (source, fingerprint) DO UPDATE SET
                     times_seen = times_seen + 1, title = excluded.title, category = excluded.category,
                     verdict = excluded.verdict, risk_score = excluded.risk_score, summary = excluded.summary,
                     indicators = excluded.indicators, created_at = excluded.created_at
                   RETURNING id""",
                (self._fingerprint(message), title, message, category.value, verdict.value, risk_score, summary,
                 json.dumps(indicators, ensure_ascii=False), now, self.owner),
            ).fetchone()
            db.execute("INSERT INTO scan_log (record_id, verdict, category, created_at, owner) VALUES (?, ?, ?, ?, ?)",
                       (row["id"], verdict.value, category.value, now, self.owner))
            return row["id"]

    def add_report(self, *, title: str, message: str, category: Category, indicators: list[str]) -> RecordOut:
        with self.connect() as db:
            row = db.execute(
                """INSERT INTO records
                   (fingerprint, source, title, message, category, verdict, risk_score, summary, indicators, created_at, owner)
                   VALUES (?, 'community', ?, ?, ?, 'SUSPICIOUS', 60, ?, ?, ?, ?)
                   ON CONFLICT (source, fingerprint) DO UPDATE SET times_seen = times_seen + 1
                   RETURNING *""",
                (self._fingerprint(message), title, message, category.value,
                 "Reported by a user. Nobody has verified it yet.", json.dumps(indicators, ensure_ascii=False), _now(), self.owner),
            ).fetchone()
            return self._record(row)

    def search(self, *, q: str = "", category: Category | None = None, verdict: Verdict | None = None,
               source: str | None = None, page: int = 1, page_size: int = 9) -> RecordPage:
        clauses, values = [MINE], [self.owner]
        for word in q.split()[:8]:
            escaped = word.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
            clauses.append("(title || ' ' || message || ' ' || category || ' ' || indicators) LIKE ? ESCAPE '\\'")
            values.append(f"%{escaped}%")
        for column, value in (("category", category and category.value), ("verdict", verdict and verdict.value), ("source", source)):
            if value:
                clauses.append(f"{column} = ?")
                values.append(value)
        where = " AND ".join(clauses)
        with self.connect() as db:
            total = db.execute(f"SELECT COUNT(*) FROM records WHERE {where}", values).fetchone()[0]
            pages = max(1, math.ceil(total / page_size))
            page = min(page, pages)
            rows = db.execute(
                f"SELECT * FROM records WHERE {where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?",
                [*values, page_size, (page - 1) * page_size],
            ).fetchall()
        return RecordPage(items=[self._record(row) for row in rows], total=total, page=page, pages=pages)

    def stats(self) -> Stats:
        with self.connect() as db:
            scans, blocked = db.execute(
                "SELECT COUNT(*), COALESCE(SUM(verdict = 'HIGH_RISK_SCAM'), 0) FROM scan_log WHERE owner = ?", (self.owner,)).fetchone()
            size, community = db.execute(
                f"SELECT COUNT(*), COALESCE(SUM(source = 'community'), 0) FROM records WHERE {MINE}", (self.owner,)).fetchone()
            rows = db.execute(
                f"""SELECT category, SUM(times_seen) AS n FROM records WHERE verdict != 'SAFE' AND {MINE}
                   AND category != 'Legitimate' GROUP BY category ORDER BY n DESC, category""", (self.owner,)).fetchall()
            verdicts = dict(db.execute("SELECT verdict, COUNT(*) FROM scan_log WHERE owner = ? GROUP BY verdict", (self.owner,)).fetchall())
            # Days are counted in Indian time.
            days = {row[0]: (row[1], row[2]) for row in db.execute(
                """SELECT date(created_at, '+330 minutes') AS day, COUNT(*), SUM(verdict = 'HIGH_RISK_SCAM')
                   FROM scan_log WHERE owner = ? GROUP BY day ORDER BY day DESC LIMIT 7""", (self.owner,)).fetchall()}
        today = (datetime.now(timezone.utc) + timedelta(minutes=330)).date()
        week = [(today - timedelta(days=n)).isoformat() for n in range(6, -1, -1)]
        counts = [CategoryCount(category=row["category"], count=row["n"]) for row in rows]
        return Stats(total_scans=scans, scams_blocked=blocked, top_threat=counts[0].category if counts else None,
                     dataset_size=size, community_reports=community, by_category=counts,
                     by_verdict={v: verdicts.get(v.value, 0) for v in Verdict},
                     last_days=[DayCount(day=d, total=days.get(d, (0, 0))[0], high_risk=days.get(d, (0, 0))[1]) for d in week])

    def get_translations(self, language: str, texts: list[str]) -> dict[str, str]:
        with self.connect() as db:
            marks = ",".join("?" * len(texts))
            return dict(db.execute(f"SELECT source, text FROM translations WHERE language = ? AND source IN ({marks})",
                                   [language, *texts]).fetchall())

    def save_translations(self, language: str, pairs: dict[str, str]) -> None:
        with self.connect() as db:
            db.executemany("INSERT OR REPLACE INTO translations (language, source, text) VALUES (?, ?, ?)",
                           [(language, source, text) for source, text in pairs.items()])

    def similar(self, text: str, limit: int = 2, threshold: float = 0.22) -> list[tuple[RecordOut, float]]:
        """Closest known patterns by TF-IDF cosine similarity.

        Past scans are left out on purpose: the app must not treat its own guesses as proof.
        """
        query = Counter(tokens(text))
        if len(query) < 4:
            return []
        with self.connect() as db:
            rows = db.execute(
                f"SELECT * FROM records WHERE source IN ('seed', 'community') AND {MINE} ORDER BY id DESC LIMIT 2000", (self.owner,)).fetchall()
        documents = [Counter(tokens(row["message"])) for row in rows]
        frequency = Counter(word for document in documents for word in document)
        size = len(documents) + 1

        def vector(counts: Counter[str]) -> dict[str, float]:
            return {w: (1 + math.log(n)) * math.log(1 + size / (1 + frequency[w])) for w, n in counts.items()}

        def norm(v: dict[str, float]) -> float:
            return math.sqrt(sum(x * x for x in v.values())) or 1.0

        target = vector(query)
        target_norm = norm(target)
        scored = []
        for row, document in zip(rows, documents):
            other = vector(document)
            score = sum(x * other.get(w, 0.0) for w, x in target.items()) / (target_norm * norm(other))
            if score >= threshold:
                scored.append((self._record(row), score))
        return sorted(scored, key=lambda pair: pair[1], reverse=True)[:limit]

    @staticmethod
    def _record(row: sqlite3.Row) -> RecordOut:
        data = {key: row[key] for key in row.keys() if key not in ("fingerprint", "owner")}
        data["indicators"] = json.loads(data["indicators"])
        return RecordOut(**data)
