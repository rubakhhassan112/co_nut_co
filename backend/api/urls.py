"""
SINGLE CENTRAL ROUTER FOR THE WHOLE BACKEND.

Every domain app's ViewSets are imported here and registered on one
DefaultRouter. Domain apps never define their own urls.py - this file
is the only place that maps URLs to views, giving the frontend exactly
one base URL to talk to: /api/v1/
"""
from django.urls import path
from rest_framework.routers import DefaultRouter

from accounts.views import LoginView, MeView, RegisterView
from api.views import ImageUploadView
from content.views import ActivityLogListView, FAQViewSet, SiteSettingsView, TestimonialViewSet
from orders.views import OrderViewSet
from products.views import CategoryViewSet, ProductViewSet
from rest_framework_simplejwt.views import TokenRefreshView

router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"products", ProductViewSet, basename="product")
router.register(r"orders", OrderViewSet, basename="order")
router.register(r"testimonials", TestimonialViewSet, basename="testimonial")
router.register(r"faqs", FAQViewSet, basename="faq")

urlpatterns = [
    # Auth (inventory portal only)
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/login/refresh/", TokenRefreshView.as_view(), name="auth-login-refresh"),
    path("auth/me/", MeView.as_view(), name="auth-me"),
    path("activity/", ActivityLogListView.as_view(), name="activity-log"),
    path("site-settings/", SiteSettingsView.as_view(), name="site-settings"),
    path("upload/image/", ImageUploadView.as_view(), name="upload-image"),
]

urlpatterns += router.urls
