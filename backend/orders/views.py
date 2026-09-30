from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from api.permissions import IsStaffOnly

from .models import Order
from .serializers import CreateOrderSerializer, OrderSerializer, OrderStatusUpdateSerializer
from .services import create_order


class OrderViewSet(mixins.CreateModelMixin,
                    mixins.ListModelMixin,
                    mixins.RetrieveModelMixin,
                    viewsets.GenericViewSet):
    """
    POST   /api/v1/orders/            -> public, guest checkout places an order
    GET    /api/v1/orders/            -> staff only, list all orders (dashboard)
    GET    /api/v1/orders/{id}/       -> staff only, order detail
    PATCH  /api/v1/orders/{id}/status/-> staff only, update status/verification
    """
    queryset = Order.objects.prefetch_related("items").all()
    filterset_fields = ["status", "payment_method"]
    search_fields = ["order_number", "customer_name", "phone"]
    ordering_fields = ["created_at", "total"]

    def get_permissions(self):
        if self.action == "create":
            return [AllowAny()]
        return [IsStaffOnly()]

    def get_serializer_class(self):
        if self.action == "create":
            return CreateOrderSerializer
        return OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        order = create_order(
            customer_data={
                "name": data["name"],
                "phone": data["phone"],
                "address": data["address"],
                "city": data["city"],
                "note": data.get("note", ""),
                "payment_method": data["payment_method"],
            },
            cart_items=data["items"],
        )
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["patch"], permission_classes=[IsStaffOnly])
    def status(self, request, pk=None):
        order = self.get_object()
        serializer = OrderStatusUpdateSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order).data)
