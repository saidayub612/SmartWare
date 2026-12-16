"""Unit tests for database.py using black-box partitions, boundaries, and guidelines.

Covers:
- US-01 Account registration & login (partitions, boundaries, duplicates, errors)
- US-02 Lost/Found item creation & tagging
- US-03 Likes (toggle twice), comments (empty/huge), claims & status transitions
- US-04 Statistics calculation
"""

import re
import sqlite3

import pytest

import database


# ---------------------------------------------------------------------------
# hash_text unit tests
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("raw, expected_same_as", [
    ("01-24-00122", "01-24-00122"),          # UT-01 normal input
    ("  01-24-00122  ", "01-24-00122"),      # UT-02 boundary: leading/trailing spaces
    ("ABC-123", "abc-123"),                  # UT-03 partition: uppercase normalized
    ("", ""),                                # UT-04 guideline: empty string
])
def test_hash_text_normalizes_and_hashes(raw, expected_same_as):
    """Verify hash_text returns a deterministic 64-char SHA-256 hex digest."""
    digest = database.hash_text(raw)
    assert len(digest) == 64
    assert digest == database.hash_text(expected_same_as)


def test_hash_text_none_raises_attribute_error():
    """Guideline: None input should raise an explicit error."""
    with pytest.raises(AttributeError):
        database.hash_text(None)


# ---------------------------------------------------------------------------
# US-01: register_user unit tests
# ---------------------------------------------------------------------------


def test_register_user_valid_creates_account(temp_db):
    """UT-05 (US-01): Valid registration stores user and awards 15 starter points."""
    payload = {
        "studentId": "01-25-00999",
        "name": "Lana Azad",
        "username": "@Lana.Azad",
        "email": "lana.00999@ukh.edu.krd",
        "password": "secret12345",
    }

    user = database.register_user(payload)

    assert user["studentId"] == "01-25-00999"
    assert user["username"] == "lana.azad"  # @ stripped and lowercased
    assert user["rewardPoints"] == 15
    assert user["foundCount"] == 0
    assert user["hashedId"] == database.hash_text("01-25-00999")


@pytest.mark.parametrize("missing_field", [
    "studentId",  # UT-06 missing studentId
    "name",       # UT-07 missing name
    "username",   # UT-08 missing username
    "email",      # UT-09 missing email
])
def test_register_user_missing_required_field_rejected(temp_db, missing_field):
    """Each invalid test breaks one required field at a time."""
    payload = {
        "studentId": "01-25-00999",
        "name": "Lana Azad",
        "username": "lana.azad",
        "email": "lana@ukh.edu.krd",
    }
    payload[missing_field] = "   "  # whitespace-only boundary

    with pytest.raises(ValueError, match="required"):
        database.register_user(payload)


@pytest.mark.parametrize("dup_field, dup_value", [
    ("studentId", "01-24-00122"),    # UT-10 duplicate seeded studentId
    ("username", "nasik.fouad"),     # UT-11 duplicate seeded username
    ("username", "@NASIK.FOUAD"),    # UT-12 duplicate username with @ and caps
])
def test_register_user_duplicate_rejected(temp_db, dup_field, dup_value):
    """Guideline: Registering an already taken student ID or username must fail."""
    payload = {
        "studentId": "01-25-00888",
        "name": "New Student",
        "username": "new.student",
        "email": "new.student@ukh.edu.krd",
    }
    payload[dup_field] = dup_value

    with pytest.raises(ValueError, match="already exists"):
        database.register_user(payload)


# ---------------------------------------------------------------------------
# US-01: login_user unit tests
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("identifier", [
    "nasik.fouad",              # UT-13 partition: username
    " @NASIK.FOUAD ",           # UT-14 boundary: @ prefix, uppercase, spaces
    "01-24-00122",              # UT-15 partition: student ID
    "nasik.00122@ukh.edu.krd",  # UT-16 partition: email
])
def test_login_user_valid_identifiers(temp_db, identifier):
    """Verify login works across all three supported identifier partitions."""
    user = database.login_user(identifier, "nasikpass123")
    assert user["id"] == "user-nasik"


@pytest.mark.parametrize("identifier, password, error_match", [
    ("", "nasikpass123", "Enter a username"),            # UT-17 guideline: empty
    ("   ", "nasikpass123", "Enter a username"),         # UT-18 guideline: whitespace
    (None, "nasikpass123", "Enter a username"),          # UT-19 guideline: None
    ("nobody@ukh.edu.krd", "nasikpass123", "No account"),# UT-20 partition: unknown user
    ("nasik.fouad", "wrongpass", "Incorrect password"),  # UT-21 partition: wrong password
])
def test_login_user_invalid_inputs_rejected(temp_db, identifier, password, error_match):
    """Error tests for invalid identifiers and wrong passwords."""
    with pytest.raises(ValueError, match=error_match):
        database.login_user(identifier, password)


