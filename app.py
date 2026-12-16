"""Simple PEP 8 Python launcher and optional local API for lostandfound.

Usage:
    - Double-click ``index.html`` directly in your browser (no server needed).
    - Or run ``python app.py`` to open ``index.html`` directly.
    - Or run ``python app.py --serve`` to start a local SQLite API server.
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import sys
from urllib.parse import urlparse
import webbrowser

import database

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HTML_PATH = os.path.join(BASE_DIR, "index.html")
DEFAULT_PORT = 8000


class LafRequestHandler(BaseHTTPRequestHandler):
    """Minimal HTTP handler serving index.html and the SQLite JSON API."""

    def _send_json(self, payload, status_code=200):
        """Serialize a dictionary or list to JSON and send the response."""
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        """Read and parse the JSON body of an incoming request."""
        length = int(self.headers.get("Content-Length", 0))
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def do_OPTIONS(self):
        """Handle CORS preflight requests."""
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        """Serve the standalone HTML page or JSON read endpoints."""
        path = urlparse(self.path).path

        if path in ("/", "/index.html"):
            with open(HTML_PATH, "rb") as html_file:
                content = html_file.read()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
            return

        if path == "/api/health":
            self._send_json({"status": "ok", "database": "sqlite3"})
        elif path == "/api/users":
            self._send_json(database.get_all_users())
        elif path == "/api/items":
            self._send_json(database.get_all_items())
        elif path == "/api/stats":
            self._send_json(database.get_stats())
        else:
            self._send_json({"error": "Not found"}, status_code=404)

    def do_POST(self):
        """Handle JSON write endpoints backed by SQLite."""
        path = urlparse(self.path).path
        try:
            data = self._read_json()
            if path == "/api/users/register":
                user = database.register_user(data)
                self._send_json(user, status_code=201)
            elif path == "/api/users/login":
                user = database.login_user(
                    data.get("identifier", ""),
                    data.get("password", ""),
                )
                self._send_json(user)
            elif path == "/api/items":
                item = database.create_item(data)
                self._send_json(item, status_code=201)
            elif path == "/api/like":
                item = database.toggle_like(data["itemId"], data["userId"])
                self._send_json(item)
            elif path == "/api/comment":
                item = database.add_comment(
                    data["itemId"],
                    data["userId"],
                    data["text"],
                )
                self._send_json(item)
            elif path == "/api/claim":
                item = database.submit_claim(
                    data["itemId"],
                    data["claimantId"],
                    data["proofDescription"],
                    data.get("secretAnswer", ""),
                )
                self._send_json(item, status_code=201)
            elif path == "/api/claim/status":
                item = database.update_claim_status(
                    data["claimId"],
                    data["status"],
                )
                self._send_json(item)
            else:
                self._send_json({"error": "Not found"}, status_code=404)
        except ValueError as err:
            self._send_json({"error": str(err)}, status_code=400)
        except (KeyError, json.JSONDecodeError) as err:
            self._send_json({"error": f"Invalid request: {err}"}, 400)


def open_locally():
    """Open index.html directly in the browser without any web server."""
    database.init_db()
    file_url = "file:///" + HTML_PATH.replace("\\", "/")
    print("Opening standalone app directly (no server needed):", file_url)
    webbrowser.open(file_url)


def run_server(port=DEFAULT_PORT):
    """Run the optional Python stdlib HTTP server with SQLite persistence."""
    database.init_db()
    server = HTTPServer(("0.0.0.0", port), LafRequestHandler)
    print(f"lostandfound Python SQLite server running on port {port}")
    print(f"Open: http://localhost:{port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        server.server_close()


if __name__ == "__main__":
    if "--serve" in sys.argv:
        run_server()
    else:
        open_locally()
