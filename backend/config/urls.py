"""
Root URL configuration.

Everything under /api/ is delegated to the single central `api` app,
which is the ONLY place that wires up routers/urls for every domain app
(accounts, products, orders, content). Domain apps do NOT define their
own urls.py.
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("api.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
