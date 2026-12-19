import io
import shutil
import tempfile

from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.test import APIClient

from catalog.models import Category, Product
from orders.models import Order

MEDIA = tempfile.mkdtemp()


def png(name="a.png"):
    buf = io.BytesIO()
    Image.new("RGB", (8, 8), "orange").save(buf, "PNG")
    buf.seek(0)
    buf.name = name
    return buf


@override_settings(MEDIA_ROOT=MEDIA)
class AdminApiTests(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA, ignore_errors=True)

    def setUp(self):
        self.admin = User.objects.create_user("admin", password="pass12345", is_staff=True)
        self.client = APIClient()
        r = self.client.post("/api/admin/auth/login/", {"username": "admin", "password": "pass12345"}, format="json")
        self.assertEqual(r.status_code, 200, r.content)
        self.client.credentials(HTTP_AUTHORIZATION="Token " + r.json()["token"])
        self.cat = Category.objects.get(slug="howo")
        self.p = Product.objects.create(category=self.cat, name="Колодк", slug="kolodk", sku="K1", price=10000, stock=5)

    def test_login_rejects_non_staff_and_anon(self):
        User.objects.create_user("bob", password="pass12345")
        r = APIClient().post("/api/admin/auth/login/", {"username": "bob", "password": "pass12345"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(APIClient().get("/api/admin/products/").status_code, 401)

    def test_category_crud_with_image(self):
        r = self.client.post("/api/admin/categories/", {"name": "Шатахууны сэлбэг", "image": png()}, format="multipart")
        self.assertEqual(r.status_code, 201, r.content)
        data = r.json()
        self.assertEqual(data["slug"], "shatakhuuny-selbeg")
        self.assertTrue(data["image"])
        r = self.client.patch(f"/api/admin/categories/{data['id']}/", {"remove_image": "true", "is_active": "false"}, format="multipart")
        self.assertEqual(r.status_code, 200, r.content)
        self.assertIsNone(r.json()["image"])
        self.assertFalse(r.json()["is_active"])
        self.assertEqual(self.client.delete(f"/api/admin/categories/{data['id']}/").status_code, 204)
        # Category with products is protected.
        self.assertEqual(self.client.delete(f"/api/admin/categories/{self.cat.id}/").status_code, 409)

    def test_rejects_non_image(self):
        f = io.BytesIO(b"hello")
        f.name = "x.png"
        r = self.client.post("/api/admin/categories/", {"name": "X", "image": f}, format="multipart")
        self.assertEqual(r.status_code, 400)

    def test_product_crud_with_gallery(self):
        r = self.client.post("/api/admin/products/", {
            "name": "Шүүр", "sku": "F-1", "category": self.cat.id, "brand": "", "price": "25000",
            "old_price": "", "stock": "3", "is_active": "true", "image": png(),
            "gallery": [png("b.png"), png("c.png")],
        }, format="multipart")
        self.assertEqual(r.status_code, 201, r.content)
        data = r.json()
        self.assertEqual(data["slug"], "shuur")
        self.assertEqual(len(data["images"]), 2)
        self.assertIsNone(data["old_price"])
        pid = data["id"]
        r = self.client.post(f"/api/admin/products/{pid}/images/", {"images": [png()]}, format="multipart")
        self.assertEqual(len(r.json()["images"]), 3)
        img = r.json()["images"][0]["id"]
        self.assertEqual(self.client.delete(f"/api/admin/products/{pid}/images/{img}/").status_code, 204)
        r = self.client.patch(f"/api/admin/products/{pid}/", {"price": 30000}, format="json")
        self.assertEqual(r.json()["price"], "30000")
        r = self.client.get("/api/admin/products/", {"search": "F-1"})
        self.assertEqual(r.json()["count"], 1)
        self.assertEqual(self.client.delete(f"/api/admin/products/{pid}/").status_code, 204)

    def test_order_crud_and_stock(self):
        r = self.client.post("/api/admin/orders/", {
            "customer_name": "Бат", "phone": "99112233", "address": "СБД", "payment_method": "bank_transfer",
            "delivery_fee": 5000, "item_inputs": [{"product": self.p.id, "quantity": 2}],
        }, format="json")
        self.assertEqual(r.status_code, 201, r.content)
        oid = r.json()["id"]
        self.assertEqual(r.json()["total"], "25000")
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 3)

        # Change quantity: stock follows.
        r = self.client.patch(f"/api/admin/orders/{oid}/", {"item_inputs": [{"product": self.p.id, "quantity": 4}]}, format="json")
        self.assertEqual(r.status_code, 200, r.content)
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 1)
        # Too many is refused and nothing changes.
        r = self.client.patch(f"/api/admin/orders/{oid}/", {"item_inputs": [{"product": self.p.id, "quantity": 9}]}, format="json")
        self.assertEqual(r.status_code, 400)
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 1)

        # Cancel returns stock, un-cancel takes it again.
        self.client.patch(f"/api/admin/orders/{oid}/", {"status": "cancelled"}, format="json")
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 5)
        self.client.patch(f"/api/admin/orders/{oid}/", {"status": "confirmed", "payment_status": "paid"}, format="json")
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 1)
        order = Order.objects.get(pk=oid)
        self.assertIsNotNone(order.paid_at)

        r = self.client.get("/api/admin/stats/")
        self.assertEqual(r.json()["orders_total"], 1)
        self.assertEqual(r.json()["revenue_total"], 45000)

        self.assertEqual(self.client.delete(f"/api/admin/orders/{oid}/").status_code, 204)
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 5)