# ---------------------------------------------------------------------------
# US-02: create_item unit tests
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("item_type", ["lost", "found"])
def test_create_item_valid_lost_and_found(temp_db, item_type):
    """UT-22/23 (US-02): Creating a lost or found item generates a valid UKH tag."""
    item = database.create_item({
        "type": item_type,
        "title": "  Silver MacBook Air  ",
        "category": "Electronics",
        "description": "  Left in Lab 204  ",
        "location": "Main Building",
        "authorId": "user-nasik",
    })

    assert item["type"] == item_type
    assert item["title"] == "Silver MacBook Air"
    assert item["description"] == "Left in Lab 204"
    assert item["status"] == "active"
    assert re.match(r"^UKH-LAF-\d{4}$", item["tagID"])


def test_create_item_unknown_author_raises_integrity_error(temp_db):
    """UT-24: Foreign key constraint rejects non-existent authorId."""
    with pytest.raises(sqlite3.IntegrityError):
        database.create_item({
            "type": "lost",
            "title": "Keys",
            "description": "Blue keychain",
            "authorId": "user-does-not-exist",
        })


# ---------------------------------------------------------------------------
# US-03: toggle_like, add_comment, submit_claim, update_claim_status
# ---------------------------------------------------------------------------


def test_toggle_like_twice_adds_then_removes(temp_db):
    """UT-25 (Guideline: 'What if I do it twice?'): Like toggles on then off."""
    item = database.create_item({
        "type": "found",
        "title": "USB Drive",
        "description": "Black 64GB SanDisk",
        "authorId": "user-dareen",
    })
    assert item["likes"] == 0

    liked = database.toggle_like(item["id"], "user-ayoub")
    assert liked["likes"] == 1
    assert "user-ayoub" in liked["likedBy"]

    unliked = database.toggle_like(item["id"], "user-ayoub")
    assert unliked["likes"] == 0
    assert "user-ayoub" not in unliked["likedBy"]


def test_add_comment_normal_and_huge_text(temp_db):
    """UT-26 (Guideline: 'What if it's huge?'): Long comment does not crash."""
    huge_text = "x" * 5000
    updated = database.add_comment("item-2", "user-nasik", f"  {huge_text}  ")
    assert updated["comments"][-1]["text"] == huge_text


def test_update_claim_status_approved_updates_item_karma_and_chat(temp_db):
    """UT-27 (US-03): Approving claim-1 reunites item-2 and rewards finder (+50)."""
    users_before = {u["id"]: u for u in database.get_all_users()}
    dareen_before = users_before["user-dareen"]

    updated_item = database.update_claim_status("claim-1", "approved")

    assert updated_item["status"] == "reunited"
    assert updated_item["claims"][0]["status"] == "approved"

    users_after = {u["id"]: u for u in database.get_all_users()}
    dareen_after = users_after["user-dareen"]
    assert dareen_after["rewardPoints"] == dareen_before["rewardPoints"] + 50
    assert dareen_after["foundCount"] == dareen_before["foundCount"] + 1


def test_update_claim_status_rejected_keeps_item_active(temp_db):
    """UT-28 (US-03): Rejecting claim-1 leaves item-2 active and no karma added."""
    users_before = {u["id"]: u for u in database.get_all_users()}
    dareen_before = users_before["user-dareen"]

    updated_item = database.update_claim_status("claim-1", "rejected")

    assert updated_item["status"] == "active"
    assert updated_item["claims"][0]["status"] == "rejected"

    users_after = {u["id"]: u for u in database.get_all_users()}
    assert users_after["user-dareen"]["rewardPoints"] == dareen_before["rewardPoints"]


def test_update_claim_status_unknown_id_raises_value_error(temp_db):
    """UT-29 (Error test): Unknown claim ID raises ValueError."""
    with pytest.raises(ValueError, match="Claim not found"):
        database.update_claim_status("claim-does-not-exist", "approved")


# ---------------------------------------------------------------------------
# US-04: get_stats unit test
# ---------------------------------------------------------------------------


def test_get_stats_reflects_seeded_and_new_items(temp_db):
    """UT-30: Stats count active lost/found items, reunited items, and users."""
    initial = database.get_stats()
    assert initial["totalUsers"] == 5
    assert initial["reunitedCount"] >= 1

    database.create_item({
        "type": "lost",
        "title": "Water Bottle",
        "description": "Cyan insulated bottle",
        "authorId": "user-nasik",
    })
    after = database.get_stats()
    assert after["lostCount"] == initial["lostCount"] + 1
