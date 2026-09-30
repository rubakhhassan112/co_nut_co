from rest_framework import serializers

from .models import Category, Product, WeightOption


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "image", "display_order"]


class WeightOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeightOption
        fields = ["id", "weight", "price", "stock_quantity"]


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for shop/listing grids."""
    category = serializers.SlugRelatedField(slug_field="slug", read_only=True)
    weight_options = WeightOptionSerializer(many=True, read_only=True)
    total_stock = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "category", "image", "rating",
            "reviews_count", "badge", "is_active", "is_premium", "weight_options", "total_stock",
        ]


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full serializer for a single product's page."""
    category = CategorySerializer(read_only=True)
    weight_options = WeightOptionSerializer(many=True, read_only=True)
    total_stock = serializers.ReadOnlyField()
    is_low_stock = serializers.ReadOnlyField()
    is_out_of_stock = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "category", "description", "benefits", "image",
            "rating", "reviews_count", "badge", "is_active", "is_premium", "weight_options",
            "total_stock", "is_low_stock", "is_out_of_stock", "created_at", "updated_at",
        ]


class ProductWriteSerializer(serializers.ModelSerializer):
    """Used by the inventory dashboard to create/update products + their weight options together."""
    weight_options = WeightOptionSerializer(many=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "category", "description", "benefits", "image",
            "rating", "reviews_count", "badge", "is_active", "is_premium", "weight_options",
        ]

    def create(self, validated_data):
        weight_options_data = validated_data.pop("weight_options", [])
        product = Product.objects.create(**validated_data)
        for opt in weight_options_data:
            WeightOption.objects.create(product=product, **opt)
        return product

    def update(self, instance, validated_data):
        weight_options_data = validated_data.pop("weight_options", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if weight_options_data is not None:
            # Simplest reliable strategy for a dashboard form: replace the full set.
            instance.weight_options.all().delete()
            for opt in weight_options_data:
                WeightOption.objects.create(product=instance, **opt)

        return instance
