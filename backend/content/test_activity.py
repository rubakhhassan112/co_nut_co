from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from content.models import ActivityLog
from products.models import Category, Product, WeightOption

User = get_user_model()
ACTIVITY = "/api/v1/activity/"


class ActivityLogTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.owner = User.objects.create_user(username="owner", password="pw-12345-x", is_staff=True, is_superuser=True)
        self.staff = User.objects.create_user(username="helper", password="pw-12345-x", is_staff=True)
        self.cat = Category.objects.create(name="Nuts")

    def test_login_and_failed_login_are_logged(self):
        self.client.post("/api/v1/auth/login/", {"username": "owner", "password": "pw-12345-x"}, format="json")
        self.client.post("/api/v1/auth/login/", {"username": "owner", "password": "wrong"}, format="json")
        self.assertEqual(ActivityLog.objects.filter(action="login", username="owner").count(), 1)
        self.assertEqual(ActivityLog.objects.filter(action="login_failed", username="owner").count(), 1)

    def test_price_change_records_old_and_new_values(self):
        p = Product.objects.create(name="Almonds", category=self.cat)
        WeightOption.objects.create(product=p, weight="1kg", price=3900, stock_quantity=5)
        self.client.force_authenticate(self.staff)
        res = self.client.patch(f"/api/v1/products/{p.slug}/", {"badge": "New"}, format="json")
        self.assertEqual(res.status_code, 200)
        entry = ActivityLog.objects.get(action="update")
        self.assertEqual(entry.username, "helper")
        self.assertEqual(entry.changes["badge"], ["", "New"])
        # no-op edit adds nothing
        self.client.patch(f"/api/v1/products/{p.slug}/", {"badge": "New"}, format="json")
        self.assertEqual(ActivityLog.objects.filter(action="update").count(), 1)

    def test_create_and_delete_are_logged(self):
        self.client.force_authenticate(self.staff)
        self.client.post("/api/v1/categories/", {"name": "Seeds"}, format="json")
        self.client.delete("/api/v1/categories/seeds/")
        self.assertEqual(
            list(ActivityLog.objects.order_by("id").values_list("action", flat=True)), ["create", "delete"]
        )

    def test_settings_secrets_are_not_stored(self):
        self.client.force_authenticate(self.staff)
        self.client.patch("/api/v1/site-settings/", {"bank_name": "HBL", "bank_account_title": "A", "bank_account_number": "1234567890", "bank_transfer_enabled": True}, format="json")
        entry = ActivityLog.objects.get(action="settings")
        self.assertNotIn("1234567890", str(entry.changes))
        self.assertEqual(entry.changes["bank_account_number"], ["(hidden)", "(changed)"])

    def test_activity_list_is_owner_only(self):
        ActivityLog.objects.create(action="login", username="x", summary="Logged in")
        self.assertIn(self.client.get(ACTIVITY).status_code, (401, 403))
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.get(ACTIVITY).status_code, 403)
        self.client.force_authenticate(self.owner)
        res = self.client.get(ACTIVITY)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)

    def test_order_status_change_is_logged(self):
        from orders.models import Order

        o = Order.objects.create(customer_name="Ali", phone="0300", address="x", city="Lahore", subtotal=100, total=100)
        self.client.force_authenticate(self.staff)
        self.client.patch(f"/api/v1/orders/{o.id}/status/", {"status": "confirmed"}, format="json")
        entry = ActivityLog.objects.get(action="order_update")
        self.assertEqual(entry.changes["status"], ["pending", "confirmed"])


class RegistrationLockedTests(TestCase):
    payload = {"username": "intruder", "password": "Str0ng-pass-99", "email": "a@b.co"}

    def test_anonymous_cannot_create_staff_once_users_exist(self):
        User.objects.create_user(username="owner", password="pw-12345-x", is_staff=True, is_superuser=True)
        res = APIClient().post("/api/v1/auth/register/", self.payload, format="json")
        self.assertIn(res.status_code, (401, 403))
        self.assertFalse(User.objects.filter(username="intruder").exists())

    def test_non_admin_staff_cannot_create_accounts(self):
        staff = User.objects.create_user(username="helper", password="pw-12345-x", is_staff=True)
        c = APIClient(); c.force_authenticate(staff)
        self.assertEqual(c.post("/api/v1/auth/register/", self.payload, format="json").status_code, 403)

    def test_owner_can_create_accounts_and_it_is_logged(self):
        owner = User.objects.create_user(username="owner", password="pw-12345-x", is_staff=True, is_superuser=True)
        c = APIClient(); c.force_authenticate(owner)
        self.assertEqual(c.post("/api/v1/auth/register/", self.payload, format="json").status_code, 201)
        self.assertTrue(ActivityLog.objects.filter(action="account").exists())
