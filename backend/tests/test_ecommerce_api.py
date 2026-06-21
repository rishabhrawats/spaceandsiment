import os
import uuid
import requests
import pytest


BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
API_BASE = f"{BASE_URL.rstrip('/')}/api" if BASE_URL else None


@pytest.fixture(scope="session")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="session")
def created_ids():
    # Track created resource IDs for teardown cleanup
    return {"products": [], "sessions": [], "events": [], "orders": []}


@pytest.fixture(scope="session", autouse=True)
def cleanup_created_data(api_client, created_ids):
    yield
    if not API_BASE:
        return

    for product_id in created_ids["products"]:
        api_client.delete(f"{API_BASE}/admin/products/{product_id}")
    for session_id in created_ids["sessions"]:
        api_client.delete(f"{API_BASE}/admin/sessions/{session_id}")
    for event_id in created_ids["events"]:
        api_client.delete(f"{API_BASE}/admin/events/{event_id}")


def require_base_url():
    if not BASE_URL:
        pytest.skip("REACT_APP_BACKEND_URL is missing")


class TestCatalogAndSearch:
    # Public catalog listing and search endpoints

    def test_products_list_json_and_no_mongo_id(self, api_client):
        require_base_url()
        response = api_client.get(f"{API_BASE}/products?available=true")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        assert "_id" not in data[0]
        assert isinstance(data[0]["id"], str)

    def test_sessions_list_and_shape(self, api_client):
        require_base_url()
        response = api_client.get(f"{API_BASE}/sessions?active=true")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        assert "title" in data[0]
        assert data[0]["mode"] in ["online", "offline"]

    def test_events_list_and_shape(self, api_client):
        require_base_url()
        response = api_client.get(f"{API_BASE}/events?active=true")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        assert "title" in data[0]
        assert data[0]["mode"] in ["online", "offline"]

    def test_catalog_search_returns_grouped_results(self, api_client):
        require_base_url()
        response = api_client.get(f"{API_BASE}/catalog/search?q=concrete")
        assert response.status_code == 200
        data = response.json()
        assert "products" in data
        assert "sessions" in data
        assert "events" in data
        assert isinstance(data["products"], list)


class TestCheckoutAndOrders:
    # Checkout and mocked Razorpay flow

    def test_checkout_create_verify_and_fetch(self, api_client, created_ids):
        require_base_url()

        products_response = api_client.get(f"{API_BASE}/products?available=true")
        assert products_response.status_code == 200
        products = products_response.json()
        assert len(products) > 0
        product = products[0]

        checkout_payload = {
            "customer": {
                "name": "TEST Customer",
                "email": "test.customer@example.com",
                "phone": "9999999999",
                "address": "123 Calm Street",
                "city": "Mumbai",
                "pincode": "400001",
            },
            "items": [
                {
                    "id": f"line-{uuid.uuid4().hex[:8]}",
                    "item_id": product["id"],
                    "item_type": "product",
                    "name": product["name"],
                    "price": float(product["price"]),
                    "quantity": 1,
                    "image": (product.get("images") or [""])[0],
                    "booking_date": None,
                }
            ],
            "notes": "Website checkout",
        }

        checkout_response = api_client.post(f"{API_BASE}/checkout", json=checkout_payload)
        assert checkout_response.status_code == 200
        order = checkout_response.json()
        created_ids["orders"].append(order["id"])
        assert order["customer"]["name"] == "TEST Customer"
        assert order["payment_status"] == "pending"

        create_payment_response = api_client.post(
            f"{API_BASE}/payments/create-mock-order", json={"order_id": order["id"]}
        )
        assert create_payment_response.status_code == 200
        payment_data = create_payment_response.json()
        assert payment_data["provider"] == "razorpay_mock"
        assert "mock_payment_id" in payment_data

        verify_response = api_client.post(
            f"{API_BASE}/payments/verify-mock-payment",
            json={"order_id": order["id"], "mock_payment_id": payment_data["mock_payment_id"]},
        )
        assert verify_response.status_code == 200
        verified_order = verify_response.json()
        assert verified_order["payment_status"] == "mocked_paid"
        assert verified_order["order_status"] == "confirmed"

        get_order_response = api_client.get(f"{API_BASE}/orders/{order['id']}")
        assert get_order_response.status_code == 200
        fetched_order = get_order_response.json()
        assert fetched_order["payment_status"] == "mocked_paid"
        assert fetched_order["id"] == order["id"]
        assert "_id" not in fetched_order


