from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from content.models import SiteSettings
from orders.services import calculate_shipping_fee

URL = "/api/v1/site-settings/"


class SiteSettingsApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        User = get_user_model()
        self.staff = User.objects.create_user(username="admin1", password="pw-12345-x", is_staff=True)

    def test_public_can_read_defaults(self):
        res = self.client.get(URL)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["hero_title_top"], "PREMIUM QUALITY")
        self.assertFalse(res.data["bank_transfer_enabled"])
        self.assertEqual(SiteSettings.objects.count(), 1)

    def test_public_cannot_write(self):
        self.assertIn(self.client.patch(URL, {"phone": "x"}, format="json").status_code, (401, 403))

    def test_staff_can_update(self):
        self.client.force_authenticate(self.staff)
        res = self.client.patch(URL, {"phone": "+92 300 0000000"}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(SiteSettings.load().phone, "+92 300 0000000")
        self.assertEqual(SiteSettings.objects.count(), 1)

    def test_cannot_enable_bank_without_details(self):
        self.client.force_authenticate(self.staff)
        res = self.client.patch(URL, {"bank_transfer_enabled": True}, format="json")
        self.assertEqual(res.status_code, 400)
        res = self.client.patch(URL, {"bank_transfer_enabled": True, "bank_iban": "PK00TEST"}, format="json")
        self.assertEqual(res.status_code, 200)


class ShippingFromSettingsTests(TestCase):
    def test_shipping_rule_follows_settings(self):
        s = SiteSettings.load()
        s.free_shipping_threshold = Decimal("5000")
        s.flat_shipping_fee = Decimal("300")
        s.save()
        self.assertEqual(calculate_shipping_fee(Decimal("4999")), Decimal("300"))
        self.assertEqual(calculate_shipping_fee(Decimal("5000")), Decimal("0"))
        self.assertEqual(calculate_shipping_fee(Decimal("0")), Decimal("0"))
