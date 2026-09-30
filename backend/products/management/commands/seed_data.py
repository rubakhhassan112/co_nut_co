"""
One-off command to seed the DB with the original storefront's product
catalog, testimonials, and FAQs so the frontend has real data to hit
instead of the old static products.js file.

Run:  python manage.py seed_data
"""
from django.core.management.base import BaseCommand

from content.models import FAQ, Testimonial
from products.models import Category, Product, WeightOption

CATEGORIES = [
    {"name": "Almonds", "slug": "almonds", "image": "/almonds.png", "display_order": 1},
    {"name": "Walnuts", "slug": "walnuts", "image": "/walnut.png", "display_order": 2},
    {"name": "Cashews", "slug": "cashew", "image": "/cashew.png", "display_order": 3},
    {"name": "Pistachios", "slug": "pistachio", "image": "/pistachio.png", "display_order": 4},
    {"name": "Apricots", "slug": "apricots", "image": "/apricot.png", "display_order": 5},
    {"name": "Cherries", "slug": "cherries", "image": "", "display_order": 6},
    {"name": "Berries", "slug": "berries", "image": "", "display_order": 7},
    {"name": "Home Made Mixes", "slug": "home-made", "image": "", "display_order": 8},
    {"name": "Honey", "slug": "honey", "image": "", "display_order": 9},
]

