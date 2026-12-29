# Online Fruit Shop — Full Stack Django Project

This project keeps the original HTML/CSS/JavaScript shop interface and connects it to a Django REST API and SQLite database.

## Requirements
- Python 3.10+
- pip

## Run on Windows

Open a terminal in the `backend` folder:

```powershell
py -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
py manage.py makemigrations shop
py manage.py migrate
py manage.py seed_products
py manage.py createsuperuser
py manage.py runserver
```

Open http://127.0.0.1:8000/

Use the superuser username and password you created to log in through the person icon. The account must be a staff/superuser account.

## Admin dashboard
- Django admin: http://127.0.0.1:8000/admin/
- Product management in the shop: click the person icon and log in with the Django staff account.
- Add/remove products through the existing product-management page.

## API endpoints
- `GET /api/products/` — list available products
- `POST /api/products/` — create product (staff token required)
- `DELETE /api/products/<id>/` — delete product (staff token required)
- `POST /api/orders/` — place an order
- `GET /api/orders/` — list orders (staff only)
- `POST /api/admin/login/` — issue an API token for a staff user
- `GET /api/admin/check/` — verify staff token

## How to see the connection
1. Start the Django server and open the shop homepage.
2. Click the person icon and log in using the Django superuser credentials.
3. Add a new fruit in the product management page.
4. Return to the shop homepage; the new product is fetched from the Django database and appears in the product list.
5. Add a product to the cart, open the cart, and place an order using customer name, phone and delivery address.
6. Open `/admin/` and inspect Products and Orders. The order total is calculated on the server, and stock is reduced.

## Payment note
This is a university training project, not a payment gateway. It does not collect card numbers or CVV. Checkout saves a pending order in the database; it does not charge money.

## GitHub Pages note
Django cannot run on GitHub Pages. GitHub can store this complete source code, but the live backend requires a Python-capable hosting provider. Locally, the complete frontend and backend run together on Django at `127.0.0.1:8000`.
