"""Shared pytest fixtures for SmartWare lostandfound tests.

Uses an isolated temporary SQLite database per test so the real
``laf_system.db`` file is never modified during test runs.
"""

from http.server import HTTPServer
import threading

import pytest

import app
import database


@pytest.fixture
def temp_db(tmp_path, monkeypatch):
    """Point database.DB_PATH to a fresh, seeded temporary SQLite database."""
    db_file = tmp_path / "test_laf.db"
    monkeypatch.setattr(database, "DB_PATH", str(db_file))
    database.init_db()
    return db_file


@pytest.fixture
def api_server(temp_db):
    """Start LafRequestHandler on an ephemeral local port for component/system tests."""
    server = HTTPServer(("127.0.0.1", 0), app.LafRequestHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield f"http://127.0.0.1:{port}"
    server.shutdown()
    server.server_close()
