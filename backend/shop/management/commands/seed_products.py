from django.core.management.base import BaseCommand
from shop.models import Product

INITIAL_PRODUCTS = [
    ("Fig", "80.00"), ("Apple", "50.00"), ("Mongo", "270.00"),
    ("Banana", "150.00"), ("Pear", "100.00"), ("Coconut", "350.00"),
    ("Melon", "50.00"), ("Peach", "70.00"), ("Strawberry", "300.00"),
    ("Orange", "80.00"),
]

class Command(BaseCommand):
    help = "Add the original sample fruit products if they do not already exist."

    def handle(self, *args, **options):
        created = 0
        for name, price in INITIAL_PRODUCTS:
            _, was_created = Product.objects.get_or_create(
                name=name,
                defaults={"price": price, "stock": 100}
            )
            created += int(was_created)
        self.stdout.write(self.style.SUCCESS(f"Seed complete. {created} products added."))
