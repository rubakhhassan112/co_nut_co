"""Business logic for placing orders - kept out of views/serializers on purpose."""
from decimal import Decimal

from django.db import transaction
from rest_framework.exceptions import ValidationError

from content.models import SiteSettings
from products.models import WeightOption

from .models import Order, OrderItem


def calculate_shipping_fee(subtotal: Decimal) -> Decimal:
    """Shipping rule comes from SiteSettings (editable in the admin dashboard)."""
    site = SiteSettings.load()
    if subtotal == 0 or subtotal >= site.free_shipping_threshold:
        return Decimal("0")
    return site.flat_shipping_fee


@transaction.atomic
def create_order(*, customer_data: dict, cart_items: list[dict]) -> Order:
    """
    cart_items: [{ "weight_option_id": int, "quantity": int }, ...]

    Prices/stock are always re-derived server-side from the DB - the
    frontend cart is only used to know WHAT was selected, never for price.
    """
    if not cart_items:
        raise ValidationError({"items": "Cart is empty."})

    if customer_data.get("payment_method") == Order.PAYMENT_BANK and not SiteSettings.load().bank_transfer_enabled:
        raise ValidationError({"payment_method": "Bank transfer is currently unavailable."})

    subtotal = Decimal("0")
    resolved_items = []

    # Lock the weight-option rows so two simultaneous checkouts can't oversell stock.
    weight_option_ids = [item["weight_option_id"] for item in cart_items]
    options_by_id = {
        opt.id: opt
        for opt in WeightOption.objects.select_for_update().filter(id__in=weight_option_ids)
    }

    for item in cart_items:
        option = options_by_id.get(item["weight_option_id"])
        quantity = int(item["quantity"])

        if option is None:
            raise ValidationError({"items": f"Product option {item['weight_option_id']} no longer exists."})
        if quantity < 1:
            raise ValidationError({"items": "Quantity must be at least 1."})
        if option.stock_quantity < quantity:
            raise ValidationError({
                "items": f"Only {option.stock_quantity} left in stock for {option.product.name} ({option.weight})."
            })

        line_total = option.price * quantity
        subtotal += line_total
        resolved_items.append({"option": option, "quantity": quantity})

    shipping_fee = calculate_shipping_fee(subtotal)
    total = subtotal + shipping_fee

    order = Order.objects.create(
        customer_name=customer_data["name"],
        phone=customer_data["phone"],
        address=customer_data["address"],
        city=customer_data["city"],
        note=customer_data.get("note", ""),
        payment_method=customer_data.get("payment_method", Order.PAYMENT_COD),
        subtotal=subtotal,
        shipping_fee=shipping_fee,
        total=total,
    )

    for resolved in resolved_items:
        option = resolved["option"]
        quantity = resolved["quantity"]

        OrderItem.objects.create(
            order=order,
            product=option.product,
            weight_option=option,
            product_name=option.product.name,
            weight=option.weight,
            price=option.price,
            quantity=quantity,
        )

        # Decrement stock now that the order is confirmed placed.
        option.stock_quantity -= quantity
        option.save(update_fields=["stock_quantity"])

    return order
