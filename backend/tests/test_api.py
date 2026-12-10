from django.test import TestCase
from rest_framework.test import APIClient

from catalog.models import Category, Product
from orders.models import Order


class ApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat = Category.objects.get(slug="howo")
        self.p = Product.objects.create(
            category=self.cat, name="Колодк", slug="kolodk", sku="K1", oem_number="WG123",
            price=10000, stock=5,
        )

    def test_categories_seeded(self):
        r = self.client.get("/api/categories/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.json()), 15)

    def test_search_by_oem(self):
        r = self.client.get("/api/products/", {"search": "WG123"})
        self.assertEqual(r.json()["count"], 1)

    def test_filter_category(self):
        r = self.client.get("/api/products/", {"category": "tires"})
        self.assertEqual(r.json()["count"], 0)

    def _order(self, qty, method="bank_transfer"):
        return self.client.post("/api/orders/", {
            "customer_name": "Бат", "phone": "99112233", "address": "СБД 1-р хороо",
            "payment_method": method, "items": [{"product": "kolodk", "quantity": qty}],
        }, format="json")

    def test_create_order_bank_transfer(self):
        r = self._order(2)
        self.assertEqual(r.status_code, 201, r.content)
        data = r.json()
        self.assertEqual(data["total"], "20000")
        self.assertIn("bank", data)
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 3)
        r2 = self.client.get(f"/api/orders/{data['token']}/")
        self.assertEqual(r2.json()["number"], data["number"])

    def test_order_rejects_over_stock(self):
        r = self._order(6)
        self.assertEqual(r.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)

    def test_mark_paid(self):
        token = self._order(1).json()["token"]
        order = Order.objects.get(token=token)
        order.mark_paid()
        self.assertEqual(order.status, Order.Status.CONFIRMED)
