from django.contrib import admin

from .models import FAQ, SiteSettings, Testimonial

admin.site.register(Testimonial)
admin.site.register(FAQ)


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
