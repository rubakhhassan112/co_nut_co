from django.db import models


class Testimonial(models.Model):
    name = models.CharField(max_length=150)
    location = models.CharField(max_length=100)
    text = models.TextField()
    rating = models.PositiveSmallIntegerField(default=5)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.rating}★)"


class FAQ(models.Model):
    question = models.CharField(max_length=300)
    answer = models.TextField()
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"
        ordering = ["display_order"]

    def __str__(self):
        return self.question


class SiteSettings(models.Model):
    """
    Single-row store configuration, editable from the admin dashboard.
    Everything the storefront used to hardcode (contact details, hero text,
    shipping rule, bank details) lives here so it can change without a deploy.
    """

    store_name = models.CharField(max_length=100, default="co nut & co")

    # Hero / footer copy
    hero_title_top = models.CharField(max_length=60, default="PREMIUM QUALITY")
    hero_title_bottom = models.CharField(max_length=60, default="DRY FRUITS")
    hero_subtitle = models.CharField(
        max_length=300,
        default="Handpicked goodness from Pakistan's finest orchards and farms. Nourishing your life, naturally.",
    )
    footer_tagline = models.CharField(
        max_length=300, default="Delivering premium quality dry fruits & nuts to your doorstep."
    )
    address_text = models.CharField(
        max_length=300,
        blank=True,
        default="Sourced from Chitral. Deliveries dispatched from Rawalpindi & Islamabad warehouses.",
    )

    # Contact (international format, e.g. +92 326 8232156)
    phone = models.CharField(max_length=30, default="+92 326 8232156", help_text="Shown for calls, e.g. +92 326 8232156")
    whatsapp_number = models.CharField(
        max_length=30, default="+92 326 8232156", help_text="Orders are sent to this WhatsApp number."
    )
    email = models.EmailField(blank=True)

    # Shipping rule (also enforced server-side when an order is placed)
    free_shipping_threshold = models.DecimalField(max_digits=10, decimal_places=2, default=3000)
    flat_shipping_fee = models.DecimalField(max_digits=10, decimal_places=2, default=250)

    # Bank transfer (hidden at checkout until enabled)
    bank_transfer_enabled = models.BooleanField(default=False)
    bank_name = models.CharField(max_length=100, blank=True)
    bank_account_title = models.CharField(max_length=150, blank=True)
    bank_account_number = models.CharField(max_length=50, blank=True)
    bank_iban = models.CharField(max_length=50, blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"

    def save(self, *args, **kwargs):
        self.pk = 1  # enforce a single row
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return "Site settings"
