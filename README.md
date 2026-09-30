# co nut & co — Full Stack (Django + DRF backend, 2x React frontends)

Three independent apps in this folder:

```
project/
  backend/    Django + DRF API (single source of truth for data)
  frontend/   Customer storefront (your existing React app, now wired to the API)
  admin/      NEW: Inventory/admin dashboard (JWT login, manage products/categories/orders)
```

## Quick start (run all three)

**1) Backend — http://127.0.0.1:8000**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_data          # loads your original product catalog
python manage.py runserver
```

**2) Storefront — http://localhost:5173**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

**3) Admin dashboard — http://localhost:5174**
```bash
cd admin
cp .env.example .env
npm install
npm run dev
```

Then open the admin dashboard, click **Create one** to register the first
account (it automatically becomes an `admin` role), log in, and start
managing categories/products/orders. Any orders placed as a guest on the
storefront (localhost:5173) will immediately show up in the dashboard's
Orders page.

See `backend/README.md` for the full API reference.

## Architecture recap
- **One backend, one base URL** (`/api/v1/`) — every domain app (`accounts`,
  `products`, `orders`, `content`) only owns models/serializers/views;
  all routing lives centrally in `backend/api/urls.py`.
- **Two frontends, same API** — the storefront is public/guest-facing, the
  admin dashboard requires a JWT-authenticated staff account. Both talk to
  the exact same backend, just with different permissions.
- Stock, pricing, and shipping fee are always recalculated server-side on
  checkout — the frontend cart is never trusted for money-related numbers.
