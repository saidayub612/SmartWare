"""Simple SQLite database layer for the UKH lostandfound application.

Uses only the Python standard library (sqlite3, hashlib, os, time).
Follows PEP 8 style guidelines throughout.
"""

from datetime import datetime
import hashlib
import os
import random
import sqlite3
import time

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "laf_system.db")

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    student_id TEXT UNIQUE,
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT,
    hashed_student_id TEXT,
    role TEXT,
    bio TEXT,
    avatar TEXT,
    reward_points INTEGER DEFAULT 0,
    found_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    tag_id TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    item_date TEXT NOT NULL,
    item_time TEXT NOT NULL,
    photo_url TEXT,
    author_id TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    secret_question TEXT,
    secret_answer TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS claims (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    claimant_id TEXT NOT NULL,
    proof_description TEXT NOT NULL,
    secret_answer TEXT,
    proof_photo TEXT,
    status TEXT DEFAULT 'pending',
    admin_note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id),
    FOREIGN KEY (claimant_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS likes (
    item_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (item_id, user_id),
    FOREIGN KEY (item_id) REFERENCES items(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS saves (
    item_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (item_id, user_id),
    FOREIGN KEY (item_id) REFERENCES items(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS chats (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    user1_id TEXT NOT NULL,
    user2_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id),
    FOREIGN KEY (user1_id) REFERENCES users(id),
    FOREIGN KEY (user2_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chat_id) REFERENCES chats(id),
    FOREIGN KEY (sender_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    item_id TEXT,
    read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (actor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    national_id TEXT,
    email TEXT,
    topic TEXT NOT NULL,
    details TEXT NOT NULL,
    status TEXT DEFAULT 'open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
"""


def hash_text(text):
    """Return a SHA-256 hex digest for a normalized text string."""
    normalized = text.strip().lower().encode("utf-8")
    return hashlib.sha256(normalized).hexdigest()


def get_connection():
    """Open and return a SQLite connection with row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Create all database tables and seed default UKH data if empty."""
    with get_connection() as conn:
        conn.executescript(SCHEMA_SQL)
        count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        if count == 0:
            seed_database(conn)


def seed_database(conn):
    """Populate initial UKH Smartware users, items, claims, and chats."""
    users = [
        (
            "user-nasik",
            "01-24-00122",
            "Nasik Fouad",
            "nasik.fouad",
            "nasik.00122@ukh.edu.krd",
            "+964 750 412 8891",
            hash_text("nasikpass123"),
            hash_text("01-24-00122"),
            "UI/UX & Documentation Lead",
            "Software Engineering '27 | CSE301 Smartware",
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb"
            "?w=150&auto=format&fit=crop&q=80",
            120,
            3,
        ),
        (
            "user-ayoub",
            "01-24-00009",
            "Ayoub Ahmed Ayoob",
            "ayoub.ahmed",
            "ayoub.00009@ukh.edu.krd",
            "+964 750 198 2234",
            hash_text("ayoubpass123"),
            hash_text("01-24-00009"),
            "Scrum Master & Architecture",
            "Computer Science senior | UKH Campus Tech",
            "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6"
            "?w=150&auto=format&fit=crop&q=80",
            240,
            6,
        ),
        (
            "user-zhima",
            "012400464",
            "Zhima Karkhi Abbas",
            "zhima.karkhi",
            "zhima.00464@ukh.edu.krd",
            "+964 750 334 5512",
            hash_text("zhimapass123"),
            hash_text("012400464"),
            "Lead Developer",
            "Building systems that help people find what matters",
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330"
            "?w=150&auto=format&fit=crop&q=80",
            180,
            4,
        ),
        (
            "user-dareen",
            "01-24-00489",
            "Dareen Ahmed",
            "dareen.shaikhah",
            "dareen.00489@ukh.edu.krd",
            "+964 750 771 9088",
            hash_text("dareenpass123"),
            hash_text("01-24-00489"),
            "Frontend & QA Lead",
            "Testing everything, losing nothing | UKH 2026",
            "https://images.unsplash.com/photo-1517841905240-472988babdf9"
            "?w=150&auto=format&fit=crop&q=80",
            95,
            2,
        ),
        (
            "user-msnaz",
            "FAC-2026-01",
            "Ms. Naz",
            "ms.naz_supervisor",
            "naz.supervisor@ukh.edu.krd",
            "+964 750 000 1200",
            hash_text("msnazpass123"),
            hash_text("FAC-2026-01"),
            "Supervisor / Security Desk Admin",
            "CSE301 Supervisor & UKH Campus Security Admin",
            "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2"
            "?w=150&auto=format&fit=crop&q=80",
            500,
            15,
        ),
    ]

    conn.executemany(
        """
        INSERT INTO users (
            id, student_id, name, username, email, phone,
            password_hash, hashed_student_id, role, bio,
            avatar, reward_points, found_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        users,
    )

    items = [
        (
            "item-1",
            "lost",
            "UKH-LAF-8921",
            "Apple AirPods Pro 2 in Forest Green Case",
            "Electronics",
            "Lost my AirPods Pro 2nd Gen during evening study session. "
            "Dark matte green case with a silver carabiner clip.",
            "UKH Main Library (2nd Floor)",
            "2026-11-20",
            "18:45",
            "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434"
            "?w=800&auto=format&fit=crop&q=80",
            "user-nasik",
            "active",
            "",
            "",
        ),
        (
            "item-2",
            "found",
            "UKH-LAF-7712",
            "Fossil Vintage Brown Leather Wallet",
            "Keys & Wallets",
            "Found this brown bifold leather wallet on the bench near "
            "Computer Lab 3. Library card visible on front slot.",
            "Computer Lab 3 (Engineering Block)",
            "2026-11-21",
            "11:15",
            "https://images.unsplash.com/photo-1627123424574-724758594e93"
            "?w=800&auto=format&fit=crop&q=80",
            "user-dareen",
            "active",
            "What card is inside the zippered bill compartment?",
            "National ID copy and initial FK",
        ),
        (
            "item-3",
            "lost",
            "UKH-LAF-9034",
            "BMW 3-Series Smart Key Fob + Gym Key",
            "Keys & Wallets",
            "Lost my car keys with a UKH lanyard and brass locker key #42 "
            "between the cafeteria and North Gate parking.",
            "Parking Lot B (North Gate)",
            "2026-11-21",
            "09:30",
            "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa"
            "?w=800&auto=format&fit=crop&q=80",
            "user-ayoub",
            "active",
            "",
            "",
        ),
        (
            "item-4",
            "found",
            "UKH-LAF-5582",
            "Casio fx-991EX ClassWiz Scientific Calculator",
            "Books & Stationery",
            "Found on table 4 in Auditorium Hall A right after the CSE301 "
            "lecture. Protective sliding cover is intact.",
            "Auditorium Hall A",
            "2026-11-20",
            "14:00",
            "https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd"
            "?w=800&auto=format&fit=crop&q=80",
            "user-zhima",
            "active",
            "What sticker or label is inside the sliding hard cover?",
            "Formula sheet sticker with initials NF",
        ),
        (
            "item-5",
            "found",
            "UKH-LAF-4419",
            "Sony WH-1000XM5 Wireless Headphones (Silver)",
            "Electronics",
            "Found inside original hard zippered case in the Student "
            "Center lounge. Kept safely with supervisor Ms. Naz.",
            "Student Center Lounge",
            "2026-11-19",
            "17:10",
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
            "?w=800&auto=format&fit=crop&q=80",
            "user-msnaz",
            "active",
            "What color is the auxiliary cable inside the case?",
            "Auxiliary cable is braided orange",
        ),
        (
            "item-6",
            "lost",
            "UKH-LAF-3310",
            "Black Nike Elemental 21L Backpack",
            "Bags & Backpacks",
            "Contains Data Structures notebook, blue pencil case, and "
            "water bottle. Misplaced after basketball practice.",
            "Sports Hall & Gymnasium",
            "2026-11-18",
            "19:00",
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62"
            "?w=800&auto=format&fit=crop&q=80",
            "user-dareen",
            "reunited",
            "",
            "",
        ),
    ]

    conn.executemany(
        """
        INSERT INTO items (
            id, type, tag_id, title, category, description, location,
            item_date, item_time, photo_url, author_id, status,
            secret_question, secret_answer
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        items,
    )

    conn.executemany(
        "INSERT OR IGNORE INTO likes (item_id, user_id) VALUES (?, ?)",
        [
            ("item-1", "user-ayoub"),
            ("item-1", "user-zhima"),
            ("item-2", "user-nasik"),
            ("item-3", "user-dareen"),
            ("item-4", "user-ayoub"),
            ("item-5", "user-nasik"),
        ],
    )

    conn.executemany(
        """
        INSERT INTO comments (id, item_id, user_id, text, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        [
            (
                "c1",
                "item-1",
                "user-ayoub",
                "Check the 2nd floor library desk; they have a lost box.",
                "2026-11-20 19:15",
            ),
            (
                "c2",
                "item-1",
                "user-zhima",
                "Boosting this post! Hope you find them soon.",
                "2026-11-20 19:40",
            ),
            (
                "c3",
                "item-2",
                "user-msnaz",
                "Please deposit at Security Desk A if unclaimed by 5 PM.",
                "2026-11-21 11:30",
            ),
        ],
    )

    conn.executemany(
        """
        INSERT INTO claims (
            id, item_id, claimant_id, proof_description, secret_answer,
            proof_photo, status, admin_note, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            (
                "claim-1",
                "item-2",
                "user-ayoub",
                "Lost my brown Fossil wallet after lab class with my gym "
                "membership card inside.",
                "National ID copy with initial FK on back",
                None,
                "pending",
                "Awaiting finder verification",
                "2026-11-21 13:30",
            ),
            (
                "claim-2",
                "item-4",
                "user-nasik",
                "Left my calculator on row 3 during Software Engineering.",
                "Formula sheet sticker with initials NF",
                None,
                "approved",
                "Proof verified! Contact info released.",
                "2026-11-20 16:00",
            ),
        ],
    )

    conn.execute(
        """
        INSERT INTO chats (id, item_id, user1_id, user2_id, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            "chat-nasik-zhima",
            "item-4",
            "user-nasik",
            "user-zhima",
            "2026-11-20 16:10",
        ),
    )

    conn.executemany(
        """
        INSERT INTO messages (id, chat_id, sender_id, text, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        [
            (
                "m1",
                "chat-nasik-zhima",
                "user-zhima",
                "Hi Nasik! Verified your formula sticker. It is yours!",
                "2026-11-20 16:30",
            ),
            (
                "m2",
                "chat-nasik-zhima",
                "user-nasik",
                "Thank you so much Zhima! Meet near the library entrance?",
                "2026-11-20 16:35",
            ),
        ],
    )

    conn.executemany(
        """
        INSERT INTO notifications (
            id, user_id, actor_id, type, message, item_id, read, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            (
                "notif-1",
                "user-nasik",
                "user-zhima",
                "claim_approved",
                "approved your claim for Casio Calculator! Chat unlocked.",
                "item-4",
                0,
                "2026-11-20 16:05",
            ),
            (
                "notif-2",
                "user-dareen",
                "user-ayoub",
                "claim_received",
                "submitted an ownership claim on your Fossil Wallet.",
                "item-2",
                0,
                "2026-11-21 13:31",
            ),
        ],
    )


def format_user(conn, row):
    """Convert a SQLite user row into a clean dictionary."""
    saves = conn.execute(
        "SELECT item_id FROM saves WHERE user_id = ?",
        (row["id"],),
    ).fetchall()
    return {
        "id": row["id"],
        "studentId": row["student_id"],
        "name": row["name"],
        "username": row["username"],
        "email": row["email"],
        "phone": row["phone"] or "",
        "role": row["role"] or "UKH Student",
        "bio": row["bio"] or "",
        "avatar": row["avatar"] or "",
        "rewardPoints": row["reward_points"] or 0,
        "foundCount": row["found_count"] or 0,
        "hashedId": row["hashed_student_id"] or "",
        "savedItemIds": [s["item_id"] for s in saves],
    }


def get_all_users():
    """Return all registered users from SQLite."""
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM users ORDER BY created_at DESC"
        ).fetchall()
        return [format_user(conn, row) for row in rows]


def register_user(data):
    """Register a new student account in SQLite with SHA-256 hashing."""
    student_id = (data.get("studentId") or "").strip()
    name = (data.get("name") or "").strip()
    username = (data.get("username") or "").lstrip("@").strip().lower()
    email = (data.get("email") or "").strip()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or "password123"
    role = data.get("role") or "UKH Student"
    bio = data.get("bio") or "Student at University of Kurdistan Hewler"

    if not student_id or not name or not username or not email:
        raise ValueError("Student ID, name, username, and email are required.")

    user_id = f"user-{int(time.time() * 1000)}"
    hashed_id = hash_text(student_id)
    password_hash = hash_text(password)
    avatar = (
        "https://api.dicebear.com/7.x/initials/svg?seed="
        f"{name.replace(' ', '%20')}&backgroundColor=00d2ff,0070f3"
    )

    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE student_id = ? "
            "OR LOWER(username) = ?",
            (student_id, username),
        ).fetchone()
        if existing:
            raise ValueError("Student ID or username already exists.")

        conn.execute(
            """
            INSERT INTO users (
                id, student_id, name, username, email, phone,
                password_hash, hashed_student_id, role, bio,
                avatar, reward_points, found_count
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 15, 0)
            """,
            (
                user_id,
                student_id,
                name,
                username,
                email,
                phone,
                password_hash,
                hashed_id,
                role,
                bio,
                avatar,
            ),
        )
        row = conn.execute(
            "SELECT * FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        return format_user(conn, row)


def login_user(identifier, password=""):
    """Authenticate an existing user by username, student ID, or email."""
    clean = (identifier or "").strip().lower().lstrip("@")
    if not clean:
        raise ValueError("Enter a username, student ID, or email.")

    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT * FROM users
            WHERE LOWER(username) = ?
               OR LOWER(student_id) = ?
               OR LOWER(email) = ?
            """,
            (clean, clean, clean),
        ).fetchone()
        if not row:
            raise ValueError("No account found with those details.")

        if password and row["password_hash"]:
            if row["password_hash"] not in (hash_text(password), password):
                raise ValueError("Incorrect password.")

        return format_user(conn, row)


def format_item(conn, row):
    """Build a complete item dictionary with author, comments, and claims."""
    author = conn.execute(
        "SELECT * FROM users WHERE id = ?",
        (row["author_id"],),
    ).fetchone()
    likes = [
        r["user_id"]
        for r in conn.execute(
            "SELECT user_id FROM likes WHERE item_id = ?",
            (row["id"],),
        ).fetchall()
    ]
    comment_rows = conn.execute(
        """
        SELECT c.id, c.text, c.created_at, u.id AS uid, u.name,
               u.username, u.avatar
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.item_id = ?
        ORDER BY c.created_at ASC
        """,
        (row["id"],),
    ).fetchall()
    claim_rows = conn.execute(
        """
        SELECT cl.*, u.name, u.username, u.avatar, u.phone
        FROM claims cl
        JOIN users u ON cl.claimant_id = u.id
        WHERE cl.item_id = ?
        ORDER BY cl.created_at DESC
        """,
        (row["id"],),
    ).fetchall()

    return {
        "id": row["id"],
        "type": row["type"],
        "tagID": row["tag_id"],
        "title": row["title"],
        "category": row["category"],
        "description": row["description"],
        "location": row["location"],
        "date": row["item_date"],
        "time": row["item_time"],
        "photo": row["photo_url"] or "",
        "status": row["status"],
        "secretQuestion": row["secret_question"] or "",
        "secretAnswer": row["secret_answer"] or "",
        "likes": len(likes),
        "likedBy": likes,
        "author": {
            "id": author["id"],
            "name": author["name"],
            "username": author["username"],
            "avatar": author["avatar"],
            "role": author["role"],
            "phone": author["phone"],
        },
        "comments": [
            {
                "id": c["id"],
                "text": c["text"],
                "timeAgo": c["created_at"],
                "user": {
                    "id": c["uid"],
                    "name": c["name"],
                    "username": c["username"],
                    "avatar": c["avatar"],
                },
            }
            for c in comment_rows
        ],
        "claims": [
            {
                "id": cl["id"],
                "proofDescription": cl["proof_description"],
                "secretAnswer": cl["secret_answer"] or "",
                "status": cl["status"],
                "adminNote": cl["admin_note"] or "",
                "createdAt": cl["created_at"],
                "claimant": {
                    "id": cl["claimant_id"],
                    "name": cl["name"],
                    "username": cl["username"],
                    "avatar": cl["avatar"],
                    "phone": cl["phone"],
                },
            }
            for cl in claim_rows
        ],
    }


def get_all_items():
    """Return all lost and found items ordered newest first."""
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM items ORDER BY created_at DESC"
        ).fetchall()
        return [format_item(conn, row) for row in rows]


def create_item(data):
    """Create a new lost or found item report with a unique UKH tag."""
    item_id = f"item-{int(time.time() * 1000)}"
    tag_id = f"UKH-LAF-{random.randint(1000, 9999)}"
    now = datetime.now()
    item_date = data.get("date") or now.strftime("%Y-%m-%d")
    item_time = data.get("time") or now.strftime("%H:%M")

    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO items (
                id, type, tag_id, title, category, description, location,
                item_date, item_time, photo_url, author_id, status,
                secret_question, secret_answer
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
            """,
            (
                item_id,
                data.get("type", "lost"),
                tag_id,
                data["title"].strip(),
                data.get("category", "Electronics"),
                data["description"].strip(),
                data.get("location", "UKH Main Library (2nd Floor)"),
                item_date,
                item_time,
                data.get("photo", ""),
                data["authorId"],
                data.get("secretQuestion", ""),
                data.get("secretAnswer", ""),
            ),
        )
        row = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,),
        ).fetchone()
        return format_item(conn, row)


def toggle_like(item_id, user_id):
    """Toggle a boost/like on an item and return the updated item."""
    with get_connection() as conn:
        exists = conn.execute(
            "SELECT 1 FROM likes WHERE item_id = ? AND user_id = ?",
            (item_id, user_id),
        ).fetchone()
        if exists:
            conn.execute(
                "DELETE FROM likes WHERE item_id = ? AND user_id = ?",
                (item_id, user_id),
            )
        else:
            conn.execute(
                "INSERT INTO likes (item_id, user_id) VALUES (?, ?)",
                (item_id, user_id),
            )
        row = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,),
        ).fetchone()
        return format_item(conn, row)


def add_comment(item_id, user_id, text):
    """Add a sighting comment to an item and return the updated item."""
    comment_id = f"c-{int(time.time() * 1000)}"
    with get_connection() as conn:
        conn.execute(
            "INSERT INTO comments (id, item_id, user_id, text) "
            "VALUES (?, ?, ?, ?)",
            (comment_id, item_id, user_id, text.strip()),
        )
        row = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,),
        ).fetchone()
        return format_item(conn, row)


