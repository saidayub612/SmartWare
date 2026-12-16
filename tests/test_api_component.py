"""Component tests for the LafRequestHandler HTTP API + SQLite interface.

Tests the contract between app.py (HTTP/JSON layer) and database.py:
- GET endpoints (/, /index.html, /api/health, /api/users, /api/items, /api/stats)
- POST endpoints and error handling (400 on bad payload / ValueError, 404 on unknown)
"""

import json
from urllib.error import HTTPError
from urllib.request import Request, urlopen

import pytest


def _request(base_url, path, method="GET", payload=None, raw_body=None):
    """Send an HTTP request and return (status_code, parsed_json_or_text)."""
    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    elif raw_body is not None:
        data = raw_body.encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = Request(f"{base_url}{path}", data=data, headers=headers, method=method)
    try:
        with urlopen(req) as resp:
            body = resp.read().decode("utf-8")
            ctype = resp.headers.get("Content-Type", "")
            parsed = json.loads(body) if "application/json" in ctype else body
            return resp.status, parsed
    except HTTPError as err:
        body = err.read().decode("utf-8")
        try:
            return err.code, json.loads(body)
        except json.JSONDecodeError:
            return err.code, body


# ---------------------------------------------------------------------------
# GET endpoint component tests
# ---------------------------------------------------------------------------


def test_get_health_returns_ok(api_server):
    """CT-01: Health endpoint reports ok and sqlite3."""
    status, data = _request(api_server, "/api/health")
    assert status == 200
    assert data == {"status": "ok", "database": "sqlite3"}


@pytest.mark.parametrize("path", ["/", "/index.html"])
def test_get_html_serves_standalone_page(api_server, path):
    """CT-02/03: Root and /index.html serve HTML content."""
    status, body = _request(api_server, path)
    assert status == 200
    assert "<html" in body.lower()


@pytest.mark.parametrize("path", ["/api/users", "/api/items", "/api/stats"])
def test_get_json_endpoints_return_200(api_server, path):
    """CT-04..06: Read endpoints return 200 and non-empty JSON."""
    status, data = _request(api_server, path)
    assert status == 200
    assert data


def test_unknown_routes_return_404(api_server):
    """CT-07/08: Unknown GET and POST routes return 404."""
    get_status, get_data = _request(api_server, "/api/does-not-exist")
    post_status, post_data = _request(
        api_server, "/api/does-not-exist", method="POST", payload={}
    )
    assert get_status == 404
    assert get_data["error"] == "Not found"
    assert post_status == 404
    assert post_data["error"] == "Not found"


# ---------------------------------------------------------------------------
# POST interface & error-handling component tests
# ---------------------------------------------------------------------------


def test_post_malformed_json_returns_400(api_server):
    """CT-09 (Interface misuse): Malformed JSON body returns HTTP 400."""
    status, data = _request(
        api_server, "/api/items", method="POST", raw_body="{not valid json"
    )
    assert status == 400
    assert data.get("error")


@pytest.mark.parametrize("path, payload", [
    ("/api/users/register", {"studentId": "01-25-11111"}),  # CT-10 missing fields
    ("/api/users/login", {"identifier": ""}),               # CT-11 empty identifier
    ("/api/items", {"title": "Missing description"}),       # CT-12 missing KeyError
    ("/api/like", {"itemId": "item-1"}),                    # CT-13 missing userId
    ("/api/comment", {"itemId": "item-1", "userId": "user-nasik"}),  # CT-14 missing text
    ("/api/claim", {"itemId": "item-1"}),                   # CT-15 missing claimantId
    ("/api/claim/status", {"claimId": "bad", "status": "approved"}),  # CT-16 unknown claim
])
def test_post_invalid_interface_payloads_return_400(api_server, path, payload):
    """Interface error tests: missing/invalid parameters return 400 cleanly."""
    status, data = _request(api_server, path, method="POST", payload=payload)
    assert status == 400
    assert "error" in data
