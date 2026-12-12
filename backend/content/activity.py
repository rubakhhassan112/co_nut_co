"""Audit trail for the admin portal: who changed what, and when."""
from .models import ActivityLog

SKIP_FIELDS = {"id", "created_at", "updated_at", "password", "last_login"}
# Recorded as "changed" but the value itself is never stored in the log.
SECRET_FIELDS = {"bank_account_number", "bank_iban"}


def client_ip(request):
    # nginx appends the real client address to X-Forwarded-For, so the last entry is the trustworthy one.
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    if forwarded:
        return forwarded.split(",")[-1].strip()
    return request.META.get("REMOTE_ADDR") or None


def snapshot(obj):
    """Flat {field: text} view of a model instance (plus a Product's size/price/stock rows)."""
    data = {}
    for field in obj._meta.concrete_fields:
        if field.name in SKIP_FIELDS:
            continue
        value = getattr(obj, field.attname)
        data[field.name] = "" if value is None else str(value)
    if obj._meta.label == "products.Product" and obj.pk:
        from products.models import WeightOption

        rows = WeightOption.objects.filter(product=obj).order_by("price")
        data["sizes"] = "; ".join(f"{w.weight}: Rs. {w.price:.0f}, stock {w.stock_quantity}" for w in rows)
    return data


def diff(before, after):
    changes = {}
    for key in after:
        if before.get(key) != after.get(key):
            if key in SECRET_FIELDS:
                changes[key] = ["(hidden)", "(changed)"]
            else:
                changes[key] = [before.get(key), after.get(key)]
    return changes


def log_activity(request, action, summary, target="", changes=None, user=None, username=None):
    actor = user if user is not None else getattr(request, "user", None)
    if actor is not None and not getattr(actor, "is_authenticated", False):
        actor = None
    return ActivityLog.objects.create(
        user=actor,
        username=username or (actor.get_username() if actor else ""),
        action=action,
        target=target[:200],
        summary=summary[:300],
        changes=changes or {},
        ip_address=client_ip(request),
    )


class ActivityLogMixin:
    """Add to a ModelViewSet: every create / update / delete by staff is written to the activity log."""

    def _label(self, obj):
        return str(obj._meta.verbose_name).title()

    def perform_create(self, serializer):
        super().perform_create(serializer)
        obj = serializer.instance
        log_activity(
            self.request, ActivityLog.CREATE, f'Added {self._label(obj)} "{obj}"', str(obj),
            {k: [None, v] for k, v in snapshot(obj).items() if v != ""},
        )

    def perform_update(self, serializer):
        before = snapshot(serializer.instance)
        super().perform_update(serializer)
        obj = serializer.instance
        changes = diff(before, snapshot(obj))
        if changes:
            log_activity(self.request, ActivityLog.UPDATE, f'Edited {self._label(obj)} "{obj}"', str(obj), changes)

    def perform_destroy(self, instance):
        label, text, before = self._label(instance), str(instance), snapshot(instance)
        super().perform_destroy(instance)
        log_activity(
            self.request, ActivityLog.DELETE, f'Deleted {label} "{text}"', text,
            {k: [v, None] for k, v in before.items() if v != ""},
        )