PRODUCTS = [
    {
        "name": "Abdul Wadi Badam", "slug": "abdul-wadi-badam", "category": "almonds",
        "description": "Sourced directly from the valleys of Gilgit Baltistan, Abdul Wadi Badam is known for its sweet taste, rich oil content, and shell that is easy to crack. These almonds are 100% organic and sun-dried without chemicals.",
        "benefits": "Boosts brain power, rich in vitamin E, helps lower cholesterol, promotes heart health, and strengthens immune system.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/122554_abdul-wahidi-almond_600x600_crop_center.jpg?v=1777130207",
        "rating": 4.9, "reviews_count": 142, "badge": "Best Seller",
        "weight_options": [("250g", 680, 40), ("500g", 1300, 30), ("1kg", 2500, 15)],
    },
    {
        "name": "Fresh Hunza Cherries (Season Special)", "slug": "fresh-hunza-cherries-gilgit-baltistan", "category": "cherries",
        "description": "Premium fresh cherries handpicked from the organic orchards of Hunza and Nagar valleys. Extremely juicy, sweet, and delivered in special temperature-controlled packaging to maintain freshness.",
        "benefits": "Rich in antioxidants, supports good sleep, helps reduce joint pain/arthritis, boosts post-workout recovery, and rich in Vitamin C.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/fresh_cherries_400x.png?v=1778678234",
        "rating": 4.8, "reviews_count": 88, "badge": "Limited Stock",
        "weight_options": [("500g", 950, 20), ("1kg", 1850, 10)],
    },
    {
        "name": "Organic Dried Cherries", "slug": "dried-cherries", "category": "cherries",
        "description": "Sun-dried sweet cherries from Gilgit Baltistan. Naturally preserved without any added sugar, colors, or sulfur chemicals. A chewy, tart, and delicious year-round treat.",
        "benefits": "Excellent source of fiber, high in antioxidants, aids muscle recovery, and regulates sleep due to natural melatonin.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/driedcherries_120x120_crop_center.jpg?v=1778079227",
        "rating": 4.7, "reviews_count": 65, "badge": "Popular",
        "weight_options": [("250g", 750, 30), ("500g", 1450, 25), ("1kg", 2800, 12)],
    },
    {
        "name": "Premium Dried Blueberries", "slug": "dried-blueberries", "category": "berries",
        "description": "Plump and juicy premium dried blueberries. Perfect for adding to breakfast oatmeal, baking, or eating directly as a superfood snack.",
        "benefits": "King of antioxidants, supports heart health, improves brain function, and promotes glowing skin.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/dried_blueberries_1000x.png?v=1778351325",
        "rating": 4.9, "reviews_count": 119, "badge": "Superfood",
        "weight_options": [("250g", 1100, 25), ("500g", 2100, 15), ("1kg", 4000, 8)],
    },
    {
        "name": "Freeze Mixed Dried Fruits", "slug": "freez-mixed-dried-fruits", "category": "berries",
        "description": "A crunchy, delicious combination of freeze-dried organic fruits (strawberries, cherries, blueberries, and apple slices) from Gilgit Baltistan.",
        "benefits": "Retains 99% of nutritional value, crisp texture, no added sugar, rich in vitamins, and perfect for kids.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/freez-dried-fruits_120x120_crop_center.webp?v=1775072831",
        "rating": 4.8, "reviews_count": 94, "badge": "Kids Favorite",
        "weight_options": [("250g", 1200, 20), ("500g", 2300, 10)],
    },
    {
        "name": "Premium Macadamia Nuts", "slug": "macadamia-nuts", "category": "pistachio",
        "description": "Ultra-premium macadamia nuts with a buttery, rich flavor and a crunchy texture. Sourced from organic growers and light salted or raw.",
        "benefits": "Rich in monounsaturated fats, supports heart health, loaded with antioxidants, and helps manage weight.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/macadamia_nuts_1000x.jpg?v=1782423368",
        "rating": 4.9, "reviews_count": 52, "badge": "Premium",
        "weight_options": [("250g", 1950, 15), ("500g", 3800, 8)],
    },
    {
        "name": "Mix Nuts, Berries & Seeds", "slug": "mix-nuts-berries-and-seeds", "category": "home-made",
        "description": "A healthy and highly nutritious trail mix containing raw almonds, walnut kernels, cashews, pistachios, dried cherries, raisins, pumpkin seeds, and sunflower seeds.",
        "benefits": "Perfect daily energy booster, high in protein, healthy fats, fiber, vitamins, and minerals. Great for pre-workout snack.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/mixnutsberriesandseeds_600x600_crop_center.jpg?v=1777988198",
        "rating": 5.0, "reviews_count": 228, "badge": "Trending",
        "weight_options": [("250g", 1200, 40), ("500g", 2300, 25), ("1kg", 4400, 10)],
    },
    {
        "name": "Raw Organic Walnuts", "slug": "walnuts-kagazi", "category": "walnuts",
        "description": 'Gilgit Baltistan is famous for its thin-shelled "Kagazi" walnuts that can be cracked easily by hand. The kernels are creamy, sweet, and highly nutritious.',
        "benefits": "High in Omega-3 fatty acids, supports brain health, improves gut microbiome, and reduces risk of heart disease.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/nuts_300x300_crop_center.png?v=1778353287",
        "rating": 4.8, "reviews_count": 175, "badge": "Organic",
        "weight_options": [("500g", 700, 35), ("1kg", 1350, 20)],
    },
    {
        "name": "Premium Cashews", "slug": "premium-cashews", "category": "cashew",
        "description": "Slightly salted and dry roasted premium large cashews. Crisp, delicious, and sourced from premium growers to ensure uniform large size.",
        "benefits": "Rich in zinc, magnesium, and iron. Improves immune system, supports bone health, and good for heart.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/pecan-nuts_1000x.png?v=1784318195",
        "rating": 4.9, "reviews_count": 154, "badge": "Crispy",
        "weight_options": [("250g", 950, 30), ("500g", 1850, 20), ("1kg", 3600, 10)],
    },
    {
        "name": "Sidr Honey", "slug": "sidr-honey", "category": "honey",
        "description": "Premium organic Sidr Honey harvested from wild Sidr (Lote) trees in Pakistan. 100% raw, cold-extracted, and unpasteurized, retaining all natural enzymes and health benefits.",
        "benefits": "Natural immunity booster, powerful antibacterial and anti-inflammatory properties, cures throat infection, and acts as a natural sweetener.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/Screenshot_2026-05-13_052634-removebg-preview_400x.png?v=1778664436",
        "rating": 5.0, "reviews_count": 110, "badge": "Raw & Pure",
        "weight_options": [("500g", 1950, 25), ("1kg", 3700, 12)],
    },
    {
        "name": "High Altitude Sea Buckthorn Tea (Organic)", "slug": "dried-seabuckthorn-gilgit-baltistan", "category": "home-made",
        "description": "Organic sea buckthorn berries harvested in Gilgit Baltistan and sun-dried. Perfect for preparing superfood tea which has a pleasant tangy taste.",
        "benefits": "Extremely high in Vitamin C, omega-7, and antioxidants. Rejuvenates skin, aids digestion, and lowers cholesterol.",
        "image": "https://gbdryfruitsupplier.pk/cdn/shop/files/seabuckthorn_600x600_crop_center.jpg?v=1778340514",
        "rating": 4.7, "reviews_count": 43, "badge": "Rare Berry",
        "weight_options": [("250g", 800, 20), ("500g", 1500, 12)],
    },
]

