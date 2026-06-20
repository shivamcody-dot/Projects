"""
Backend API tests for Hibachi Grill & Supreme Buffet
Covers: auth (register/login/me), menu, reservations, orders, admin stats & status updates
"""
import os
import time
import uuid
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://sushi-buffet-hub.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "admin123"


# ----- Fixtures -----
@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(http):
    r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["role"] == "admin"
    # Capture access_token cookie if exists; otherwise fallback to body (none exposed). Use cookie session.
    return http.cookies.get("access_token")


@pytest.fixture(scope="session")
def admin_client(http, admin_token):
    """Session pre-authenticated as admin via cookies."""
    # cookies already set on the session from login
    return http


@pytest.fixture(scope="session")
def new_user(http):
    """Register a fresh test user; return creds and session cookies."""
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    email = f"TEST_user_{uuid.uuid4().hex[:8]}@example.com"
    password = "userpassword123"
    r = sess.post(f"{API}/auth/register", json={"name": "Test User", "email": email, "password": password})
    assert r.status_code == 200, f"Register failed: {r.status_code} {r.text}"
    body = r.json()
    assert body["email"] == email.lower()
    return {"email": email, "password": password, "session": sess, "id": body["id"]}


# ----- Health / Menu -----
class TestMenu:
    def test_get_menu_returns_seeded_items(self, http):
        r = http.get(f"{API}/menu")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        # PRD says 13 items
        assert len(items) >= 13, f"Expected >=13 menu items, got {len(items)}"
        # Validate fields
        sample = items[0]
        for key in ["id", "name", "description", "price", "category", "is_vegetarian", "image_url"]:
            assert key in sample, f"Missing field {key} in menu item"
        # Verify categories present
        cats = {i["category"] for i in items}
        for expected in ["hibachi", "sushi", "chinese", "appetizers", "vegetarian", "dessert", "buffet"]:
            assert expected in cats, f"Missing category {expected}"


