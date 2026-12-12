from rest_framework import serializers

from .models import ActivityLog, FAQ, SiteSettings, Testimonial


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = ["id", "name", "location", "text", "rating", "is_published"]


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = ["id", "question", "answer", "display_order"]


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        exclude = ["id"]
        read_only_fields = ["updated_at"]

    def validate(self, attrs):
        enabled = attrs.get("bank_transfer_enabled", getattr(self.instance, "bank_transfer_enabled", False))
        number = attrs.get("bank_account_number", getattr(self.instance, "bank_account_number", ""))
        iban = attrs.get("bank_iban", getattr(self.instance, "bank_iban", ""))
        if enabled and not (number or iban):
            raise serializers.ValidationError("Enter an account number or IBAN before enabling bank transfer.")
        return attrs


class ActivityLogSerializer(serializers.ModelSerializer):
    action_label = serializers.CharField(source="get_action_display", read_only=True)

    class Meta:
        model = ActivityLog
        fields = ["id", "username", "action", "action_label", "target", "summary", "changes", "ip_address", "created_at"]
