"""System (use-case) tests exercising full end-to-end flows via the HTTP API.

Follows Week 10 use-case-based testing:
register -> login -> report found item -> like & comment -> submit claim ->
approve claim -> verify reunited state, karma points, and campus stats.
"""

from tests.test_api_component import _request


def test_full_lost_and_found_reunion_use_case(api_server):
    """ST-01: End-to-end finder-to-owner reunion flow across all components."""
    # 1. Record baseline stats
    status, stats_before = _request(api_server, "/api/stats")
    assert status == 200

    # 2. Register a finder and a claimant
    status, finder = _request(
        api_server,
        "/api/users/register",
        method="POST",
        payload={
            "studentId": "01-26-00101",
            "name": "Finder Sara",
            "username": "sara.finder",
            "email": "sara.00101@ukh.edu.krd",
            "password": "finderpass1",
        },
    )
    assert status == 201

    status, claimant = _request(
        api_server,
        "/api/users/register",
        method="POST",
        payload={
            "studentId": "01-26-00102",
            "name": "Owner Ali",
            "username": "ali.owner",
            "email": "ali.00102@ukh.edu.krd",
            "password": "ownerpass1",
        },
    )
    assert status == 201

    # 3. Finder logs in
    status, logged_in = _request(
        api_server,
        "/api/users/login",
        method="POST",
        payload={"identifier": "sara.finder", "password": "finderpass1"},
    )
    assert status == 200
    assert logged_in["id"] == finder["id"]

    # 4. Finder reports a found item
    status, item = _request(
        api_server,
        "/api/items",
        method="POST",
        payload={
            "type": "found",
            "title": "Blue UKH Student ID Card",
            "category": "ID Cards",
            "description": "Found near Cafeteria entrance",
            "location": "UKH Cafeteria",
            "authorId": finder["id"],
            "secretQuestion": "What is the last 3 digits of the ID?",
            "secretAnswer": "102",
        },
    )
    assert status == 201
    assert item["status"] == "active"

    # 5. Claimant likes and comments on the item
    status, liked = _request(
        api_server,
        "/api/like",
        method="POST",
        payload={"itemId": item["id"], "userId": claimant["id"]},
    )
    assert status == 200
    assert liked["likes"] == 1

    status, commented = _request(
        api_server,
        "/api/comment",
        method="POST",
        payload={
            "itemId": item["id"],
            "userId": claimant["id"],
            "text": "That looks like my ID!",
        },
    )
    assert status == 200
    assert len(commented["comments"]) == 1

    # 6. Claimant submits an ownership claim
    status, claimed = _request(
        api_server,
        "/api/claim",
        method="POST",
        payload={
            "itemId": item["id"],
            "claimantId": claimant["id"],
            "proofDescription": "My name is Ali Owner, dropped it at noon.",
            "secretAnswer": "102",
        },
    )
    assert status == 201
    assert len(claimed["claims"]) == 1
    claim_id = claimed["claims"][0]["id"]
    assert claimed["claims"][0]["status"] == "pending"

    # 7. Finder approves the claim
    status, reunited = _request(
        api_server,
        "/api/claim/status",
        method="POST",
        payload={"claimId": claim_id, "status": "approved"},
    )
    assert status == 200
    assert reunited["status"] == "reunited"
    assert reunited["claims"][0]["status"] == "approved"

    # 8. Verify finder karma & campus stats updated
    _, users = _request(api_server, "/api/users")
    updated_finder = next(u for u in users if u["id"] == finder["id"])
    assert updated_finder["rewardPoints"] == 15 + 50
    assert updated_finder["foundCount"] == 1

    _, stats_after = _request(api_server, "/api/stats")
    assert stats_after["totalUsers"] == stats_before["totalUsers"] + 2
    assert stats_after["reunitedCount"] == stats_before["reunitedCount"] + 1
