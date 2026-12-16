# lostandfound — Simple Python (PEP 8) + Standalone Local HTML

> **University of Kurdistan Hewler (UKH)** • CSE301 Team Smartware  
> **Theme**: Neon Black (`#000000`) & Neon Blue / Electric Cyan (`#00d2ff`)  
> **Zero Setup**: Just double-click `index.html` to open locally — **no local hosting or `npm` required!**

---

## How to Open Immediately (No Server Needed)

1. Double-click **`index.html`** in your folder.
2. It opens straight in Chrome, Edge, or Safari (`file:///.../index.html`) with all features working locally:
   - Mobile-first Neon Black & Neon Blue UI (with optional iPhone frame / laptop view toggle)
   - UKH Campus Live Radar building filter
   - Lost & Found feed with double-tap cyan heart burst & card-flip laser tag barcode (`#UKH-LAF-XXXX`)
   - Report Lost/Found items with photo upload & anti-fraud secret question (Risk R8)
   - Ownership proof claim submission, finder approval, and unlocked direct chat
   - Create Account / Sign In with SHA-256 Student ID hashing (saved locally in browser storage)
   - Campus Security Help Desk (US-01)

---

## Simple PEP 8 Python Modules (Standard Library Only)

No `pip install` or third-party packages are needed — everything uses Python's built-in standard library (`sqlite3`, `hashlib`, `http.server`, `webbrowser`).

| File | Purpose |
| :--- | :--- |
| `index.html` | Standalone Neon Black & Neon Blue web app — double-click to open locally |
| `database.py` | Clean PEP 8 SQLite database & seed layer (`laf_system.db`) |
| `app.py` | Simple PEP 8 Python launcher & optional SQLite API server |
| `laf_system.db` | Persistent SQLite database with UKH Smartware seed data |

### Optional Python Commands

```bash
# Open index.html directly in your browser (no server)
python app.py

# Initialize or inspect the SQLite database
python database.py

# Optional: start the built-in Python SQLite API server on port 8000
python app.py --serve
```
