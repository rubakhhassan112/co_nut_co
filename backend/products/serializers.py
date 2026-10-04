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
            # Match existing rows by weight label (unique per product) instead of
            # blindly delete-and-recreate: that used to hand every option a new id
            # on ANY product edit, silently breaking checkout for anyone who
            # already had that product in their cart (cart items reference a
            # weight_option id, persisted client-side) with "Product option N no
            # longer exists." A weight that's genuinely renamed still gets a new
            # id - it's a different SKU - but editing price/stock/other fields
            # no longer disturbs unrelated option ids.
            existing_by_weight = {opt.weight: opt for opt in instance.weight_options.all()}
            incoming_weights = set()
            for opt_data in weight_options_data:
                incoming_weights.add(opt_data["weight"])
                existing_opt = existing_by_weight.get(opt_data["weight"])
                if existing_opt is not None:
                    existing_opt.price = opt_data["price"]
                    existing_opt.stock_quantity = opt_data["stock_quantity"]
                    existing_opt.save(update_fields=["price", "stock_quantity"])
                else:
                    WeightOption.objects.create(product=instance, **opt_data)

            for weight, opt in existing_by_weight.items():
                if weight not in incoming_weights:
                    opt.delete()

        return instance
