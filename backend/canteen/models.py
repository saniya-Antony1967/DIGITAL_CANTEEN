from django.db import models
from django.utils.text import slugify
from decimal import Decimal
from django.core.validators import MinValueValidator

# ===================================================
# USER MODEL (EMAIL BASED)
# ===================================================
class User(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'canteen_user'
    
    def __str__(self):
        return f"{self.name} ({self.email})"


# ===================================================
# CATEGORY
# ===================================================
class Category(models.Model):
    name = models.CharField(max_length=100)
    key = models.CharField(
        max_length=50,
        unique=True,
        null=True,
        blank=True
    )
    
    def save(self, *args, **kwargs):
        if not self.key:
            base_key = slugify(self.name)
            key = base_key
            num = 1
            while Category.objects.filter(key=key).exists():
                key = f"{base_key}-{num}"
                num += 1
            self.key = key
        super().save(*args, **kwargs)
    
    def __str__(self):
        return self.name


# ===================================================
# SUBCATEGORY
# ===================================================
class Subcategory(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='subcategories'
    )
    name = models.CharField(max_length=100)
    
    def __str__(self):
        return f"{self.category.name} - {self.name}"


# ===================================================
# FOOD ITEM
# ===================================================
class FoodItem(models.Model):
    name = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity_left = models.IntegerField()
    image = models.ImageField(upload_to='food_images/', null=True, blank=True)
    is_available = models.BooleanField(default=True)
    
    # ✅ FIXED: Changed from CharField to ForeignKey
    subcategory = models.ForeignKey(
        Subcategory,
        on_delete=models.CASCADE,
        related_name='items',
        null=True,  # Temporarily allow null for migration
        blank=True
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name


# ===================================================
# ORDER (WITH DISCOUNT SUPPORT)
# ===================================================
class Order(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Preparing', 'Preparing'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]
    
    PAYMENT_METHOD_CHOICES = [
        ('online', 'Online Payment'),
        ('counter', 'Pay at Counter'),
    ]
    
    order_number = models.CharField(max_length=50, unique=True)
    customer_name = models.CharField(max_length=100, null=True, blank=True)
    customer_email = models.EmailField(null=True, blank=True)
    
    # Pricing breakdown fields
    subtotal = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=Decimal('0.00'),
        help_text="Order subtotal "
    )
   
    
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=50, choices=PAYMENT_METHOD_CHOICES)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )
    
    # Razorpay fields
    razorpay_order_id = models.CharField(max_length=100, blank=True, null=True)
    razorpay_payment_id = models.CharField(max_length=100, blank=True, null=True)
    razorpay_signature = models.CharField(max_length=200, blank=True, null=True)
    

    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.order_number} - {self.status}"
    
    class Meta:
        ordering = ['-created_at']


# ===================================================
# ORDER ITEM
# ===================================================
class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='order_items'
    )
    food = models.ForeignKey(FoodItem, on_delete=models.CASCADE)
    quantity = models.IntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    
    def __str__(self):
        return f"{self.food.name} x {self.quantity}"