# co nut & co — Backend (Django + DRF)

Modular, domain-driven Django REST Framework backend. Every domain app
(`accounts`, `products`, `orders`, `content`) owns only its `models.py`,
`serializers.py`, `views.py`, `admin.py` — **no app defines its own urls.py**.
All routing is centralized in the `api` app (`api/urls.py`), so the whole
backend is exposed through a single base URL: `/api/v1/`.

## Apps

| App        | Responsibility                                                   |
|------------|--------------------------------------------------------------------|
| `accounts` | Custom `User` model + JWT auth, used only by the inventory portal |
| `products` | Categories, Products, WeightOption (SKU + price + stock)          |
| `orders`   | Guest checkout, Order/OrderItem, stock deduction, status tracking |
| `content`  | Testimonials, FAQs                                                 |
| `api`      | Central router — imports every app's ViewSets, exposes `/api/v1/` |

## Setup

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # edit as needed

python manage.py migrate
python manage.py seed_data      # loads the original storefront's demo catalog
python manage.py createsuperuser  # optional, for Django /admin/

python manage.py runserver
```

API root: `http://127.0.0.1:8000/api/v1/`
Django admin: `http://127.0.0.1:8000/admin/`

## Key endpoints

**Public (storefront)**
- `GET  /api/v1/categories/`
- `GET  /api/v1/products/` (filters: `?category__slug=almonds&search=...&ordering=-rating`)
- `GET  /api/v1/products/{slug}/`
- `GET  /api/v1/testimonials/`
- `GET  /api/v1/faqs/`
- `POST /api/v1/orders/` — place a guest order (see payload below)

**Auth (inventory portal only)**
- `POST /api/v1/auth/register/` — first account created becomes admin automatically
- `POST /api/v1/auth/login/` — returns `{ access, refresh, user }`
- `POST /api/v1/auth/login/refresh/`
- `GET  /api/v1/auth/me/` (requires `Authorization: Bearer <access>`)

**Staff-only (inventory dashboard)**
- `POST/PUT/PATCH/DELETE /api/v1/categories/…`, `/api/v1/products/…`
- `GET  /api/v1/orders/` , `/api/v1/orders/{id}/`
- `PATCH /api/v1/orders/{id}/status/` — `{ "status": "shipped", "whatsapp_verified": true }`

### Place order payload

```json
{
  "name": "Rubakh",
  "phone": "03009501556",
  "address": "House 12, Street 3, G-11/3",
  "city": "Islamabad",
  "note": "Deliver after 2pm",
  "payment_method": "cod",
  "items": [
    { "weight_option_id": 12, "quantity": 2 }
  ]
}
```
Price, shipping fee (free ≥ Rs. 3000, else flat Rs. 250), and stock are all
recalculated/validated server-side — never trusted from the frontend.

## Notes

- Swap `DATABASES` in `config/settings.py` to Postgres for production.
- `AUTH_USER_MODEL` (`accounts.User`) is used **only** for staff/admin of the
  inventory portal — storefront customers never need an account (guest checkout).
