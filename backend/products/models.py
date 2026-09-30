from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    # CharField (not URLField) on purpose: accepts both full external URLs and
    # relative frontend /public asset paths like "/almonds.png".
    image = models.CharField(max_length=500, blank=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["display_order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    category = models.ForeignKey(Category, related_name="products", on_delete=models.PROTECT)
    description = models.TextField(blank=True)
    benefits = models.TextField(blank=True)
    # CharField (not URLField) on purpose: product images are external URLs in
    # the seed data, but relative /public paths must also be valid.
    image = models.CharField(max_length=500, blank=True)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=5.0)
    reviews_count = models.PositiveIntegerField(default=0)
    badge = models.CharField(max_length=50, blank=True)
    is_active = models.BooleanField(default=True)
    is_premium = models.BooleanField(default=False, help_text="Featured in the storefront's 'Our Premium Picks' section.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name)
            slug = base_slug
            counter = 1
            while Product.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                counter += 1
                slug = f"{base_slug}-{counter}"
            self.slug = slug
        super().save(*args, **kwargs)

    @property
    def total_stock(self):
        return sum(opt.stock_quantity for opt in self.weight_options.all())

    @property
    def is_low_stock(self):
        return 0 < self.total_stock <= 10

    @property
    def is_out_of_stock(self):
        return self.total_stock <= 0

    def __str__(self):
        return self.name


class WeightOption(models.Model):
    """One purchasable SKU of a product, e.g. '500g' at Rs. 1300 with N units in stock."""

    product = models.ForeignKey(Product, related_name="weight_options", on_delete=models.CASCADE)
    weight = models.CharField(max_length=20)  # e.g. "250g", "500g", "1kg"
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock_quantity = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ("product", "weight")
        ordering = ["price"]

    def __str__(self):
        return f"{self.product.name} - {self.weight}"
