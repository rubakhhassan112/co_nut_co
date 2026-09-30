from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "weight", "price", "quantity", "line_total"]


class OrderSerializer(serializers.ModelSerializer):
    """Used for listing/retrieving orders in the inventory dashboard."""
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "order_number", "customer_name", "phone", "address", "city", "note",
            "payment_method", "status", "subtotal", "shipping_fee", "total",
            "whatsapp_verified", "items", "created_at", "updated_at",
        ]
        read_only_fields = ["order_number", "subtotal", "shipping_fee", "total", "created_at", "updated_at"]


class OrderStatusUpdateSerializer(serializers.ModelSerializer):
    """Staff-only: change order status / mark WhatsApp-verified."""
    class Meta:
        model = Order
        fields = ["status", "whatsapp_verified"]


class CartItemInputSerializer(serializers.Serializer):
    weight_option_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class CreateOrderSerializer(serializers.Serializer):
    """Public checkout payload - matches the existing Checkout.jsx form fields."""
    name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=20)
    address = serializers.CharField(max_length=300)
    city = serializers.CharField(max_length=100)
    note = serializers.CharField(max_length=500, required=False, allow_blank=True)
    payment_method = serializers.ChoiceField(choices=Order.PAYMENT_CHOICES, default=Order.PAYMENT_COD)
    items = CartItemInputSerializer(many=True)