TESTIMONIALS = [
    {"name": "Ayesha Malik", "location": "Lahore", "rating": 5,
     "text": "I ordered the Abdul Wadi Badam and dried cherries. They were exceptionally fresh and sweet! The delivery took just 2 days. Highly recommend co nut & co!"},
    {"name": "Dr. Kamran Ahmed", "location": "Islamabad", "rating": 5,
     "text": "This is my third purchase of Shilajit from co nut & co. The quality is authentic, dissolves completely in warm milk, and gives a fantastic energy boost."},
    {"name": "Zainab Raza", "location": "Karachi", "rating": 5,
     "text": "The mix nuts and berries pack is my daily snacking savior. Very fresh, no stale smells like market dried fruits. Cash on delivery makes it so convenient."},
    {"name": "Omar Farooq", "location": "Rawalpindi", "rating": 5,
     "text": "Bought Gilgit Kagazi Walnuts and they cracked open easily. The nuts inside were fresh and white. Sourcing directly from Gilgit Baltistan makes all the difference."},
]

FAQS = [
    {"question": "How can I order wholesale dried fruits in Pakistan?",
     "answer": "If you are interested in buying wholesale dried fruits in bulk, please call us at +92 300 9501556 or send a message on WhatsApp on the same number. We offer specialized wholesale rates for shops, companies, and bulk buyers with fast delivery across Pakistan.",
     "display_order": 1},
    {"question": "What are your shipping charges and delivery time?",
     "answer": "We offer Free Shipping on all orders above Rs. 3,000. For orders below Rs. 3,000, we charge a flat rate of Rs. 250. Delivery takes 1-2 days for Islamabad/Rawalpindi and 2-3 days for all other major cities including Lahore, Karachi, Peshawar, Multan, and Faisalabad.",
     "display_order": 2},
    {"question": "Can I send dry fruit gift boxes to family members?",
     "answer": "Yes! You can choose your items or one of our gift boxes, provide their shipping address, pay online via Bank Transfer, and we will ship the premium gift box directly to them with a customized note.",
     "display_order": 3},
    {"question": "Are your products organic and chemical-free?",
     "answer": "Absolutely. Most of our products are sourced directly from small family farms in Chitral. They are sun-dried naturally, with no added sulfur, chemical preservatives, or sugar coatings.",
     "display_order": 4},
    {"question": "What is your return and refund policy?",
     "answer": "If you are not satisfied with the quality of our dry fruits, you can request a return or replacement within 7 days of receiving your order. Contact us at +92 300 9501556 with your order number and we will resolve it promptly.",
     "display_order": 5},
]


class Command(BaseCommand):
    help = "Seed the database with the original storefront's demo catalog, testimonials, and FAQs."

    def handle(self, *args, **options):
        categories_by_slug = {}
        for cat in CATEGORIES:
            obj, _ = Category.objects.get_or_create(slug=cat["slug"], defaults=cat)
            categories_by_slug[cat["slug"]] = obj
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(categories_by_slug)} categories"))

        product_count = 0
        for p in PRODUCTS:
            category = categories_by_slug[p["category"]]
            product, created = Product.objects.get_or_create(
                slug=p["slug"],
                defaults={
                    "name": p["name"], "category": category, "description": p["description"],
                    "benefits": p["benefits"], "image": p["image"], "rating": p["rating"],
                    "reviews_count": p["reviews_count"], "badge": p["badge"],
                },
            )
            if created:
                for weight, price, stock in p["weight_options"]:
                    WeightOption.objects.create(product=product, weight=weight, price=price, stock_quantity=stock)
                product_count += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {product_count} products"))

        for t in TESTIMONIALS:
            Testimonial.objects.get_or_create(name=t["name"], text=t["text"], defaults=t)
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(TESTIMONIALS)} testimonials"))

        for f in FAQS:
            FAQ.objects.get_or_create(question=f["question"], defaults=f)
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(FAQS)} FAQs"))

        self.stdout.write(self.style.SUCCESS("Done. Run `python manage.py createsuperuser` if you also need a Django /admin/ login."))
