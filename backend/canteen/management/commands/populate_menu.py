from django.core.management.base import BaseCommand
from canteen.models import Category, Subcategory

class Command(BaseCommand):
    help = 'Populate categories and subcategories for the canteen menu'

    def handle(self, *args, **options):
        # Define the menu structure
        menu_structure = {
            "Starters": {
                "emoji": "🥟",
                "key": "starters",
                "subcategories": ["Soups", "Salads", "Fries", "Manchurian", "Spring rolls"]
            },
            "Main Course": {
                "emoji": "🍛",
                "key": "main_course",
                "subcategories": ["Rice dishes", "Curry dishes", "Noodles / Pasta", "Rotis / Naan", "Combos"]
            },
            "Snacks": {
                "emoji": "🍔",
                "key": "snacks",
                "subcategories": ["Sandwiches", "Burgers", "Momos", "Wraps", "Cutlets"]
            },
            "Beverages": {
                "emoji": "🥤",
                "key": "beverages",
                "subcategories": ["Tea", "Coffee", "Fresh juices", "Soft drinks", "Milkshakes"]
            },
            "Desserts": {
                "emoji": "🍰",
                "key": "desserts",
                "subcategories": ["Ice cream", "Cakes", "Pastries", "Puddings", "Indian sweets"]
            }
        }

        self.stdout.write(self.style.SUCCESS('Creating categories and subcategories...'))

        for category_name, data in menu_structure.items():
            # Create or get category
            category, created = Category.objects.get_or_create(
                name=category_name,
                defaults={
                    'emoji': data['emoji'],
                    'key': data['key']
                }
            )
            
            if created:
                self.stdout.write(self.style.SUCCESS(f'✓ Created category: {category_name}'))
            else:
                self.stdout.write(f'  Category already exists: {category_name}')
            
            # Create subcategories
            for subcategory_name in data['subcategories']:
                subcategory, sub_created = Subcategory.objects.get_or_create(
                    name=subcategory_name,
                    category=category
                )
                
                if sub_created:
                    self.stdout.write(f'  ✓ Created subcategory: {subcategory_name}')

        self.stdout.write(self.style.SUCCESS('\n✅ Menu structure created successfully!'))
        self.stdout.write('You can now add food items through the admin dashboard.')