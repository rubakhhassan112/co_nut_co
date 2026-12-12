from django.contrib import admin

from .models import FAQ, ActivityLog, SiteSettings, Testimonial

admin.site.register(Testimonial)
admin.site.register(FAQ)


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ("created_at", "username", "action", "summary", "ip_address")
    list_filter = ("action",)
    search_fields = ("username", "summary", "target")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
