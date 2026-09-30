from django.contrib import admin

from .models import Category, Product, WeightOption


class WeightOptionInline(admin.TabularInline):
    model = WeightOption
    extra = 1


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "display_order"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "rating", "is_active", "total_stock"]
    list_filter = ["category", "is_active", "badge"]
    search_fields = ["name", "description"]
    inlines = [WeightOptionInline]