class TestAdminFlows:
    # Admin dashboard and CRUD/status endpoints

    def test_admin_dashboard_stats(self, api_client):
        require_base_url()
        response = api_client.get(f"{API_BASE}/admin/dashboard")
        assert response.status_code == 200
        data = response.json()
        for key in [
            "total_orders",
            "total_revenue",
            "pending_orders",
            "products_count",
            "upcoming_sessions",
            "upcoming_events",
            "low_stock_products",
        ]:
            assert key in data

    def test_admin_product_crud_and_search_visibility(self, api_client, created_ids):
        require_base_url()
        token = uuid.uuid4().hex[:6]
        payload = {
            "name": f"TEST Product {token}",
            "slug": f"test-product-{token}",
            "category": "Trays",
            "description": "TEST product description",
            "price": 999,
            "images": ["https://example.com/test-product.jpg"],
            "dimensions": "10x10x2 cm",
            "material": "Handcast concrete",
            "care_instructions": "Dry wipe",
            "stock_quantity": 7,
            "featured": False,
            "available": True,
        }

        create_response = api_client.post(f"{API_BASE}/admin/products", json=payload)
        assert create_response.status_code == 200
        created = create_response.json()
        created_ids["products"].append(created["id"])
        assert created["name"] == payload["name"]

        update_payload = {**payload, "name": f"TEST Product Updated {token}", "stock_quantity": 9}
        update_response = api_client.put(f"{API_BASE}/admin/products/{created['id']}", json=update_payload)
        assert update_response.status_code == 200
        updated = update_response.json()
        assert updated["name"] == update_payload["name"]
        assert updated["stock_quantity"] == 9

        search_response = api_client.get(f"{API_BASE}/products?search={token}")
        assert search_response.status_code == 200
        searched = search_response.json()
        assert any(item["id"] == created["id"] for item in searched)

    def test_admin_session_crud_and_search_visibility(self, api_client, created_ids):
        require_base_url()
        token = uuid.uuid4().hex[:6]
        payload = {
            "title": f"TEST Session {token}",
            "description": "TEST session description",
            "mode": "online",
            "duration": "60 minutes",
            "price": 1500,
            "available_dates": ["2026-03-01"],
            "capacity": 3,
            "active": True,
            "image": "https://example.com/test-session.jpg",
        }

        create_response = api_client.post(f"{API_BASE}/admin/sessions", json=payload)
        assert create_response.status_code == 200
        created = create_response.json()
        created_ids["sessions"].append(created["id"])
        assert created["title"] == payload["title"]

        update_payload = {**payload, "title": f"TEST Session Updated {token}", "capacity": 4}
        update_response = api_client.put(f"{API_BASE}/admin/sessions/{created['id']}", json=update_payload)
        assert update_response.status_code == 200
        updated = update_response.json()
        assert updated["title"] == update_payload["title"]

        search_response = api_client.get(f"{API_BASE}/sessions?search={token}")
        assert search_response.status_code == 200
        searched = search_response.json()
        assert any(item["id"] == created["id"] for item in searched)

    def test_admin_event_crud_and_search_visibility(self, api_client, created_ids):
        require_base_url()
        token = uuid.uuid4().hex[:6]
        payload = {
            "title": f"TEST Event {token}",
            "description": "TEST event description",
            "date": "2026-04-01",
            "time": "10:00 AM",
            "location": "TEST Studio",
            "mode": "offline",
            "price": 2200,
            "capacity": 10,
            "booked_seats": 0,
            "active": True,
            "image": "https://example.com/test-event.jpg",
        }

        create_response = api_client.post(f"{API_BASE}/admin/events", json=payload)
        assert create_response.status_code == 200
        created = create_response.json()
        created_ids["events"].append(created["id"])
        assert created["title"] == payload["title"]

        update_payload = {**payload, "title": f"TEST Event Updated {token}", "capacity": 12}
        update_response = api_client.put(f"{API_BASE}/admin/events/{created['id']}", json=update_payload)
        assert update_response.status_code == 200
        updated = update_response.json()
        assert updated["title"] == update_payload["title"]

        search_response = api_client.get(f"{API_BASE}/events?search={token}")
        assert search_response.status_code == 200
        searched = search_response.json()
        assert any(item["id"] == created["id"] for item in searched)

    def test_admin_orders_list_and_status_update(self, api_client):
        require_base_url()
        list_response = api_client.get(f"{API_BASE}/admin/orders")
        assert list_response.status_code == 200
        orders = list_response.json()
        assert isinstance(orders, list)
        if not orders:
            pytest.skip("No orders available to test status update")

        target_order = orders[0]
        update_response = api_client.put(
            f"{API_BASE}/admin/orders/{target_order['id']}/status",
            json={"order_status": "packed", "payment_status": target_order["payment_status"]},
        )
        assert update_response.status_code == 200
        updated = update_response.json()
        assert updated["order_status"] == "packed"

    def test_admin_product_delete_verify_not_found(self, api_client, created_ids):
        require_base_url()
        token = uuid.uuid4().hex[:6]
        payload = {
            "name": f"TEST Delete Product {token}",
            "slug": f"test-delete-product-{token}",
            "category": "Trays",
            "description": "Delete verification",
            "price": 555,
            "images": ["https://example.com/test-delete.jpg"],
            "dimensions": "5x5x1 cm",
            "material": "Handcast concrete",
            "care_instructions": "Dry wipe",
            "stock_quantity": 1,
            "featured": False,
            "available": True,
        }
        create_response = api_client.post(f"{API_BASE}/admin/products", json=payload)
        assert create_response.status_code == 200
        created = create_response.json()

        delete_response = api_client.delete(f"{API_BASE}/admin/products/{created['id']}")
        assert delete_response.status_code == 200
        deleted_data = delete_response.json()
        assert deleted_data["deleted"] is True

        get_response = api_client.get(f"{API_BASE}/products/{created['id']}")
        assert get_response.status_code == 404

        if created["id"] in created_ids["products"]:
            created_ids["products"].remove(created["id"])