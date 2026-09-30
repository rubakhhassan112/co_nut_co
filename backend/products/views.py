from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from api.permissions import IsStaffOrReadOnly

from .models import Category, Product
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    ProductWriteSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"


class ProductViewSet(viewsets.ModelViewSet):
    """
    /api/v1/products/            GET (public list), POST (staff)
    /api/v1/products/{slug}/     GET (public detail), PUT/PATCH/DELETE (staff)
    Query params: ?category=<slug>&search=<text>&ordering=price,-rating
    """
    queryset = Product.objects.select_related("category").prefetch_related("weight_options")
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["category__slug", "is_active", "badge"]
    search_fields = ["name", "description", "badge"]
    ordering_fields = ["rating", "created_at", "name"]

    def get_serializer_class(self):
        if self.action == "list":
            return ProductListSerializer
        if self.action in ("create", "update", "partial_update"):
            return ProductWriteSerializer
        return ProductDetailSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        # Public storefront should only ever see active products.
        if self.action in ("list", "retrieve") and not (
            self.request.user and self.request.user.is_authenticated and self.request.user.is_staff
        ):
            qs = qs.filter(is_active=True)
        return qs