def submit_claim(item_id, claimant_id, proof_desc, secret_answer=""):
    """Submit an ownership verification claim for a found item."""
    claim_id = f"claim-{int(time.time() * 1000)}"
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO claims (
                id, item_id, claimant_id, proof_description,
                secret_answer, status, admin_note
            ) VALUES (?, ?, ?, ?, ?, 'pending', 'Awaiting verification')
            """,
            (claim_id, item_id, claimant_id, proof_desc, secret_answer),
        )
        row = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,),
        ).fetchone()
        return format_item(conn, row)


def update_claim_status(claim_id, status):
    """Approve or reject a claim, rewarding karma on approval."""
    with get_connection() as conn:
        claim = conn.execute(
            "SELECT * FROM claims WHERE id = ?",
            (claim_id,),
        ).fetchone()
        if not claim:
            raise ValueError("Claim not found.")

        note = (
            "Proof verified! Direct chat unlocked."
            if status == "approved"
            else "Claim rejected by finder."
        )
        conn.execute(
            "UPDATE claims SET status = ?, admin_note = ? WHERE id = ?",
            (status, note, claim_id),
        )

        if status == "approved":
            item = conn.execute(
                "SELECT * FROM items WHERE id = ?",
                (claim["item_id"],),
            ).fetchone()
            conn.execute(
                "UPDATE items SET status = 'reunited' WHERE id = ?",
                (claim["item_id"],),
            )
            conn.execute(
                "UPDATE users SET reward_points = reward_points + 50, "
                "found_count = found_count + 1 WHERE id = ?",
                (item["author_id"],),
            )
            chat_id = f"chat-{claim['item_id']}-{claim['claimant_id']}"
            conn.execute(
                """
                INSERT OR IGNORE INTO chats (id, item_id, user1_id, user2_id)
                VALUES (?, ?, ?, ?)
                """,
                (chat_id, claim["item_id"], item["author_id"],
                 claim["claimant_id"]),
            )

        row = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (claim["item_id"],),
        ).fetchone()
        return format_item(conn, row)


def get_stats():
    """Return summary metrics for lost, found, and reunited items."""
    with get_connection() as conn:
        lost = conn.execute(
            "SELECT COUNT(*) FROM items "
            "WHERE type = 'lost' AND status != 'reunited'"
        ).fetchone()[0]
        found = conn.execute(
            "SELECT COUNT(*) FROM items "
            "WHERE type = 'found' AND status != 'reunited'"
        ).fetchone()[0]
        reunited = conn.execute(
            "SELECT COUNT(*) FROM items WHERE status = 'reunited'"
        ).fetchone()[0]
        users = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        return {
            "lostCount": lost,
            "foundCount": found,
            "reunitedCount": reunited,
            "totalUsers": users,
        }


if __name__ == "__main__":
    init_db()
    print("SQLite database ready:", DB_PATH)
    print("Stats:", get_stats())
