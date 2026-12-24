import json

import pytest
from fastapi.testclient import TestClient

import app.agents.link as link
import app.agents.osint as osint
import app.main as main
from app.database import Database


@pytest.fixture
def client(tmp_path, monkeypatch):
    """The real API with a throwaway database, no Gemini key and no network."""
    monkeypatch.setattr(main, "database", Database(tmp_path / "test.db"))
    monkeypatch.setattr(main.runtime, "refresh", lambda: None)
    monkeypatch.setattr(main.runtime, "gemini", None)
    monkeypatch.setattr(link, "resolves", lambda host: None)
    monkeypatch.setattr(link, "domain_created", lambda domain: None)
    monkeypatch.setattr(link, "expand_short_link", lambda url: None)
    monkeypatch.setattr(osint, "news", lambda query, limit=5: [])
    with TestClient(main.app) as test_client:
        yield test_client


@pytest.fixture
def scan(client):
    def run(message="", language="en", files=None, **extra):
        response = client.post("/api/scan", data={"message": message, "language": language, **extra}, files=files)
        assert response.status_code == 200, response.text
        return [json.loads(line) for line in response.text.splitlines()]
    return run