# ----- Auth -----
class TestAuth:
    def test_register_creates_user(self, new_user):
        assert new_user["id"]
        assert "@" in new_user["email"]

    def test_register_duplicate_email_fails(self, http, new_user):
        r = http.post(f"{API}/auth/register", json={
            "name": "Dup", "email": new_user["email"], "password": "userpassword123"
        })
        assert r.status_code == 400

    def test_admin_login_success(self, http):
        sess = requests.Session()
        sess.headers.update({"Content-Type": "application/json"})
        r = sess.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        data = r.json()
        assert data["role"] == "admin"
        assert sess.cookies.get("access_token") is not None
        assert sess.cookies.get("refresh_token") is not None

    def test_invalid_login_returns_401(self, http):
        sess = requests.Session()
        sess.headers.update({"Content-Type": "application/json"})
        r = sess.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrongpass"})
        assert r.status_code == 401

    def test_me_with_cookie(self, new_user):
        r = new_user["session"].get(f"{API}/auth/me")
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == new_user["email"].lower()
        assert "password_hash" not in data

    def test_me_unauthenticated(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_brute_force_lockout(self):
        """After 5 failed attempts return 429."""
        bad_email = f"TEST_lock_{uuid.uuid4().hex[:6]}@example.com"
        codes = []
        for _ in range(6):
            r = requests.post(f"{API}/auth/login", json={"email": bad_email, "password": "nope"})
            codes.append(r.status_code)
            time.sleep(0.05)
        # The first 5 will be 401, 6th should be 429
        assert codes[-1] == 429, f"Expected 429 after 5 fails, got codes: {codes}"


# ----- Reservations -----
class TestReservations:
    def test_create_reservation_as_guest(self, http):
        sess = requests.Session()  # no auth
        sess.headers.update({"Content-Type": "application/json"})
        payload = {
            "guest_name": "Guest A",
            "guest_email": "guest_a@example.com",
            "guest_phone": "+12025550101",
            "num_guests": 4,
            "date": "2026-02-15",
            "time_slot": "19:00",
            "special_requests": "Window seat"
        }
        r = sess.post(f"{API}/reservations", json=payload)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["status"] == "pending"
        assert body["num_guests"] == 4
        assert "id" in body

    def test_create_reservation_as_user_and_listed(self, new_user):
        payload = {
            "guest_name": "User A",
            "guest_email": new_user["email"],
            "guest_phone": "+12025550102",
            "num_guests": 2,
            "date": "2026-03-01",
            "time_slot": "18:30"
        }
        r = new_user["session"].post(f"{API}/reservations", json=payload)
        assert r.status_code == 200
        body = r.json()
        assert body["user_id"] == new_user["id"]

        # User can list own reservations
        r2 = new_user["session"].get(f"{API}/reservations")
        assert r2.status_code == 200
        bookings = r2.json()
        assert any(b["id"] == body["id"] for b in bookings)

    def test_patch_reservation_admin_only(self, http, admin_client, new_user):
        # Create a reservation via guest path
        sess = requests.Session()
        sess.headers.update({"Content-Type": "application/json"})
        r = sess.post(f"{API}/reservations", json={
            "guest_name": "Patch Me",
            "guest_email": "patch@example.com",
            "guest_phone": "+12025550103",
            "num_guests": 3,
            "date": "2026-04-01",
            "time_slot": "20:00"
        })
        rid = r.json()["id"]

        # Non-admin (new_user) should be forbidden
        r_user = new_user["session"].patch(f"{API}/reservations/{rid}", json={"status": "confirmed"})
        assert r_user.status_code == 403

        # Admin should succeed
        r_admin = admin_client.patch(f"{API}/reservations/{rid}", json={"status": "confirmed"})
        assert r_admin.status_code == 200


# ----- Orders -----
class TestOrders:
    def test_create_order(self, http):
        sess = requests.Session()
        sess.headers.update({"Content-Type": "application/json"})
        # get a menu item id
        items = sess.get(f"{API}/menu").json()
        mi = items[0]
        payload = {
            "guest_name": "Buyer",
            "guest_email": "buyer@example.com",
            "guest_phone": "+12025550104",
            "items": [{"menu_item_id": mi["id"], "name": mi["name"], "quantity": 2, "price": mi["price"]}],
            "total_amount": round(mi["price"] * 2, 2),
            "order_type": "takeaway"
        }
        r = sess.post(f"{API}/orders", json=payload)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["status"] == "pending"
        assert body["total_amount"] == payload["total_amount"]
        assert "id" in body

    def test_patch_order_admin_only(self, http, admin_client, new_user):
        items = http.get(f"{API}/menu").json()
        mi = items[0]
        sess = requests.Session()
        sess.headers.update({"Content-Type": "application/json"})
        r = sess.post(f"{API}/orders", json={
            "guest_name": "X",
            "guest_email": "x@example.com",
            "guest_phone": "+1",
            "items": [{"menu_item_id": mi["id"], "name": mi["name"], "quantity": 1, "price": mi["price"]}],
            "total_amount": mi["price"],
            "order_type": "takeaway"
        })
        oid = r.json()["id"]

        # Non-admin: 403
        r_user = new_user["session"].patch(f"{API}/orders/{oid}", json={"status": "completed"})
        assert r_user.status_code == 403

        r_admin = admin_client.patch(f"{API}/orders/{oid}", json={"status": "completed"})
        assert r_admin.status_code == 200


# ----- Admin Stats -----
class TestAdminStats:
    def test_admin_stats_for_admin(self, admin_client):
        r = admin_client.get(f"{API}/admin/stats")
        assert r.status_code == 200
        data = r.json()
        for key in ["total_users", "total_bookings", "total_orders", "total_revenue"]:
            assert key in data

    def test_admin_stats_forbidden_for_user(self, new_user):
        r = new_user["session"].get(f"{API}/admin/stats")
        assert r.status_code == 403

    def test_admin_stats_unauth(self):
        r = requests.get(f"{API}/admin/stats")
        assert r.status_code == 401
